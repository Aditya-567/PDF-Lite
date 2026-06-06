import io
import json
import base64
import zipfile
from typing import List

import fitz  # PyMuPDF
import img2pdf
import pikepdf
import pytesseract
import docx2txt
from PIL import Image
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pdf2image import convert_from_bytes
from pypdf import PdfReader, PdfWriter

app = FastAPI(title="PDF Lite Pro API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-File-Size", "X-Original-Size", "X-New-Size", "X-Reduction"],
)


def human_size(data: bytes) -> str:
    size = len(data)
    for unit in ["B", "KB", "MB", "GB"]:
        if size < 1024:
            return f"{size:.2f} {unit}"
        size /= 1024
    return f"{size:.2f} TB"


# ── Health ────────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "PDF Lite Pro"}


# ── Merge ─────────────────────────────────────────────────────────────────────

@app.post("/api/merge")
async def merge_pdfs(files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(400, "Upload at least 2 PDF files.")
    writer = PdfWriter()
    for f in files:
        data = await f.read()
        writer.append(io.BytesIO(data))
    buf = io.BytesIO()
    writer.write(buf)
    final = buf.getvalue()
    return StreamingResponse(
        io.BytesIO(final),
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=merged.pdf",
            "X-File-Size": human_size(final),
        },
    )


# ── Image ↔ PDF ───────────────────────────────────────────────────────────────

@app.post("/api/jpg-to-pdf")
async def jpg_to_pdf(files: List[UploadFile] = File(...)):
    images = [await f.read() for f in files]
    pdf_bytes = img2pdf.convert(images)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=images.pdf"},
    )


@app.post("/api/pdf-to-jpg")
async def pdf_to_jpg(file: UploadFile = File(...)):
    data = await file.read()
    doc = fitz.open(stream=data, filetype="pdf")
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, page in enumerate(doc):
            pix = page.get_pixmap()
            zf.writestr(f"page_{i + 1}.jpg", pix.tobytes("jpg"))
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=pages.zip"},
    )


# ── Compress ──────────────────────────────────────────────────────────────────

@app.post("/api/compress")
async def compress_pdf(
    file: UploadFile = File(...),
    quality: int = Form(75),
    max_px: int = Form(1200),
):
    data = await file.read()
    quality = max(1, min(95, quality))
    max_px = max(300, min(4800, max_px))

    with fitz.open(stream=data, filetype="pdf") as doc:
        seen: set[int] = set()
        for page in doc:
            for img in page.get_images(full=True):
                xref = img[0]
                if xref in seen:
                    continue
                seen.add(xref)
                try:
                    info = doc.extract_image(xref)
                    w, h = info["width"], info["height"]
                    if w * h < 10_000:
                        continue
                    pil = Image.open(io.BytesIO(info["image"]))
                    if pil.mode not in ("RGB", "L"):
                        pil = pil.convert("RGB")
                    if max(w, h) > max_px:
                        ratio = max_px / max(w, h)
                        new_w, new_h = int(w * ratio), int(h * ratio)
                        pil = pil.resize((new_w, new_h), Image.LANCZOS)
                    else:
                        new_w, new_h = w, h
                    out = io.BytesIO()
                    pil.save(out, format="JPEG", quality=quality, optimize=True)
                    jpeg_bytes = out.getvalue()
                    doc.update_stream(xref, jpeg_bytes, new=True, compress=False)
                    doc.xref_set_key(xref, "Filter", "/DCTDecode")
                    doc.xref_set_key(xref, "Width", str(new_w))
                    doc.xref_set_key(xref, "Height", str(new_h))
                    cs = "/DeviceGray" if pil.mode == "L" else "/DeviceRGB"
                    doc.xref_set_key(xref, "ColorSpace", cs)
                    doc.xref_set_key(xref, "BitsPerComponent", "8")
                    doc.xref_set_key(xref, "DecodeParms", "null")
                except Exception:
                    continue

        buf = io.BytesIO()
        doc.save(
            buf,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=True,
        )

    compressed = buf.getvalue()
    orig_size = len(data)
    new_size = len(compressed)
    reduction = (orig_size - new_size) / orig_size * 100 if orig_size else 0
    return StreamingResponse(
        io.BytesIO(compressed),
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=compressed.pdf",
            "X-Original-Size": human_size(data),
            "X-New-Size": human_size(compressed),
            "X-Reduction": f"{reduction:.1f}%",
        },
    )


# ── Word → PDF ────────────────────────────────────────────────────────────────

@app.post("/api/word-to-pdf")
async def word_to_pdf(file: UploadFile = File(...)):
    data = await file.read()
    text = docx2txt.process(io.BytesIO(data)) or "(empty document)"
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 72), text, fontsize=11)
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=document.pdf"},
    )


# ── Visual Organizer ──────────────────────────────────────────────────────────

@app.post("/api/preview")
async def preview_pdf(file: UploadFile = File(...)):
    data = await file.read()
    doc = fitz.open(stream=data, filetype="pdf")
    pages = []
    for i, page in enumerate(doc):
        pix = page.get_pixmap(matrix=fitz.Matrix(0.25, 0.25))
        b64 = base64.b64encode(pix.tobytes("png")).decode()
        pages.append({"index": i, "thumbnail": b64})
    return JSONResponse({"pages": pages, "total": len(pages)})


@app.post("/api/reorder")
async def reorder_pdf(file: UploadFile = File(...), order: str = Form(...)):
    data = await file.read()
    indices = json.loads(order)
    reader = PdfReader(io.BytesIO(data))
    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[int(idx)])
    buf = io.BytesIO()
    writer.write(buf)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=reordered.pdf"},
    )


# ── Security ──────────────────────────────────────────────────────────────────

@app.post("/api/lock")
async def lock_pdf(file: UploadFile = File(...), password: str = Form(...)):
    data = await file.read()
    with pikepdf.open(io.BytesIO(data)) as pdf:
        buf = io.BytesIO()
        enc = pikepdf.Encryption(user=password, owner=password)
        pdf.save(buf, encryption=enc)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=locked.pdf"},
    )


@app.post("/api/unlock")
async def unlock_pdf(file: UploadFile = File(...), password: str = Form(...)):
    data = await file.read()
    try:
        with pikepdf.open(io.BytesIO(data), password=password) as pdf:
            buf = io.BytesIO()
            pdf.save(buf)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=unlocked.pdf"},
        )
    except pikepdf.PasswordError:
        raise HTTPException(401, "Incorrect password.")


# ── OCR ───────────────────────────────────────────────────────────────────────

@app.post("/api/ocr")
async def ocr_pdf(file: UploadFile = File(...), language: str = Form("eng")):
    data = await file.read()
    images = convert_from_bytes(data)
    text = ""
    for i, img in enumerate(images):
        text += f"\n--- Page {i + 1} ---\n"
        text += pytesseract.image_to_string(img, lang=language)
    return JSONResponse({"text": text, "pages": len(images)})


# ── Repair ────────────────────────────────────────────────────────────────────

@app.post("/api/repair")
async def repair_pdf(file: UploadFile = File(...)):
    data = await file.read()
    try:
        with pikepdf.open(io.BytesIO(data)) as pdf:
            buf = io.BytesIO()
            pdf.save(buf)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=repaired.pdf"},
        )
    except Exception as e:
        raise HTTPException(422, f"Repair failed: {e}")
