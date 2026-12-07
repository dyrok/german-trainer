use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::sync::{Arc, OnceLock};
use std::time::{Duration, Instant};
use tempfile::TempDir;
use tokio::io::{AsyncRead, AsyncReadExt, AsyncWriteExt};
use tokio::process::Command;
use tokio::sync::Semaphore;

use crate::cpp_headers::{BITS_STDCXX_SHIM, LAB_TRACE_HPP};

pub const MAX_SOURCE_BYTES: usize = 32_768;
pub const MAX_STDIN_BYTES: usize = 32_768;

#[derive(Clone, Debug)]
pub struct CompilerInfo {
    pub binary: String,
    pub version_line: String,
    pub is_clang: bool,
}

#[derive(Clone)]
pub struct SandboxConfig {
    pub compiler: CompilerInfo,
    pub semaphore: Arc<Semaphore>,
    pub compile_timeout: Duration,
    pub exec_timeout: Duration,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Diagnostic {
    pub line: Option<u32>,
    pub col: Option<u32>,
    pub severity: String,
    pub message: String,
    pub tip: Option<String>,
}

#[derive(Debug, Clone)]
pub struct RawExecution {
    pub compile_ok: bool,
    pub compile_ms: u64,
    pub exec_ms: u64,
    pub timed_out: bool,
    pub exit_code: Option<i32>,
    pub signal: Option<i32>,
    pub raw_compile_err: String,
    pub diagnostics: Vec<Diagnostic>,
    pub stdout: String,
    pub stderr: String,
    pub trace_events: Vec<Value>,
    pub result_lines: Vec<Value>,
    pub sandbox_blocked: Option<String>,
}

impl SandboxConfig {
    pub fn from_env() -> Self {
        let preferred = std::env::var("CPP_COMPILER").unwrap_or_else(|_| "g++".to_string());
        let compiler = detect_compiler(&preferred);
        let max_concurrent: usize = std::env::var("CPP_LAB_MAX_CONCURRENT")
            .ok()
            .and_then(|v| v.parse().ok())
            .filter(|&n| (1..=32).contains(&n))
            .unwrap_or(4);
        let compile_ms: u64 = std::env::var("CPP_LAB_COMPILE_TIMEOUT_MS")
            .ok()
            .and_then(|v| v.parse().ok())
            .filter(|&n| (1000..=30000).contains(&n))
            .unwrap_or(8000);
        let exec_ms: u64 = std::env::var("CPP_LAB_EXEC_TIMEOUT_MS")
            .ok()
            .and_then(|v| v.parse().ok())
            .filter(|&n| (500..=15000).contains(&n))
            .unwrap_or(2000);

        Self {
            compiler,
            semaphore: Arc::new(Semaphore::new(max_concurrent)),
            compile_timeout: Duration::from_millis(compile_ms),
            exec_timeout: Duration::from_millis(exec_ms),
        }
    }
}

pub fn sandbox_capabilities_label() -> &'static str {
    #[cfg(target_os = "macos")]
    {
        if std::env::var("CPP_LAB_DISABLE_SEATBELT").ok().as_deref() == Some("1") {
            "rlimit+pgid+env-clear+strict-allowlist"
        } else {
            "rlimit+pgid+env-clear+seatbelt+strict-allowlist"
        }
    }
    #[cfg(target_os = "linux")]
    {
        "rlimit+pgid+env-clear+no-new-privs+strict-allowlist"
    }
    #[cfg(not(any(target_os = "macos", target_os = "linux")))]
    {
        "rlimit+pgid+env-clear+strict-allowlist"
    }
}

pub fn detect_compiler(preferred: &str) -> CompilerInfo {
    let candidates = if preferred == "g++" {
        vec!["g++".to_string(), "clang++".to_string()]
    } else {
        vec![preferred.to_string(), "g++".to_string(), "clang++".to_string()]
    };

    for bin in candidates {
        if let Ok(out) = std::process::Command::new(&bin).arg("--version").output() {
            if out.status.success() {
                let text = String::from_utf8_lossy(&out.stdout).to_string();
                let first_line = text.lines().next().unwrap_or(&bin).trim().to_string();
                let lower = text.to_lowercase();
                let is_clang = lower.contains("clang");
                return CompilerInfo {
                    binary: bin,
                    version_line: first_line,
                    is_clang,
                };
            }
        }
    }

    CompilerInfo {
        binary: preferred.to_string(),
        version_line: "unavailable".to_string(),
        is_clang: false,
    }
}

fn allowed_stl_headers() -> &'static HashSet<&'static str> {
    static SET: OnceLock<HashSet<&'static str>> = OnceLock::new();
    SET.get_or_init(|| {
        [
            "bits/stdc++.h",
            "algorithm",
            "array",
            "bitset",
            "cassert",
            "cctype",
            "cfloat",
            "chrono",
            "climits",
            "cmath",
            "cstdint",
            "cstdio",
            "cstdlib",
            "cstring",
            "ctime",
            "deque",
            "functional",
            "iomanip",
            "ios",
            "iosfwd",
            "iostream",
            "istream",
            "iterator",
            "limits",
            "list",
            "map",
            "memory",
            "numeric",
            "optional",
            "ostream",
            "queue",
            "random",
            "set",
            "sstream",
            "stack",
            "stdexcept",
            "string",
            "string_view",
            "tuple",
            "type_traits",
            "unordered_map",
            "unordered_set",
            "utility",
            "variant",
            "vector",
        ]
        .into_iter()
        .collect()
    })
}

fn blocked_identifiers() -> &'static HashSet<&'static str> {
    static SET: OnceLock<HashSet<&'static str>> = OnceLock::new();
    SET.get_or_init(|| {
        [
            // Process / execution / OS escape
            "system",
            "popen",
            "pclose",
            "fork",
            "vfork",
            "clone",
            "execl",
            "execle",
            "execlp",
            "execv",
            "execve",
            "execvp",
            "fexecve",
            "posix_spawn",
            "posix_spawnp",
            "syscall",
            "dlopen",
            "dlsym",
            "dlclose",
            "ptrace",
            "chroot",
            "setuid",
            "setgid",
            "setreuid",
            "umask",
            "killpg",
            "sigaction",
            "mprotect",
            "mmap",
            "munmap",
            "pthread_create",
            "pthread_t",
            // Environment / secrets leakage
            "getenv",
            "setenv",
            "putenv",
            "unsetenv",
            "environ",
            // Filesystem / C stdio file I/O / sockets
            "fopen",
            "freopen",
            "fdopen",
            "tmpfile",
            "openat",
            "creat",
            "unlink",
            "unlinkat",
            "rmdir",
            "mkdir",
            "chmod",
            "chown",
            "ofstream",
            "ifstream",
            "fstream",
            "filesystem",
            "socket",
            "sendto",
            "recvfrom",
            "getaddrinfo",
            // Low-level compiler escapes
            "__asm__",
            "__asm",
            "asm",
            "__attribute__",
            "__builtin_trap",
            "__has_include",
            "__has_include_next",
        ]
        .into_iter()
        .collect()
    })
}

/// Strip `//` and `/* ... */` comments outside string/char literals while preserving newlines
/// so line numbers remain 1:1 with user source code.
fn strip_comments_preserve_lines(code: &str) -> String {
    let bytes = code.as_bytes();
    let n = bytes.len();
    let mut out = Vec::with_capacity(n);
    let mut i = 0;
    let mut in_dq = false;
    let mut in_sq = false;

    while i < n {
        if in_dq {
            out.push(bytes[i]);
            if bytes[i] == b'\\' && i + 1 < n {
                i += 1;
                out.push(bytes[i]);
            } else if bytes[i] == b'"' {
                in_dq = false;
            }
            i += 1;
            continue;
        }
        if in_sq {
            out.push(bytes[i]);
            if bytes[i] == b'\\' && i + 1 < n {
                i += 1;
                out.push(bytes[i]);
            } else if bytes[i] == b'\'' {
                in_sq = false;
            }
            i += 1;
            continue;
        }

        if bytes[i] == b'"' {
            in_dq = true;
            out.push(bytes[i]);
            i += 1;
            continue;
        }
        if bytes[i] == b'\'' {
            in_sq = true;
            out.push(bytes[i]);
            i += 1;
            continue;
        }
        if i + 1 < n && bytes[i] == b'/' && bytes[i + 1] == b'/' {
            while i < n && bytes[i] != b'\n' {
                i += 1;
            }
            continue;
        }
        if i + 1 < n && bytes[i] == b'/' && bytes[i + 1] == b'*' {
            i += 2;
            while i + 1 < n && !(bytes[i] == b'*' && bytes[i + 1] == b'/') {
                if bytes[i] == b'\n' {
                    out.push(b'\n');
                } else {
                    out.push(b' ');
                }
                i += 1;
            }
            if i + 1 < n {
                i += 2;
            } else {
                i = n;
            }
            continue;
        }

        out.push(bytes[i]);
        i += 1;
    }

    String::from_utf8_lossy(&out).into_owned()
}

/// Join backslash line continuations so split `#inc\nlude` directives cannot evade scanning.
fn logical_lines_with_numbers(stripped: &str) -> Vec<(usize, String)> {
    let mut result = Vec::new();
    let mut cur = String::new();
    let mut start_line = 1usize;
    let mut in_continuation = false;

    for (idx, raw) in stripped.lines().enumerate() {
        let line_no = idx + 1;
        let line = raw.strip_suffix('\r').unwrap_or(raw);
        if !in_continuation {
            start_line = line_no;
            cur.clear();
        }
        if let Some(without_bs) = line.strip_suffix('\\') {
            cur.push_str(without_bs);
            in_continuation = true;
        } else {
            cur.push_str(line);
            result.push((start_line, std::mem::take(&mut cur)));
            in_continuation = false;
        }
    }
    if in_continuation && !cur.is_empty() {
        result.push((start_line, cur));
    }
    result
}

pub fn validate_source(code: &str) -> Result<(), String> {
    if code.len() > MAX_SOURCE_BYTES {
        return Err("Source file exceeds the 32 KB sandbox limit.".to_string());
    }
    if code.contains('\0') {
        return Err("Null bytes are not permitted in C++ source code.".to_string());
    }

    let stripped = strip_comments_preserve_lines(code);
    let logical_lines = logical_lines_with_numbers(&stripped);
    let allow_headers = allowed_stl_headers();
    let blocked_syms = blocked_identifiers();

    for (line_no, line) in &logical_lines {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }

        // Strict preprocessor directive enforcement
        if let Some(after_hash) = trimmed.strip_prefix('#') {
            let dir_body = after_hash.trim_start();
            let directive_end = dir_body
                .find(|c: char| !c.is_ascii_alphanumeric() && c != '_')
                .unwrap_or(dir_body.len());
            let directive = &dir_body[..directive_end];
            let rest = dir_body[directive_end..].trim();

            match directive {
                "include" => {
                    if !(rest.starts_with('<') && rest.ends_with('>')) {
                        return Err(format!(
                            "Blocked non-standard #include on line {}: only standard C++17 STL headers <...> are allowed.",
                            line_no
                        ));
                    }
                    let hdr = rest[1..rest.len() - 1].trim();
                    if hdr.is_empty()
                        || hdr.contains("..")
                        || hdr.contains('\\')
                        || hdr.starts_with('/')
                        || !allow_headers.contains(hdr)
                    {
                        return Err(format!(
                            "Blocked restricted header <{}> on line {} in sandbox mode.",
                            hdr, line_no
                        ));
                    }
                }
                "include_next" | "embed" | "import" | "line" => {
                    return Err(format!(
                        "Blocked restricted preprocessor directive #{} on line {} in sandbox mode.",
                        directive, line_no
                    ));
                }
                "pragma" => {
                    if rest != "once" {
                        return Err(format!(
                            "Blocked #pragma {} on line {} in sandbox mode.",
                            rest, line_no
                        ));
                    }
                }
                _ => {}
            }
        }

        // Block preprocessor token-pasting outside quotes (commonly used to obfuscate identifiers)
        if contains_outside_quotes(trimmed, "##") {
            return Err(format!(
                "Blocked preprocessor token pasting '##' on line {} in sandbox mode.",
                line_no
            ));
        }

        // Block extern "C" declarations used to link syscalls without headers
        if contains_extern_c(trimmed) {
            return Err(format!(
                "Blocked extern \"C\" linkage declaration on line {} in sandbox mode.",
                line_no
            ));
        }

        // Scan every identifier outside string/char literals against blocked symbols
        for ident in identifiers_outside_quotes(trimmed) {
            if blocked_syms.contains(ident) {
                return Err(format!(
                    "Blocked restricted symbol '{}' on line {} in sandbox mode.",
                    ident, line_no
                ));
            }
        }

        // Block sensitive OS paths even inside string literals (defense-in-depth)
        let lower_line = trimmed.to_lowercase();
        for pat in ["/etc/passwd", "/etc/shadow", "/proc/", "/sys/", "/dev/tcp"] {
            if lower_line.contains(pat) {
                return Err(format!(
                    "Blocked restricted path reference '{}' on line {} in sandbox mode.",
                    pat, line_no
                ));
            }
        }
        if lower_line.contains("/.env") || lower_line.contains(".env\"") {
            return Err(format!(
                "Blocked restricted path reference '.env' on line {} in sandbox mode.",
                line_no
            ));
        }
    }

    Ok(())
}

fn contains_outside_quotes(line: &str, needle: &str) -> bool {
    let mut in_dq = false;
    let mut in_sq = false;
    let mut esc = false;
    let bytes = line.as_bytes();
    let nbytes = needle.as_bytes();
    for i in 0..bytes.len() {
        let c = bytes[i];
        if esc {
            esc = false;
            continue;
        }
        if c == b'\\' && (in_dq || in_sq) {
            esc = true;
            continue;
        }
        if c == b'"' && !in_sq {
            in_dq = !in_dq;
            continue;
        }
        if c == b'\'' && !in_dq {
            in_sq = !in_sq;
            continue;
        }
        if !in_dq && !in_sq && bytes[i..].starts_with(nbytes) {
            return true;
        }
    }
    false
}

fn contains_extern_c(line: &str) -> bool {
    // Detect `extern "C"` outside quotes on the keyword `extern`
    let mut prev_pos = 0usize;
    while let Some(pos) = line[prev_pos..].find("extern") {
        let abs = prev_pos + pos;
        let bytes = line.as_bytes();
        let before_ok = abs == 0 || !is_ident_char(bytes[abs - 1]);
        let after_idx = abs + 6;
        let after_ok = after_idx >= bytes.len() || !is_ident_char(bytes[after_idx]);
        if before_ok && after_ok && !inside_quotes(line, abs) {
            let rest = line[after_idx..].trim_start();
            if rest.starts_with("\"C\"") || rest.starts_with("\"C++\"") {
                return true;
            }
        }
        prev_pos = abs + 6;
    }
    false
}

fn identifiers_outside_quotes(line: &str) -> Vec<&str> {
    let bytes = line.as_bytes();
    let n = bytes.len();
    let mut out = Vec::new();
    let mut i = 0;
    let mut in_dq = false;
    let mut in_sq = false;
    let mut esc = false;

    while i < n {
        let b = bytes[i];
        if esc {
            esc = false;
            i += 1;
            continue;
        }
        if (in_dq || in_sq) && b == b'\\' {
            esc = true;
            i += 1;
            continue;
        }
        if b == b'"' && !in_sq {
            in_dq = !in_dq;
            i += 1;
            continue;
        }
        if b == b'\'' && !in_dq {
            in_sq = !in_sq;
            i += 1;
            continue;
        }
        if !in_dq && !in_sq && (b.is_ascii_alphabetic() || b == b'_') {
            let start = i;
            i += 1;
            while i < n && is_ident_char(bytes[i]) {
                i += 1;
            }
            out.push(&line[start..i]);
            continue;
        }
        i += 1;
    }
    out
}

fn is_ident_char(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_'
}

fn inside_quotes(line: &str, target_idx: usize) -> bool {
    let mut in_dq = false;
    let mut in_sq = false;
    let mut esc = false;
    for (i, ch) in line.char_indices() {
        if i >= target_idx {
            break;
        }
        if esc {
            esc = false;
            continue;
        }
        if ch == '\\' && (in_dq || in_sq) {
            esc = true;
            continue;
        }
        if ch == '"' && !in_sq {
            in_dq = !in_dq;
        } else if ch == '\'' && !in_dq {
            in_sq = !in_sq;
        }
    }
    in_dq || in_sq
}

pub fn friendly_tip(msg: &str) -> Option<String> {
    let lower = msg.to_lowercase();
    if lower.contains("expected ';'") || lower.contains("expected ';' before") {
        return Some("Add a missing semicolon (;) at the end of this or the previous statement.".to_string());
    }
    if lower.contains("expected '}'") || lower.contains("expected declaration before '}'") {
        return Some("Check for unmatched curly braces { } in your function.".to_string());
    }
    if lower.contains("use of undeclared identifier") || lower.contains("was not declared in this scope") {
        return Some("Declare this variable or helper before using it, or check spelling/case.".to_string());
    }
    if lower.contains("non-void function does not return") || lower.contains("control reaches end of non-void") {
        return Some("Ensure every execution path returns a value matching the function signature.".to_string());
    }
    if lower.contains("no matching function for call") {
        return Some("Verify the argument types and number of arguments passed to this function/STL method.".to_string());
    }
    if lower.contains("cannot convert") || lower.contains("no viable conversion") {
        return Some("Value type does not match what the variable, parameter, or return type expects.".to_string());
    }
    if lower.contains("member reference type") || lower.contains("base operand of '->'") {
        return Some("Use '.' on values/references (node.val) and '->' only on pointers (node->val).".to_string());
    }
    None
}

pub fn parse_diagnostics(stderr: &str) -> Vec<Diagnostic> {
    let mut out = Vec::new();
    for raw in stderr.lines() {
        let trimmed = raw.trim();
        if let Some(pos) = trimmed.find("solution.cpp:") {
            let after = &trimmed[pos + "solution.cpp:".len()..];
            let parts: Vec<&str> = after.splitn(4, ':').collect();
            if parts.len() >= 4 {
                let line = parts[0].trim().parse::<u32>().ok();
                let col = parts[1].trim().parse::<u32>().ok();
                let sev = parts[2].trim().to_lowercase();
                if sev == "error" || sev == "warning" || sev == "fatal error" {
                    let message = parts[3].trim().to_string();
                    let tip = friendly_tip(&message);
                    out.push(Diagnostic {
                        line,
                        col,
                        severity: if sev.contains("error") {
                            "error".to_string()
                        } else {
                            "warning".to_string()
                        },
                        message,
                        tip,
                    });
                    if out.len() >= 12 {
                        break;
                    }
                }
            }
        }
    }

    if out.is_empty() && !stderr.trim().is_empty() {
        let fallback_msg = stderr
            .lines()
            .find(|l| l.to_lowercase().contains("error:"))
            .unwrap_or_else(|| stderr.lines().next().unwrap_or("Compilation failed"))
            .trim()
            .to_string();
        out.push(Diagnostic {
            line: None,
            col: None,
            severity: "error".to_string(),
            tip: friendly_tip(&fallback_msg),
            message: fallback_msg,
        });
    }
    out
}

fn prepare_workspace(driver_cpp: &str) -> Result<(TempDir, PathBuf, PathBuf, PathBuf), String> {
    let dir = tempfile::Builder::new()
        .prefix("cpplab_")
        .tempdir()
        .map_err(|e| format!("Failed to create sandbox tempdir: {}", e))?;
    let inc = dir.path().join("include");
    let bits = inc.join("bits");
    let run_dir = dir.path().join("run");
    std::fs::create_dir_all(&bits).map_err(|e| format!("Failed to prepare include dir: {}", e))?;
    std::fs::create_dir_all(&run_dir).map_err(|e| format!("Failed to prepare run dir: {}", e))?;
    std::fs::write(bits.join("stdc++.h"), BITS_STDCXX_SHIM)
        .map_err(|e| format!("Failed to write bits/stdc++.h shim: {}", e))?;
    std::fs::write(inc.join("lab_trace.hpp"), LAB_TRACE_HPP)
        .map_err(|e| format!("Failed to write lab_trace.hpp: {}", e))?;
    let src_path = dir.path().join("driver.cpp");
    std::fs::write(&src_path, driver_cpp)
        .map_err(|e| format!("Failed to write driver.cpp: {}", e))?;
    let bin_path = dir.path().join("prog");
    Ok((dir, src_path, bin_path, run_dir))
}

async fn read_capped<R: AsyncRead + Unpin>(mut reader: R, cap: usize) -> Vec<u8> {
    let mut buf = Vec::with_capacity(4096);
    let mut chunk = [0u8; 4096];
    while buf.len() < cap {
        match reader.read(&mut chunk).await {
            Ok(0) => break,
            Ok(n) => {
                let take = (cap - buf.len()).min(n);
                buf.extend_from_slice(&chunk[..take]);
            }
            Err(_) => break,
        }
    }
    while let Ok(n) = reader.read(&mut chunk).await {
        if n == 0 {
            break;
        }
    }
    buf
}

fn kill_process_group(pid: Option<u32>) {
    if let Some(p) = pid {
        unsafe {
            libc::kill(-(p as libc::pid_t), libc::SIGKILL);
        }
    }
}

pub async fn compile_source(
    cfg: &SandboxConfig,
    driver_cpp: &str,
) -> Result<(TempDir, PathBuf, PathBuf, u64), (String, Vec<Diagnostic>, u64)> {
    let (dir, src_path, bin_path, run_dir) =
        prepare_workspace(driver_cpp).map_err(|e| (e, vec![], 0))?;
    let inc_path = dir.path().join("include");

    let safe_path = std::env::var("PATH").unwrap_or_else(|_| "/usr/local/bin:/usr/bin:/bin".to_string());
    let mut cmd = Command::new(&cfg.compiler.binary);
    cmd.env_clear()
        .env("PATH", safe_path)
        .env("TMPDIR", dir.path())
        .current_dir(dir.path())
        .arg("-std=c++17")
        .arg("-O1")
        .arg("-ftemplate-depth=64")
        .arg(if cfg.compiler.is_clang {
            "-fconstexpr-steps=100000"
        } else {
            "-fconstexpr-ops-limit=100000"
        })
        .arg("-Wall")
        .arg("-Wno-sign-compare")
        .arg("-Wno-unused-parameter")
        .arg("-fdiagnostics-color=never")
        .arg(if cfg.compiler.is_clang {
            "-ferror-limit=6"
        } else {
            "-fmax-errors=6"
        })
        .arg("-I")
        .arg(&inc_path)
        .arg(&src_path)
        .arg("-o")
        .arg(&bin_path)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    unsafe {
        cmd.pre_exec(|| {
            libc::setpgid(0, 0);
            let cpu = libc::rlimit { rlim_cur: 10, rlim_max: 10 };
            libc::setrlimit(libc::RLIMIT_CPU, &cpu);
            let fsize = libc::rlimit { rlim_cur: 32 * 1024 * 1024, rlim_max: 32 * 1024 * 1024 };
            libc::setrlimit(libc::RLIMIT_FSIZE, &fsize);
            let core = libc::rlimit { rlim_cur: 0, rlim_max: 0 };
            libc::setrlimit(libc::RLIMIT_CORE, &core);

            #[cfg(target_os = "linux")]
            {
                let as_lim = libc::rlimit { rlim_cur: 1024 * 1024 * 1024, rlim_max: 1024 * 1024 * 1024 };
                libc::setrlimit(libc::RLIMIT_AS, &as_lim);
                let nproc = libc::rlimit { rlim_cur: 32, rlim_max: 32 };
                libc::setrlimit(libc::RLIMIT_NPROC, &nproc);
            }
            Ok(())
        });
    }

    let t0 = Instant::now();
    let mut child = cmd
        .spawn()
        .map_err(|e| (format!("Failed to invoke compiler '{}': {}", cfg.compiler.binary, e), vec![], 0))?;
    let pid = child.id();

    let stdout_pipe = child.stdout.take().expect("stdout piped");
    let stderr_pipe = child.stderr.take().expect("stderr piped");
    let out_task = tokio::spawn(read_capped(stdout_pipe, 32 * 1024));
    let err_task = tokio::spawn(read_capped(stderr_pipe, 64 * 1024));

    let wait_res = tokio::time::timeout(cfg.compile_timeout, child.wait()).await;
    let compile_ms = t0.elapsed().as_millis() as u64;

    match wait_res {
        Err(_) => {
            kill_process_group(pid);
            let _ = child.kill().await;
            let _ = child.wait().await;
            return Err((
                "Compilation timed out after 8 seconds.".to_string(),
                vec![Diagnostic {
                    line: None,
                    col: None,
                    severity: "error".to_string(),
                    message: "Compilation exceeded time limit.".to_string(),
                    tip: Some("Simplify template recursion or huge array initializers.".to_string()),
                }],
                compile_ms,
            ));
        }
        Ok(Err(e)) => {
            return Err((format!("Compiler wait failed: {}", e), vec![], compile_ms));
        }
        Ok(Ok(status)) => {
            let _ = out_task.await;
            let err_bytes = err_task.await.unwrap_or_default();
            let err_str = String::from_utf8_lossy(&err_bytes).to_string();
            if !status.success() {
                let diags = parse_diagnostics(&err_str);
                return Err((err_str, diags, compile_ms));
            }
        }
    }

    Ok((dir, bin_path, run_dir, compile_ms))
}

#[cfg(target_os = "macos")]
fn escape_seatbelt_str(s: &str) -> String {
    s.replace('\\', "\\\\").replace('"', "\\\"")
}

#[cfg(target_os = "macos")]
fn build_seatbelt_profile(canon_bin: &Path) -> String {
    let bin_escaped = escape_seatbelt_str(&canon_bin.to_string_lossy());
    format!(
        "(version 1)(allow default)(deny network*)(deny file-write*)(deny process-fork)(deny process-exec (with no-log))(allow process-exec (literal \"{}\"))(deny file-read-data (subpath \"/Users\") (literal \"/etc/passwd\") (literal \"/private/etc/passwd\") (literal \"/etc/master.passwd\") (literal \"/private/etc/master.passwd\"))(allow file-read-data (literal \"{}\"))",
        bin_escaped, bin_escaped
    )
}

pub async fn run_binary_once(
    cfg: &SandboxConfig,
    bin_path: &Path,
    run_dir: &Path,
    stdin_data: &str,
    nonce: &str,
) -> RawExecution {
    #[cfg(target_os = "macos")]
    let mut cmd = {
        let use_seatbelt = std::env::var("CPP_LAB_DISABLE_SEATBELT").ok().as_deref() != Some("1")
            && Path::new("/usr/bin/sandbox-exec").exists();
        if use_seatbelt {
            let canon_bin = std::fs::canonicalize(bin_path).unwrap_or_else(|_| bin_path.to_path_buf());
            let profile = build_seatbelt_profile(&canon_bin);
            let mut c = Command::new("/usr/bin/sandbox-exec");
            c.arg("-p").arg(profile).arg(&canon_bin);
            c
        } else {
            Command::new(bin_path)
        }
    };

    #[cfg(not(target_os = "macos"))]
    let mut cmd = Command::new(bin_path);

    cmd.env_clear()
        .current_dir(run_dir)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    unsafe {
        cmd.pre_exec(|| {
            libc::setpgid(0, 0);
            let cpu = libc::rlimit { rlim_cur: 2, rlim_max: 2 };
            libc::setrlimit(libc::RLIMIT_CPU, &cpu);
            let fsize = libc::rlimit { rlim_cur: 0, rlim_max: 0 };
            libc::setrlimit(libc::RLIMIT_FSIZE, &fsize);
            let core = libc::rlimit { rlim_cur: 0, rlim_max: 0 };
            libc::setrlimit(libc::RLIMIT_CORE, &core);
            let nofile = libc::rlimit { rlim_cur: 32, rlim_max: 32 };
            libc::setrlimit(libc::RLIMIT_NOFILE, &nofile);

            #[cfg(target_os = "linux")]
            {
                let as_lim = libc::rlimit { rlim_cur: 256 * 1024 * 1024, rlim_max: 256 * 1024 * 1024 };
                libc::setrlimit(libc::RLIMIT_AS, &as_lim);
                let nproc = libc::rlimit { rlim_cur: 1, rlim_max: 1 };
                libc::setrlimit(libc::RLIMIT_NPROC, &nproc);
                let _ = libc::prctl(libc::PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);
            }
            Ok(())
        });
    }

    let t0 = Instant::now();
    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(e) => {
            return RawExecution {
                compile_ok: true,
                compile_ms: 0,
                exec_ms: 0,
                timed_out: false,
                exit_code: None,
                signal: None,
                raw_compile_err: String::new(),
                diagnostics: vec![],
                stdout: String::new(),
                stderr: format!("Execution failed to launch: {}", e),
                trace_events: vec![],
                result_lines: vec![],
                sandbox_blocked: None,
            };
        }
    };
    let pid = child.id();

    if let Some(mut stdin_pipe) = child.stdin.take() {
        let input = stdin_data.as_bytes().to_vec();
        tokio::spawn(async move {
            let _ = stdin_pipe.write_all(&input).await;
            let _ = stdin_pipe.shutdown().await;
        });
    }

    let stdout_pipe = child.stdout.take().expect("stdout piped");
    let stderr_pipe = child.stderr.take().expect("stderr piped");
    let out_task = tokio::spawn(read_capped(stdout_pipe, 128 * 1024));
    let err_task = tokio::spawn(read_capped(stderr_pipe, 512 * 1024));

    let wait_res = tokio::time::timeout(cfg.exec_timeout, child.wait()).await;
    let exec_ms = t0.elapsed().as_millis() as u64;

    let (timed_out, exit_code, signal) = match wait_res {
        Err(_) => {
            kill_process_group(pid);
            let _ = child.kill().await;
            let _ = child.wait().await;
            (true, None, Some(libc::SIGKILL))
        }
        Ok(Ok(status)) => {
            #[cfg(unix)]
            let sig = {
                use std::os::unix::process::ExitStatusExt;
                status.signal()
            };
            #[cfg(not(unix))]
            let sig = None;
            (false, status.code(), sig)
        }
        Ok(Err(_)) => (false, None, None),
    };

    let raw_out = out_task.await.unwrap_or_default();
    let raw_err = err_task.await.unwrap_or_default();

    let mut stdout_str = String::from_utf8_lossy(&raw_out).to_string();
    if stdout_str.len() > 64 * 1024 {
        stdout_str.truncate(64 * 1024);
        stdout_str.push_str("\n...[output truncated]");
    }

    let stderr_full = String::from_utf8_lossy(&raw_err).to_string();
    let trace_prefix = format!("@@LAB_TRACE_{}@@", nonce);
    let res_prefix = format!("@@LAB_RES_{}@@", nonce);

    let mut trace_events = Vec::new();
    let mut result_lines = Vec::new();
    let mut user_stderr = Vec::new();

    for line in stderr_full.lines() {
        if let Some(payload) = line.strip_prefix(&trace_prefix) {
            if let Ok(v) = serde_json::from_str::<Value>(payload) {
                trace_events.push(v);
            }
        } else if let Some(payload) = line.strip_prefix(&res_prefix) {
            if let Ok(v) = serde_json::from_str::<Value>(payload) {
                result_lines.push(v);
            }
        } else {
            user_stderr.push(line);
        }
    }

    let mut clean_err = user_stderr.join("\n");
    if clean_err.len() > 32 * 1024 {
        clean_err.truncate(32 * 1024);
        clean_err.push_str("\n...[stderr truncated]");
    }

    RawExecution {
        compile_ok: true,
        compile_ms: 0,
        exec_ms,
        timed_out,
        exit_code,
        signal,
        raw_compile_err: String::new(),
        diagnostics: vec![],
        stdout: stdout_str,
        stderr: clean_err,
        trace_events,
        result_lines,
        sandbox_blocked: None,
    }
}

pub async fn compile_and_run_single(
    cfg: &SandboxConfig,
    driver_cpp: &str,
    user_code_for_scan: &str,
    stdin_data: &str,
    nonce: &str,
) -> RawExecution {
    if stdin_data.len() > MAX_STDIN_BYTES {
        let reason = "Program input exceeds the 32 KB sandbox limit.".to_string();
        return RawExecution {
            compile_ok: false,
            compile_ms: 0,
            exec_ms: 0,
            timed_out: false,
            exit_code: None,
            signal: None,
            raw_compile_err: reason.clone(),
            diagnostics: vec![Diagnostic {
                line: None,
                col: None,
                severity: "error".to_string(),
                message: reason.clone(),
                tip: Some("Provide a shorter stdin input (< 32 KB).".to_string()),
            }],
            stdout: String::new(),
            stderr: String::new(),
            trace_events: vec![],
            result_lines: vec![],
            sandbox_blocked: Some(reason),
        };
    }

    if let Err(reason) = validate_source(user_code_for_scan) {
        return RawExecution {
            compile_ok: false,
            compile_ms: 0,
            exec_ms: 0,
            timed_out: false,
            exit_code: None,
            signal: None,
            raw_compile_err: reason.clone(),
            diagnostics: vec![Diagnostic {
                line: None,
                col: None,
                severity: "error".to_string(),
                message: reason.clone(),
                tip: Some("Use only standard C++17 STL headers (<vector>, <iostream>, <bits/stdc++.h>, etc.) without OS/file/network calls.".to_string()),
            }],
            stdout: String::new(),
            stderr: String::new(),
            trace_events: vec![],
            result_lines: vec![],
            sandbox_blocked: Some(reason),
        };
    }

    let _permit = match cfg.semaphore.acquire().await {
        Ok(p) => p,
        Err(_) => {
            return RawExecution {
                compile_ok: false,
                compile_ms: 0,
                exec_ms: 0,
                timed_out: false,
                exit_code: None,
                signal: None,
                raw_compile_err: "Server busy".to_string(),
                diagnostics: vec![],
                stdout: String::new(),
                stderr: String::new(),
                trace_events: vec![],
                result_lines: vec![],
                sandbox_blocked: Some("Judge concurrency semaphore closed".to_string()),
            };
        }
    };

    let (dir, bin_path, run_dir, compile_ms) = match compile_source(cfg, driver_cpp).await {
        Ok(v) => v,
        Err((raw_err, diags, c_ms)) => {
            return RawExecution {
                compile_ok: false,
                compile_ms: c_ms,
                exec_ms: 0,
                timed_out: false,
                exit_code: None,
                signal: None,
                raw_compile_err: raw_err,
                diagnostics: diags,
                stdout: String::new(),
                stderr: String::new(),
                trace_events: vec![],
                result_lines: vec![],
                sandbox_blocked: None,
            };
        }
    };

    let mut exec = run_binary_once(cfg, &bin_path, &run_dir, stdin_data, nonce).await;
    exec.compile_ms = compile_ms;
    drop(dir);
    exec
}
