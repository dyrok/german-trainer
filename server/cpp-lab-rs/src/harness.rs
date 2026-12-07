use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::fmt::Write as _;

use crate::sandbox::{
    compile_and_run_single, compile_source, run_binary_once, validate_source, Diagnostic,
    SandboxConfig, MAX_STDIN_BYTES,
};

#[derive(Debug, Clone, Deserialize)]
pub struct ParamSpec {
    pub name: String,
    #[serde(rename = "type")]
    pub param_type: String,
    #[serde(rename = "globalVar", default)]
    pub global_var: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct HarnessSpec {
    #[serde(default = "default_mode")]
    pub mode: String, // "function" | "stdin_stdout" | "class_ops"
    #[serde(rename = "fnName", default)]
    pub fn_name: Option<String>,
    #[serde(rename = "className", default)]
    pub class_name: Option<String>,
    #[serde(default)]
    pub params: Vec<ParamSpec>,
    #[serde(rename = "returnType", default)]
    pub return_type: Option<String>,
    #[serde(rename = "mutateParamIndex", default)]
    pub mutate_param_index: Option<usize>,
    #[serde(default)]
    pub compare: Option<String>, // "exact" | "unordered" | "unordered_nested" | "float_tol" | "stdout_trim" | "prefix_k"
    #[serde(rename = "structKind", default)]
    pub struct_kind: Option<String>, // "none" | "list_node" | "singly_ll" | "tree_node" | "hr_tree_node"
    #[serde(rename = "helperCode", default)]
    pub helper_code: Option<String>,
    #[serde(default)]
    pub preamble: Option<String>,
    #[serde(default)]
    pub methods: Option<HashMap<String, String>>,
}

fn default_mode() -> String {
    "function".to_string()
}

#[derive(Debug, Clone, Deserialize)]
pub struct TestCase {
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub label: Option<String>,
    #[serde(default)]
    pub args: Option<Vec<Value>>,
    #[serde(default)]
    pub stdin: Option<String>,
    #[serde(default)]
    pub ops: Option<Vec<String>>,
    #[serde(default)]
    pub expected: Value,
    #[serde(default)]
    pub hidden: Option<bool>,
}

#[derive(Debug, Deserialize)]
pub struct JudgeRequest {
    #[serde(rename = "problemId")]
    #[allow(dead_code)]
    pub problem_id: String,
    pub code: String,
    #[serde(default = "default_judge_mode")]
    pub mode: String, // "run" | "submit"
    pub harness: HarnessSpec,
    pub tests: Vec<TestCase>,
}

fn default_judge_mode() -> String {
    "run".to_string()
}

#[derive(Debug, Serialize)]
pub struct TestCaseResult {
    pub id: String,
    pub label: String,
    pub hidden: bool,
    pub passed: bool,
    pub input: String,
    pub expected: Value,
    pub actual: Option<Value>,
    pub stdout: String,
    #[serde(rename = "runtimeUs")]
    pub runtime_us: u64,
    pub error: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct JudgeResponse {
    pub ok: bool,
    pub verdict: String, // "Accepted" | "Wrong Answer" | "Compile Error" | "Time Limit Exceeded" | "Runtime Error" | "Blocked"
    #[serde(rename = "compileMs")]
    pub compile_ms: u64,
    #[serde(rename = "runtimeMs")]
    pub runtime_ms: u64,
    #[serde(rename = "passedCount")]
    pub passed_count: usize,
    #[serde(rename = "totalCount")]
    pub total_count: usize,
    pub cases: Vec<TestCaseResult>,
    pub diagnostics: Vec<Diagnostic>,
    #[serde(rename = "rawError")]
    pub raw_error: String,
    #[serde(rename = "traceEvents")]
    pub trace_events: Vec<Value>,
}

fn cpp_escape_string(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 4);
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => {
                let _ = write!(out, "\\x{:02x}", c as u32);
            }
            c => out.push(c),
        }
    }
    out
}

fn cpp_struct_defs(kind: &str) -> &'static str {
    match kind {
        "list_node" => {
            r#"
struct ListNode {
    int val;
    ListNode* next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode* next) : val(x), next(next) {}
};
"#
        }
        "singly_ll" => {
            r#"
struct SinglyLinkedListNode {
    int data;
    SinglyLinkedListNode* next;
    SinglyLinkedListNode() : data(0), next(nullptr) {}
    SinglyLinkedListNode(int node_data) : data(node_data), next(nullptr) {}
    SinglyLinkedListNode(int node_data, SinglyLinkedListNode* nxt) : data(node_data), next(nxt) {}
};
"#
        }
        "tree_node" => {
            r#"
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode* left, TreeNode* right) : val(x), left(left), right(right) {}
};
"#
        }
        "hr_tree_node" => {
            r#"
struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int d) : data(d), left(nullptr), right(nullptr) {}
};
"#
        }
        _ => "",
    }
}

fn cpp_runtime_helpers(kind: &str) -> String {
    let mut s = String::new();
    match kind {
        "list_node" => {
            s.push_str(
                r#"
inline ListNode* _lab_build_list(const std::vector<int>& vals, int cyclePos = -1) {
    if (vals.empty()) return nullptr;
    std::vector<ListNode*> nodes;
    nodes.reserve(vals.size());
    for (int v : vals) nodes.push_back(new ListNode(v));
    for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
    if (cyclePos >= 0 && cyclePos < (int)nodes.size()) nodes.back()->next = nodes[cyclePos];
    return nodes[0];
}
inline std::vector<int> _lab_dump_list(ListNode* head) {
    std::vector<int> out;
    std::unordered_set<const void*> seen;
    while (head && out.size() < 200) {
        if (seen.count(head)) break;
        seen.insert(head);
        out.push_back(head->val);
        head = head->next;
    }
    return out;
}
"#,
            );
        }
        "singly_ll" => {
            s.push_str(
                r#"
inline SinglyLinkedListNode* _lab_build_sll(const std::vector<int>& vals) {
    if (vals.empty()) return nullptr;
    SinglyLinkedListNode* head = new SinglyLinkedListNode(vals[0]);
    SinglyLinkedListNode* cur = head;
    for (size_t i = 1; i < vals.size(); ++i) {
        cur->next = new SinglyLinkedListNode(vals[i]);
        cur = cur->next;
    }
    return head;
}
inline std::vector<int> _lab_dump_sll(SinglyLinkedListNode* head) {
    std::vector<int> out;
    std::unordered_set<const void*> seen;
    while (head && out.size() < 200) {
        if (seen.count(head)) break;
        seen.insert(head);
        out.push_back(head->data);
        head = head->next;
    }
    return out;
}
"#,
            );
        }
        "tree_node" => {
            s.push_str(
                r#"
inline TreeNode* _lab_build_tree(const std::vector<std::optional<int>>& vals) {
    if (vals.empty() || !vals[0].has_value()) return nullptr;
    TreeNode* root = new TreeNode(vals[0].value());
    std::queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < vals.size()) {
        TreeNode* cur = q.front();
        q.pop();
        if (i < vals.size() && vals[i].has_value()) {
            cur->left = new TreeNode(vals[i].value());
            q.push(cur->left);
        }
        ++i;
        if (i < vals.size() && vals[i].has_value()) {
            cur->right = new TreeNode(vals[i].value());
            q.push(cur->right);
        }
        ++i;
    }
    return root;
}
inline std::string _lab_dump_tree(TreeNode* root) {
    if (!root) return "[]";
    std::queue<TreeNode*> q;
    q.push(root);
    std::vector<std::string> toks;
    while (!q.empty() && toks.size() < 256) {
        TreeNode* cur = q.front();
        q.pop();
        if (!cur) {
            toks.push_back("null");
        } else {
            toks.push_back(std::to_string(cur->val));
            q.push(cur->left);
            q.push(cur->right);
        }
    }
    while (!toks.empty() && toks.back() == "null") toks.pop_back();
    std::string out = "[";
    for (size_t i = 0; i < toks.size(); ++i) {
        if (i) out += ",";
        out += toks[i];
    }
    out += "]";
    return out;
}
"#,
            );
        }
        "hr_tree_node" => {
            s.push_str(
                r#"
inline Node* _lab_build_hr_tree(const std::vector<std::optional<int>>& vals) {
    if (vals.empty() || !vals[0].has_value()) return nullptr;
    Node* root = new Node(vals[0].value());
    std::queue<Node*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < vals.size()) {
        Node* cur = q.front();
        q.pop();
        if (i < vals.size() && vals[i].has_value()) {
            cur->left = new Node(vals[i].value());
            q.push(cur->left);
        }
        ++i;
        if (i < vals.size() && vals[i].has_value()) {
            cur->right = new Node(vals[i].value());
            q.push(cur->right);
        }
        ++i;
    }
    return root;
}
inline std::string _lab_dump_hr_tree(Node* root) {
    if (!root) return "[]";
    std::queue<Node*> q;
    q.push(root);
    std::vector<std::string> toks;
    while (!q.empty() && toks.size() < 256) {
        Node* cur = q.front();
        q.pop();
        if (!cur) {
            toks.push_back("null");
        } else {
            toks.push_back(std::to_string(cur->data));
            q.push(cur->left);
            q.push(cur->right);
        }
    }
    while (!toks.empty() && toks.back() == "null") toks.pop_back();
    std::string out = "[";
    for (size_t i = 0; i < toks.size(); ++i) {
        if (i) out += ",";
        out += toks[i];
    }
    out += "]";
    return out;
}
"#,
            );
        }
        _ => {}
    }
    s
}

fn cpp_type_decl(param_type: &str) -> Result<&'static str, String> {
    match param_type {
        "int" => Ok("int"),
        "long" => Ok("long long"),
        "long_32" => Ok("long"),
        "double" => Ok("double"),
        "bool" => Ok("bool"),
        "char" => Ok("char"),
        "string" => Ok("std::string"),
        "vec_int" => Ok("std::vector<int>"),
        "vec_long" => Ok("std::vector<long>"),
        "vec_ll" => Ok("std::vector<long long>"),
        "vec_string" => Ok("std::vector<std::string>"),
        "vec_char" => Ok("std::vector<char>"),
        "vec_vec_int" => Ok("std::vector<std::vector<int>>"),
        "vec_vec_string" => Ok("std::vector<std::vector<std::string>>"),
        "list_node" => Ok("ListNode*"),
        "singly_ll" => Ok("SinglyLinkedListNode*"),
        "tree_node" => Ok("TreeNode*"),
        "hr_tree_node" => Ok("Node*"),
        other => Err(format!("Unsupported C++ parameter type: {}", other)),
    }
}

fn emit_cpp_value(val: &Value, param_type: &str) -> Result<String, String> {
    match param_type {
        "int" => Ok(val.as_i64().unwrap_or(0).to_string()),
        "long" | "long_32" => Ok(format!("{}L", val.as_i64().unwrap_or(0))),
        "double" => {
            let f = val.as_f64().unwrap_or(0.0);
            Ok(format!("{:.12}", f))
        }
        "bool" => Ok(if val.as_bool().unwrap_or(false) { "true" } else { "false" }.to_string()),
        "char" => {
            let ch = val.as_str().and_then(|s| s.chars().next()).unwrap_or(' ');
            Ok(format!("'{}'", cpp_escape_string(&ch.to_string())))
        }
        "string" => {
            let s = val.as_str().unwrap_or("");
            Ok(format!("std::string(\"{}\")", cpp_escape_string(s)))
        }
        "vec_int" | "vec_long" | "vec_ll" => {
            let arr = val.as_array().ok_or("Expected array for vector")?;
            let items: Vec<String> = arr
                .iter()
                .map(|x| x.as_i64().unwrap_or(0).to_string())
                .collect();
            Ok(format!("{{{}}}", items.join(", ")))
        }
        "vec_string" => {
            let arr = val.as_array().ok_or("Expected array for vec_string")?;
            let items: Vec<String> = arr
                .iter()
                .map(|x| format!("std::string(\"{}\")", cpp_escape_string(x.as_str().unwrap_or(""))))
                .collect();
            Ok(format!("{{{}}}", items.join(", ")))
        }
        "vec_char" => {
            let arr = val.as_array().ok_or("Expected array for vec_char")?;
            let items: Vec<String> = arr
                .iter()
                .map(|x| {
                    let c = x.as_str().and_then(|s| s.chars().next()).unwrap_or(' ');
                    format!("'{}'", cpp_escape_string(&c.to_string()))
                })
                .collect();
            Ok(format!("{{{}}}", items.join(", ")))
        }
        "vec_vec_int" => {
            let outer = val.as_array().ok_or("Expected 2D array for vec_vec_int")?;
            let rows: Result<Vec<String>, String> =
                outer.iter().map(|r| emit_cpp_value(r, "vec_int")).collect();
            Ok(format!("{{{}}}", rows?.join(", ")))
        }
        "vec_vec_string" => {
            let outer = val.as_array().ok_or("Expected 2D array for vec_vec_string")?;
            let rows: Result<Vec<String>, String> = outer
                .iter()
                .map(|r| emit_cpp_value(r, "vec_string"))
                .collect();
            Ok(format!("{{{}}}", rows?.join(", ")))
        }
        "list_node" => {
            if let Some(obj) = val.as_object() {
                let vals = obj.get("vals").cloned().unwrap_or(Value::Array(vec![]));
                let cycle = obj.get("cyclePos").and_then(|v| v.as_i64()).unwrap_or(-1);
                let vec_lit = emit_cpp_value(&vals, "vec_int")?;
                Ok(format!("_lab_build_list(std::vector<int>{}, {})", vec_lit, cycle))
            } else {
                let vec_lit = emit_cpp_value(val, "vec_int")?;
                Ok(format!("_lab_build_list(std::vector<int>{}, -1)", vec_lit))
            }
        }
        "singly_ll" => {
            let vec_lit = emit_cpp_value(val, "vec_int")?;
            Ok(format!("_lab_build_sll(std::vector<int>{})", vec_lit))
        }
        "tree_node" | "hr_tree_node" => {
            let arr = val.as_array().ok_or("Expected level-order array for tree")?;
            let items: Vec<String> = arr
                .iter()
                .map(|x| {
                    if x.is_null() {
                        "std::nullopt".to_string()
                    } else {
                        x.as_i64().unwrap_or(0).to_string()
                    }
                })
                .collect();
            let helper = if param_type == "hr_tree_node" {
                "_lab_build_hr_tree"
            } else {
                "_lab_build_tree"
            };
            Ok(format!(
                "{}(std::vector<std::optional<int>>{{{}}})",
                helper,
                items.join(", ")
            ))
        }
        other => Err(format!("Unsupported C++ value type: {}", other)),
    }
}

fn serialize_result_expr(var_name: &str, ret_type: &str) -> String {
    match ret_type {
        "list_node" => format!("_lab::_to_json(_lab_dump_list({}))", var_name),
        "singly_ll" => format!("_lab::_to_json(_lab_dump_sll({}))", var_name),
        "tree_node" => format!("_lab_dump_tree({})", var_name),
        "hr_tree_node" => format!("_lab_dump_hr_tree({})", var_name),
        _ => format!("_lab::_to_json({})", var_name),
    }
}

fn format_input_preview(params: &[ParamSpec], args: &[Value]) -> String {
    params
        .iter()
        .enumerate()
        .map(|(i, p)| {
            let v = args.get(i).map(|x| x.to_string()).unwrap_or_else(|| "?".to_string());
            format!("{} = {}", p.name, v)
        })
        .collect::<Vec<_>>()
        .join(", ")
}

fn build_function_driver(req: &JudgeRequest, selected: &[&TestCase], nonce: &str) -> Result<String, String> {
    let struct_kind = req.harness.struct_kind.as_deref().unwrap_or("none");
    let fn_name = req
        .harness
        .fn_name
        .as_deref()
        .ok_or("Harness mode 'function' requires fnName")?;
    let ret_type = req.harness.return_type.as_deref().unwrap_or("int");
    let compare = req.harness.compare.as_deref().unwrap_or("exact");

    let mut cpp = String::new();
    let _ = writeln!(cpp, "#define LAB_TRACE_NONCE \"{}\"", nonce);
    let _ = writeln!(cpp, "#include \"lab_trace.hpp\"");
    let _ = writeln!(cpp, "using namespace std;");
    cpp.push_str(cpp_struct_defs(struct_kind));
    cpp.push_str(&cpp_runtime_helpers(struct_kind));
    if let Some(helper) = &req.harness.helper_code {
        cpp.push_str(helper);
        cpp.push('\n');
    }
    if let Some(pre) = &req.harness.preamble {
        cpp.push_str(pre);
        cpp.push('\n');
    }
    let _ = writeln!(cpp, "#line 1 \"solution.cpp\"");
    cpp.push_str(&req.code);
    let _ = writeln!(cpp, "\n#line 10000 \"driver.cpp\"");
    let _ = writeln!(cpp, "int main() {{");
    let _ = writeln!(cpp, "    const std::string _res_prefix = \"@@LAB_RES_{}@@\";", nonce);

    for (idx, tc) in selected.iter().enumerate() {
        let args = tc.args.as_deref().unwrap_or(&[]);
        let _ = writeln!(cpp, "    {{");
        let _ = writeln!(cpp, "        std::ostringstream _cap;");
        let _ = writeln!(cpp, "        std::streambuf* _old_cout = std::cout.rdbuf(_cap.rdbuf());");
        let _ = writeln!(cpp, "        std::string _actual_json = \"null\";");
        let _ = writeln!(cpp, "        std::string _err_msg;");
        let _ = writeln!(cpp, "        auto _t0 = std::chrono::steady_clock::now();");
        let _ = writeln!(cpp, "        try {{");

        let mut call_args = Vec::new();
        for (p_idx, p) in req.harness.params.iter().enumerate() {
            let val = args.get(p_idx).unwrap_or(&Value::Null);
            let expr = emit_cpp_value(val, &p.param_type)?;
            if let Some(gvar) = &p.global_var {
                let _ = writeln!(cpp, "            {} = {};", gvar, expr);
            } else {
                let decl = cpp_type_decl(&p.param_type)?;
                let var_name = format!("_arg_{}", p_idx);
                let _ = writeln!(cpp, "            {} {} = {};", decl, var_name, expr);
                call_args.push(var_name);
            }
        }

        // Case 0 auto-trace pre-call input snapshot if no user trace emitted yet
        if idx == 0 {
            if let Some((p0_idx, p0)) = req.harness.params.iter().enumerate().find(|(_, p)| p.global_var.is_none()) {
                let v = format!("_arg_{}", p0_idx);
                match p0.param_type.as_str() {
                    "vec_int" | "vec_long" | "vec_ll" | "vec_string" | "vec_char" => {
                        let _ = writeln!(cpp, "            int _pre_traces = _lab::_event_counter();");
                        let _ = writeln!(cpp, "            if (_pre_traces == 0) SIM_ARRAY(\"{}\", {}, {{}}, \"Initial test case input\");", cpp_escape_string(&p0.name), v);
                    }
                    "list_node" | "singly_ll" => {
                        let _ = writeln!(cpp, "            int _pre_traces = _lab::_event_counter();");
                        let _ = writeln!(cpp, "            if (_pre_traces == 0) SIM_LIST(\"{}\", {}, -1, \"Initial linked list input\");", cpp_escape_string(&p0.name), v);
                    }
                    "tree_node" | "hr_tree_node" => {
                        let _ = writeln!(cpp, "            int _pre_traces = _lab::_event_counter();");
                        let _ = writeln!(cpp, "            if (_pre_traces == 0) SIM_TREE(\"{}\", {}, INT_MIN, \"Initial tree input\");", cpp_escape_string(&p0.name), v);
                    }
                    _ => {}
                }
            }
        }

        let call_expr = format!("{}({})", fn_name, call_args.join(", "));
        if ret_type == "void" {
            let _ = writeln!(cpp, "            {};", call_expr);
            if let Some(m_idx) = req.harness.mutate_param_index {
                let m_type = req
                    .harness
                    .params
                    .get(m_idx)
                    .map(|p| p.param_type.as_str())
                    .unwrap_or("vec_int");
                let m_var = format!("_arg_{}", m_idx);
                let _ = writeln!(cpp, "            _actual_json = {};", serialize_result_expr(&m_var, m_type));
                if idx == 0 && (m_type == "vec_int" || m_type == "vec_char" || m_type == "vec_string") {
                    let _ = writeln!(cpp, "            if (_lab::_event_counter() <= 1) SIM_ARRAY(\"result\", {}, {{}}, \"Final array state after call\");", m_var);
                }
            } else {
                let _ = writeln!(cpp, "            _actual_json = _lab::_json_str(_cap.str());");
            }
        } else {
            let _ = writeln!(cpp, "            auto _res = {};", call_expr);
            if compare == "prefix_k" || compare == "unordered_prefix_k" {
                let m_idx = req.harness.mutate_param_index.unwrap_or(0);
                let m_var = format!("_arg_{}", m_idx);
                let _ = writeln!(
                    cpp,
                    "            std::vector<int> _pref({}.begin(), {}.begin() + std::min((int){}.size(), std::max(0, (int)_res)));",
                    m_var, m_var, m_var
                );
                let _ = writeln!(cpp, "            _actual_json = _lab::_to_json(_pref);");
            } else {
                let _ = writeln!(cpp, "            _actual_json = {};", serialize_result_expr("_res", ret_type));
                if idx == 0 {
                    match ret_type {
                        "vec_int" | "vec_string" | "vec_char" => {
                            let _ = writeln!(cpp, "            if (_lab::_event_counter() <= 1) SIM_ARRAY(\"output\", _res, {{}}, \"Returned result\");");
                        }
                        "list_node" | "singly_ll" => {
                            let _ = writeln!(cpp, "            if (_lab::_event_counter() <= 1) SIM_LIST(\"output\", _res, -1, \"Returned linked list\");");
                        }
                        "tree_node" | "hr_tree_node" => {
                            let _ = writeln!(cpp, "            if (_lab::_event_counter() <= 1) SIM_TREE(\"output\", _res, INT_MIN, \"Returned tree\");");
                        }
                        _ => {
                            let _ = writeln!(cpp, "            if (_lab::_event_counter() <= 1) SIM_VAR(\"return\", _res);");
                        }
                    }
                }
            }
        }

        let _ = writeln!(cpp, "        }} catch (const std::exception& e) {{");
        let _ = writeln!(cpp, "            _err_msg = e.what();");
        let _ = writeln!(cpp, "        }} catch (...) {{");
        let _ = writeln!(cpp, "            _err_msg = \"Unknown C++ exception\";");
        let _ = writeln!(cpp, "        }}");
        let _ = writeln!(cpp, "        auto _t1 = std::chrono::steady_clock::now();");
        let _ = writeln!(cpp, "        long long _us = std::chrono::duration_cast<std::chrono::microseconds>(_t1 - _t0).count();");
        let _ = writeln!(cpp, "        std::cout.rdbuf(_old_cout);");
        let _ = writeln!(
            cpp,
            "        std::cerr << _res_prefix << \"{{\\\"idx\\\":{},\\\"actual\\\":\" << _actual_json << \",\\\"stdout\\\":\" << _lab::_json_str(_cap.str()) << \",\\\"runtimeUs\\\":\" << _us << \",\\\"error\\\":\" << (_err_msg.empty() ? \"null\" : _lab::_json_str(_err_msg)) << \"}}\\n\";",
            idx
        );
        let _ = writeln!(cpp, "    }}");
    }

    let _ = writeln!(cpp, "    return 0;");
    let _ = writeln!(cpp, "}}");
    Ok(cpp)
}

fn build_class_ops_driver(req: &JudgeRequest, selected: &[&TestCase], nonce: &str) -> Result<String, String> {
    let class_name = req
        .harness
        .class_name
        .as_deref()
        .ok_or("Harness mode 'class_ops' requires className")?;

    let mut cpp = String::new();
    let _ = writeln!(cpp, "#define LAB_TRACE_NONCE \"{}\"", nonce);
    let _ = writeln!(cpp, "#include \"lab_trace.hpp\"");
    let _ = writeln!(cpp, "using namespace std;");
    let _ = writeln!(cpp, "#line 1 \"solution.cpp\"");
    cpp.push_str(&req.code);
    let _ = writeln!(cpp, "\n#line 10000 \"driver.cpp\"");
    let _ = writeln!(cpp, "int main() {{");
    let _ = writeln!(cpp, "    const std::string _res_prefix = \"@@LAB_RES_{}@@\";", nonce);

    for (idx, tc) in selected.iter().enumerate() {
        let ops = tc.ops.as_deref().ok_or("class_ops test missing ops")?;
        let args = tc.args.as_deref().ok_or("class_ops test missing args")?;
        let expected_arr = tc.expected.as_array();

        let _ = writeln!(cpp, "    {{");
        let _ = writeln!(cpp, "        std::ostringstream _cap;");
        let _ = writeln!(cpp, "        std::streambuf* _old_cout = std::cout.rdbuf(_cap.rdbuf());");
        let _ = writeln!(cpp, "        std::string _out_json = \"[\";");
        let _ = writeln!(cpp, "        std::string _err_msg;");
        let _ = writeln!(cpp, "        auto _t0 = std::chrono::steady_clock::now();");
        let _ = writeln!(cpp, "        try {{");

        for (op_i, op) in ops.iter().enumerate() {
            let op_args = args.get(op_i).and_then(|v| v.as_array()).cloned().unwrap_or_default();
            let arg_lits: Vec<String> = op_args
                .iter()
                .map(|a| {
                    if let Some(s) = a.as_str() {
                        format!("std::string(\"{}\")", cpp_escape_string(s))
                    } else if let Some(b) = a.as_bool() {
                        if b { "true".to_string() } else { "false".to_string() }
                    } else {
                        a.as_i64().unwrap_or(0).to_string()
                    }
                })
                .collect();
            if op_i > 0 {
                let _ = writeln!(cpp, "            _out_json += \",\";");
            }
            if op_i == 0 || op == class_name {
                if arg_lits.is_empty() {
                    let _ = writeln!(cpp, "            {} _obj;", class_name);
                } else {
                    let _ = writeln!(cpp, "            {} _obj({});", class_name, arg_lits.join(", "));
                }
                let _ = writeln!(cpp, "            _out_json += \"null\";");
            } else {
                let method_ret = req
                    .harness
                    .methods
                    .as_ref()
                    .and_then(|m| m.get(op))
                    .map(|s| s.as_str())
                    .unwrap_or_else(|| {
                        let exp_null = expected_arr
                            .and_then(|arr| arr.get(op_i))
                            .map(|v| v.is_null())
                            .unwrap_or(true);
                        if exp_null { "void" } else { "auto" }
                    });
                let call = format!("_obj.{}({})", op, arg_lits.join(", "));
                if method_ret == "void" {
                    let _ = writeln!(cpp, "            {};", call);
                    let _ = writeln!(cpp, "            _out_json += \"null\";");
                } else {
                    let _ = writeln!(cpp, "            auto _op_res_{} = {};", op_i, call);
                    let _ = writeln!(cpp, "            _out_json += _lab::_to_json(_op_res_{});", op_i);
                }
            }
        }

        let _ = writeln!(cpp, "            _out_json += \"]\";");
        let _ = writeln!(cpp, "        }} catch (const std::exception& e) {{");
        let _ = writeln!(cpp, "            _err_msg = e.what();");
        let _ = writeln!(cpp, "        }} catch (...) {{");
        let _ = writeln!(cpp, "            _err_msg = \"Unknown C++ exception\";");
        let _ = writeln!(cpp, "        }}");
        let _ = writeln!(cpp, "        auto _t1 = std::chrono::steady_clock::now();");
        let _ = writeln!(cpp, "        long long _us = std::chrono::duration_cast<std::chrono::microseconds>(_t1 - _t0).count();");
        let _ = writeln!(cpp, "        std::cout.rdbuf(_old_cout);");
        let _ = writeln!(
            cpp,
            "        std::cerr << _res_prefix << \"{{\\\"idx\\\":{},\\\"actual\\\":\" << _out_json << \",\\\"stdout\\\":\" << _lab::_json_str(_cap.str()) << \",\\\"runtimeUs\\\":\" << _us << \",\\\"error\\\":\" << (_err_msg.empty() ? \"null\" : _lab::_json_str(_err_msg)) << \"}}\\n\";",
            idx
        );
        let _ = writeln!(cpp, "    }}");
    }

    let _ = writeln!(cpp, "    return 0;");
    let _ = writeln!(cpp, "}}");
    Ok(cpp)
}

fn normalize_stdout(s: &str) -> String {
    s.lines()
        .map(|l| l.trim_end())
        .collect::<Vec<_>>()
        .join("\n")
        .trim()
        .to_string()
}

fn sort_json_array(v: &Value) -> Value {
    match v {
        Value::Array(arr) => {
            let mut items = arr.clone();
            items.sort_by_key(|a| a.to_string());
            Value::Array(items)
        }
        other => other.clone(),
    }
}

fn sort_nested_json_array(v: &Value) -> Value {
    match v {
        Value::Array(arr) => {
            let mut outer: Vec<Value> = arr.iter().map(sort_json_array).collect();
            outer.sort_by_key(|a| a.to_string());
            Value::Array(outer)
        }
        other => other.clone(),
    }
}

fn values_match(expected: &Value, actual: &Value, compare: &str) -> bool {
    match compare {
        "stdout_trim" => {
            let exp_str = expected.as_str().unwrap_or("");
            let act_str = actual.as_str().unwrap_or("");
            normalize_stdout(exp_str) == normalize_stdout(act_str)
        }
        "unordered" | "unordered_prefix_k" => sort_json_array(expected) == sort_json_array(actual),
        "unordered_nested" => sort_nested_json_array(expected) == sort_nested_json_array(actual),
        "float_tol" => match (expected.as_f64(), actual.as_f64()) {
            (Some(a), Some(b)) => (a - b).abs() <= 1e-4,
            _ => expected == actual,
        },
        _ => expected == actual,
    }
}

pub async fn run_judge(cfg: &SandboxConfig, req: JudgeRequest) -> JudgeResponse {
    if req.tests.len() > 25 {
        let reason = "Too many test cases supplied (max 25).".to_string();
        return JudgeResponse {
            ok: false,
            verdict: "Blocked".to_string(),
            compile_ms: 0,
            runtime_ms: 0,
            passed_count: 0,
            total_count: req.tests.len(),
            cases: vec![],
            diagnostics: vec![],
            raw_error: reason,
            trace_events: vec![],
        };
    }

    if let Some(helper) = &req.harness.helper_code {
        if let Err(reason) = validate_source(helper) {
            return JudgeResponse {
                ok: false,
                verdict: "Blocked".to_string(),
                compile_ms: 0,
                runtime_ms: 0,
                passed_count: 0,
                total_count: req.tests.len(),
                cases: vec![],
                diagnostics: vec![],
                raw_error: reason,
                trace_events: vec![],
            };
        }
    }

    if req.tests.iter().any(|tc| tc.stdin.as_deref().map(|s| s.len()).unwrap_or(0) > MAX_STDIN_BYTES) {
        let reason = "Test case stdin exceeds the 32 KB sandbox limit.".to_string();
        return JudgeResponse {
            ok: false,
            verdict: "Blocked".to_string(),
            compile_ms: 0,
            runtime_ms: 0,
            passed_count: 0,
            total_count: req.tests.len(),
            cases: vec![],
            diagnostics: vec![],
            raw_error: reason,
            trace_events: vec![],
        };
    }

    if let Err(reason) = validate_source(&req.code) {
        return JudgeResponse {
            ok: false,
            verdict: "Blocked".to_string(),
            compile_ms: 0,
            runtime_ms: 0,
            passed_count: 0,
            total_count: req.tests.len(),
            cases: vec![],
            diagnostics: vec![Diagnostic {
                line: None,
                col: None,
                severity: "error".to_string(),
                message: reason.clone(),
                tip: Some("Remove restricted OS/filesystem headers or syscalls.".to_string()),
            }],
            raw_error: reason,
            trace_events: vec![],
        };
    }

    let selected: Vec<&TestCase> = if req.mode == "submit" {
        req.tests.iter().collect()
    } else {
        let vis: Vec<&TestCase> = req.tests.iter().filter(|t| !t.hidden.unwrap_or(false)).collect();
        if vis.is_empty() {
            req.tests.iter().take(2).collect()
        } else {
            vis
        }
    };

    if selected.is_empty() {
        return JudgeResponse {
            ok: false,
            verdict: "Compile Error".to_string(),
            compile_ms: 0,
            runtime_ms: 0,
            passed_count: 0,
            total_count: 0,
            cases: vec![],
            diagnostics: vec![],
            raw_error: "No test cases supplied for judging.".to_string(),
            trace_events: vec![],
        };
    }

    let nonce = uuid::Uuid::new_v4().simple().to_string();

    if req.harness.mode == "stdin_stdout" {
        let mut driver = String::new();
        let _ = writeln!(driver, "#define LAB_TRACE_NONCE \"{}\"", nonce);
        let _ = writeln!(driver, "#include \"lab_trace.hpp\"");
        let _ = writeln!(driver, "using namespace std;");
        let _ = writeln!(driver, "#line 1 \"solution.cpp\"");
        driver.push_str(&req.code);

        let _permit = cfg.semaphore.acquire().await.ok();
        let (dir, bin_path, run_dir, compile_ms) = match compile_source(cfg, &driver).await {
            Ok(v) => v,
            Err((raw_err, diags, c_ms)) => {
                return JudgeResponse {
                    ok: false,
                    verdict: "Compile Error".to_string(),
                    compile_ms: c_ms,
                    runtime_ms: 0,
                    passed_count: 0,
                    total_count: selected.len(),
                    cases: vec![],
                    diagnostics: diags,
                    raw_error: raw_err,
                    trace_events: vec![],
                };
            }
        };

        let mut cases = Vec::with_capacity(selected.len());
        let mut total_rt_ms = 0u64;
        let mut all_traces = Vec::new();
        let mut any_tle = false;
        let mut any_re = false;

        for (i, tc) in selected.iter().enumerate() {
            let stdin_data = tc.stdin.as_deref().unwrap_or("");
            let exec = run_binary_once(cfg, &bin_path, &run_dir, stdin_data, &nonce).await;
            total_rt_ms += exec.exec_ms;
            if i == 0 {
                all_traces = exec.trace_events.clone();
            }

            let runtime_err = if exec.timed_out {
                any_tle = true;
                Some("Time Limit Exceeded".to_string())
            } else if exec.exit_code != Some(0) {
                any_re = true;
                Some(if !exec.stderr.trim().is_empty() {
                    exec.stderr.clone()
                } else if let Some(sig) = exec.signal {
                    format!("Terminated by signal {}", sig)
                } else {
                    format!("Exited with status {:?}", exec.exit_code)
                })
            } else {
                None
            };

            let act_val = Value::String(normalize_stdout(&exec.stdout));
            let exp_norm = Value::String(normalize_stdout(tc.expected.as_str().unwrap_or("")));
            let passed = runtime_err.is_none() && exp_norm == act_val;

            cases.push(TestCaseResult {
                id: tc.id.clone().unwrap_or_else(|| format!("case-{}", i + 1)),
                label: tc.label.clone().unwrap_or_else(|| format!("Case {}", i + 1)),
                hidden: tc.hidden.unwrap_or(false),
                passed,
                input: stdin_data.to_string(),
                expected: exp_norm,
                actual: Some(act_val),
                stdout: exec.stdout,
                runtime_us: exec.exec_ms * 1000,
                error: runtime_err,
            });
        }
        drop(dir);

        let passed_count = cases.iter().filter(|c| c.passed).count();
        let verdict = if any_tle {
            "Time Limit Exceeded"
        } else if any_re {
            "Runtime Error"
        } else if passed_count == cases.len() {
            "Accepted"
        } else {
            "Wrong Answer"
        };

        return JudgeResponse {
            ok: verdict == "Accepted",
            verdict: verdict.to_string(),
            compile_ms,
            runtime_ms: total_rt_ms,
            passed_count,
            total_count: cases.len(),
            cases,
            diagnostics: vec![],
            raw_error: String::new(),
            trace_events: all_traces,
        };
    }

    let driver_res = if req.harness.mode == "class_ops" {
        build_class_ops_driver(&req, &selected, &nonce)
    } else {
        build_function_driver(&req, &selected, &nonce)
    };

    let driver = match driver_res {
        Ok(d) => d,
        Err(e) => {
            return JudgeResponse {
                ok: false,
                verdict: "Compile Error".to_string(),
                compile_ms: 0,
                runtime_ms: 0,
                passed_count: 0,
                total_count: selected.len(),
                cases: vec![],
                diagnostics: vec![],
                raw_error: e,
                trace_events: vec![],
            };
        }
    };

    let exec = compile_and_run_single(cfg, &driver, &req.code, "", &nonce).await;

    if !exec.compile_ok {
        return JudgeResponse {
            ok: false,
            verdict: if exec.sandbox_blocked.is_some() {
                "Blocked"
            } else {
                "Compile Error"
            }
            .to_string(),
            compile_ms: exec.compile_ms,
            runtime_ms: 0,
            passed_count: 0,
            total_count: selected.len(),
            cases: vec![],
            diagnostics: exec.diagnostics,
            raw_error: exec.raw_compile_err,
            trace_events: vec![],
        };
    }

    let compare = req.harness.compare.as_deref().unwrap_or_else(|| {
        if req.harness.return_type.as_deref() == Some("void") && req.harness.mutate_param_index.is_none() {
            "stdout_trim"
        } else {
            "exact"
        }
    });

    let mut cases = Vec::with_capacity(selected.len());
    for (i, tc) in selected.iter().enumerate() {
        let res_obj = exec.result_lines.iter().find(|r| r.get("idx").and_then(|x| x.as_u64()) == Some(i as u64));
        let input_preview = if req.harness.mode == "class_ops" {
            let ops = tc.ops.as_ref().map(|o| json!(o).to_string()).unwrap_or_default();
            let args = tc.args.as_ref().map(|a| json!(a).to_string()).unwrap_or_default();
            format!("ops = {}, args = {}", ops, args)
        } else {
            format_input_preview(&req.harness.params, tc.args.as_deref().unwrap_or(&[]))
        };

        if let Some(obj) = res_obj {
            let actual = obj.get("actual").cloned().unwrap_or(Value::Null);
            let case_stdout = obj.get("stdout").and_then(|s| s.as_str()).unwrap_or("").to_string();
            let runtime_us = obj.get("runtimeUs").and_then(|u| u.as_u64()).unwrap_or(0);
            let err_opt = obj.get("error").and_then(|e| e.as_str()).map(|s| s.to_string());

            let exp_display = if compare == "stdout_trim" {
                Value::String(normalize_stdout(tc.expected.as_str().unwrap_or("")))
            } else {
                tc.expected.clone()
            };
            let act_display = if compare == "stdout_trim" {
                Value::String(normalize_stdout(actual.as_str().unwrap_or("")))
            } else {
                actual.clone()
            };

            let passed = err_opt.is_none() && values_match(&tc.expected, &actual, compare);
            cases.push(TestCaseResult {
                id: tc.id.clone().unwrap_or_else(|| format!("case-{}", i + 1)),
                label: tc.label.clone().unwrap_or_else(|| format!("Case {}", i + 1)),
                hidden: tc.hidden.unwrap_or(false),
                passed,
                input: input_preview,
                expected: exp_display,
                actual: Some(act_display),
                stdout: case_stdout,
                runtime_us,
                error: err_opt,
            });
        } else {
            let crash_msg = if exec.timed_out {
                "Time Limit Exceeded (>2s)".to_string()
            } else if let Some(sig) = exec.signal {
                format!("Runtime crash (signal {})", sig)
            } else if !exec.stderr.trim().is_empty() {
                exec.stderr.clone()
            } else {
                "Process exited before finishing this test case".to_string()
            };
            cases.push(TestCaseResult {
                id: tc.id.clone().unwrap_or_else(|| format!("case-{}", i + 1)),
                label: tc.label.clone().unwrap_or_else(|| format!("Case {}", i + 1)),
                hidden: tc.hidden.unwrap_or(false),
                passed: false,
                input: input_preview,
                expected: tc.expected.clone(),
                actual: None,
                stdout: String::new(),
                runtime_us: 0,
                error: Some(crash_msg),
            });
        }
    }

    let passed_count = cases.iter().filter(|c| c.passed).count();
    let any_case_err = cases.iter().any(|c| c.error.is_some());
    let verdict = if exec.timed_out {
        "Time Limit Exceeded"
    } else if exec.exit_code != Some(0) || any_case_err {
        "Runtime Error"
    } else if passed_count == cases.len() {
        "Accepted"
    } else {
        "Wrong Answer"
    };

    JudgeResponse {
        ok: verdict == "Accepted",
        verdict: verdict.to_string(),
        compile_ms: exec.compile_ms,
        runtime_ms: exec.exec_ms,
        passed_count,
        total_count: cases.len(),
        cases,
        diagnostics: vec![],
        raw_error: exec.stderr,
        trace_events: exec.trace_events,
    }
}
