// All API calls use relative paths — Vite proxies /api → http://localhost:8000

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  return res;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function mergePDFs(files) {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await handleResponse(await fetch("/api/merge", { method: "POST", body: form }));
  const size = res.headers.get("x-file-size");
  const blob = await res.blob();
  return { blob, size };
}

export async function jpgToPDF(files) {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await handleResponse(await fetch("/api/jpg-to-pdf", { method: "POST", body: form }));
  return res.blob();
}

export async function pdfToJPG(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await handleResponse(await fetch("/api/pdf-to-jpg", { method: "POST", body: form }));
  return res.blob();
}

export async function compressPDF(file, quality = 75, max_px = 1200) {
  const form = new FormData();
  form.append("file", file);
  form.append("quality", String(quality));
  form.append("max_px", String(max_px));
  const res = await handleResponse(await fetch("/api/compress", { method: "POST", body: form }));
  const originalSize = res.headers.get("x-original-size");
  const newSize = res.headers.get("x-new-size");
  const reduction = res.headers.get("x-reduction");
  const blob = await res.blob();
  return { blob, originalSize, newSize, reduction };
}

export async function wordToPDF(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await handleResponse(await fetch("/api/word-to-pdf", { method: "POST", body: form }));
  return res.blob();
}

export async function previewPDF(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await handleResponse(await fetch("/api/preview", { method: "POST", body: form }));
  return res.json();
}

export async function reorderPDF(file, order) {
  const form = new FormData();
  form.append("file", file);
  form.append("order", JSON.stringify(order));
  const res = await handleResponse(await fetch("/api/reorder", { method: "POST", body: form }));
  return res.blob();
}

export async function lockPDF(file, password) {
  const form = new FormData();
  form.append("file", file);
  form.append("password", password);
  const res = await handleResponse(await fetch("/api/lock", { method: "POST", body: form }));
  return res.blob();
}

export async function unlockPDF(file, password) {
  const form = new FormData();
  form.append("file", file);
  form.append("password", password);
  const res = await handleResponse(await fetch("/api/unlock", { method: "POST", body: form }));
  return res.blob();
}

export async function ocrPDF(file, language) {
  const form = new FormData();
  form.append("file", file);
  form.append("language", language);
  const res = await handleResponse(await fetch("/api/ocr", { method: "POST", body: form }));
  return res.json();
}

export async function repairPDF(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await handleResponse(await fetch("/api/repair", { method: "POST", body: form }));
  return res.blob();
}
