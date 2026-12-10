/**
 * Client-side preparation of Mentor attachments: images (resized and compressed to fit the API caps)
 * and text-like files (read as text, size-capped). PDF text is extracted lazily with pdfjs-dist.
 */

export const MEDIA_LIMITS = {
  maxImages: 4,
  maxFiles: 4,
  imageBytes: 450 * 1024, // per image after resizing (server cap is 600 KiB)
  totalImageBytes: 1800 * 1024, // all images together (server cap is 2 MiB)
  imageSourceBytes: 25 * 1024 * 1024,
  fileSourceBytes: 1024 * 1024,
  pdfSourceBytes: 12 * 1024 * 1024,
  fileChars: 12000,
  totalFileChars: 32000,
  pdfPages: 25,
};

/** Merge what the server says it accepts with the client defaults. An old server means 1 image and no files. */
export function mediaLimits(capabilities = {}) {
  const caps = capabilities || {};
  return {
    ...MEDIA_LIMITS,
    maxImages: Math.min(MEDIA_LIMITS.maxImages, Number(caps.maxImages) || 1),
    maxFiles: caps.textAttachments ? Math.min(MEDIA_LIMITS.maxFiles, Number(caps.maxAttachments) || MEDIA_LIMITS.maxFiles) : 0,
    fileChars: Math.min(MEDIA_LIMITS.fileChars, Number(caps.maxAttachmentChars) || MEDIA_LIMITS.fileChars),
    totalFileChars: Math.min(MEDIA_LIMITS.totalFileChars, Number(caps.maxTotalAttachmentChars) || MEDIA_LIMITS.totalFileChars),
    imageBytes: Math.min(MEDIA_LIMITS.imageBytes, Number(caps.maxImageBytes) || MEDIA_LIMITS.imageBytes),
    totalImageBytes: Math.min(MEDIA_LIMITS.totalImageBytes, Number(caps.maxTotalImageBytes) || MEDIA_LIMITS.totalImageBytes),
  };
}

export const TEXT_EXTENSIONS = ["txt", "md", "py", "cpp", "cc", "c", "h", "hpp", "java", "js", "jsx", "ts", "tsx", "json", "csv", "html", "css", "sql", "yml", "yaml", "log", "sh", "rs", "go"];
export const FILE_ACCEPT = [...TEXT_EXTENSIONS.map((ext) => `.${ext}`), ".pdf", "text/plain", "application/pdf"].join(",");
const IMAGE_TYPE = /^image\/(png|jpe?g|webp|gif|heic|heif|avif|bmp)$/i;
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|heic|heif|avif|bmp)$/i;

export function extensionOf(name) {
  const match = /\.([a-z0-9]+)$/i.exec(String(name || ""));
  return match ? match[1].toLowerCase() : "";
}

export function classifyFile(file) {
  if (!file) return null;
  if (IMAGE_TYPE.test(file.type) || (!file.type && IMAGE_EXT.test(file.name))) return "image";
  if (file.type === "application/pdf" || extensionOf(file.name) === "pdf") return "pdf";
  if (file.type.startsWith("text/") || TEXT_EXTENSIONS.includes(extensionOf(file.name)) || file.type === "application/json") return "text";
  return null;
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function openImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { image, release: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    const heic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    throw new Error(heic
      ? "This browser can't open HEIC photos. Take a new photo, or pick a JPEG or PNG."
      : "This image couldn't be opened. Try a JPEG or PNG.");
  }
}

function makeThumb(image) {
  const side = 120;
  const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}

/** Resize and compress one image until it fits `maxBytes`. PNG screenshots keep PNG while they fit. */
export async function prepareImage(file, { maxBytes = MEDIA_LIMITS.imageBytes } = {}) {
  if (file.size > MEDIA_LIMITS.imageSourceBytes) throw new Error("Choose an image smaller than 25 MB.");
  const { image, release } = await openImage(file);
  try {
    const maxSide = Math.max(image.naturalWidth, image.naturalHeight);
    if (!maxSide) throw new Error("This image is empty.");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser couldn't prepare the image.");
    const isPng = /png/i.test(file.type);

    for (const side of [1600, 1280, 1024, 800, 640, 480]) {
      const scale = Math.min(1, side / maxSide);
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const attempts = isPng && side >= 1280 ? [["image/png"], ["image/jpeg", 0.86]] : [["image/jpeg", 0.82], ["image/jpeg", 0.66]];
      for (const [type, quality] of attempts) {
        const blob = await toBlob(canvas, type, quality);
        if (!blob?.size || blob.type !== type || blob.size > maxBytes) continue;
        return {
          name: file.name || "Pasted image",
          dataUrl: await readAsDataUrl(blob),
          bytes: blob.size,
          width: canvas.width,
          height: canvas.height,
          thumb: makeThumb(image),
        };
      }
    }
    throw new Error("This image is too large even after shrinking. Try a smaller photo or screenshot.");
  } finally {
    release();
  }
}

function looksBinary(text) {
  if (text.includes("\u0000")) return true;
  const bad = (text.match(/�/g) || []).length;
  return text.length > 0 && bad / text.length > 0.02;
}

export function capText(raw, maxChars) {
  const text = String(raw).replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "");
  if (text.length <= maxChars) return { text, truncated: false };
  const cut = text.slice(0, maxChars);
  const lastBreak = cut.lastIndexOf("\n");
  return { text: (lastBreak > maxChars * 0.8 ? cut.slice(0, lastBreak) : cut).trimEnd(), truncated: true };
}

export async function prepareTextFile(file, { maxChars = MEDIA_LIMITS.fileChars } = {}) {
  if (file.size > MEDIA_LIMITS.fileSourceBytes) throw new Error("This file is larger than 1 MB. Paste the part you need instead.");
  const raw = await file.text();
  if (looksBinary(raw)) throw new Error("That file doesn't look like plain text.");
  if (!raw.trim()) throw new Error("This file is empty.");
  const { text, truncated } = capText(raw, maxChars);
  return { name: file.name || "file.txt", text, chars: text.length, truncated };
}

let pdfModule = null;
async function loadPdfJs() {
  if (!pdfModule) {
    // The worker is bundled as a normal .js file (?worker), so any web server sends a script content type.
    pdfModule = Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker"),
    ]).then(([lib, worker]) => ({ lib, Worker: worker.default }));
  }
  try {
    return await pdfModule;
  } catch (err) {
    pdfModule = null;
    throw new Error("The PDF reader couldn't load. Check your connection and try again.");
  }
}

/** Extracts text from the first pages of a PDF. `onProgress(done, total)` reports pages. */
export async function preparePdf(file, { maxChars = MEDIA_LIMITS.fileChars, onProgress } = {}) {
  if (file.size > MEDIA_LIMITS.pdfSourceBytes) throw new Error("This PDF is larger than 12 MB. Attach a smaller one.");
  const { lib: pdfjs, Worker: PdfWorker } = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  // One fresh worker per PDF: pdf.js shuts a worker down when its document is destroyed.
  const worker = new pdfjs.PDFWorker({ port: new PdfWorker() });
  const task = pdfjs.getDocument({ data, worker, isEvalSupported: false, disableFontFace: true });
  const cleanUp = async () => {
    try { await task.destroy?.(); } catch {}
    try { worker.destroy?.(); } catch {}
  };
  let doc;
  try {
    doc = await task.promise;
  } catch (err) {
    await cleanUp();
    throw new Error(err?.name === "PasswordException" ? "This PDF is password protected." : "This PDF couldn't be read.");
  }
  try {
    const pages = Math.min(doc.numPages, MEDIA_LIMITS.pdfPages);
    let out = "";
    for (let number = 1; number <= pages; number++) {
      onProgress?.(number - 1, pages);
      const page = await doc.getPage(number);
      const content = await page.getTextContent();
      let line = "";
      let text = "";
      for (const item of content.items) {
        if (typeof item.str !== "string") continue;
        line += item.str;
        if (item.hasEOL) { text += `${line}\n`; line = ""; } else if (item.str && !item.str.endsWith(" ")) line += " ";
      }
      text += line;
      out += `\n--- Page ${number} ---\n${text.trim()}\n`;
      page.cleanup();
      if (out.length > maxChars * 1.5) break;
    }
    onProgress?.(pages, pages);
    if (!out.replace(/--- Page \d+ ---/g, "").trim()) {
      throw new Error("This PDF has no selectable text. It may be a scan; attach a photo of the page instead.");
    }
    const { text, truncated } = capText(out.trim(), maxChars);
    return { name: file.name || "document.pdf", text, chars: text.length, truncated: truncated || doc.numPages > pages, pages: doc.numPages };
  } finally {
    await cleanUp();
  }
}
