import io
import re
from pathlib import Path
from pypdf import PdfReader
import docx
from app.config import ALLOWED_EXTENSIONS, IMAGE_EXTENSIONS
from app.services.ocr_service import (
    extract_text_with_openrouter_ocr,
    render_pdf_pages_to_png,
)

IMAGE_MIME_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}

MIN_SELECTABLE_TEXT_LEN = 50


def clean_extracted_text(text: str) -> str:
    text = re.sub(r'\n\s*\n', '\n\n', text)
    text = re.sub(r'[ \t]+', ' ', text)
    return text.strip()


def extract_text_from_pdf(file_stream: io.BytesIO) -> str:
    reader = PdfReader(file_stream)
    text = ""
    links = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
        annots = page.get("/Annots")
        if annots:
            for annot in annots:
                obj = annot.get_object()
                action = obj.get("/A")
                if action and "/URI" in action:
                    uri = str(action["/URI"]).strip()
                    if uri and uri not in links:
                        links.append(uri)

    if links:
        text += "\n[Extracted Hyperlinks]\n" + "\n".join(links) + "\n"
    return text


def extract_text_from_docx(file_stream: io.BytesIO) -> str:
    doc = docx.Document(file_stream)
    text_parts = []

    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            text_parts.append(paragraph.text.strip())

    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
            if row_text:
                text_parts.append(row_text)

    links = []
    for rel in doc.part.rels.values():
        if rel.reltype.endswith("/hyperlink") and rel.target_ref:
            uri = str(rel.target_ref).strip()
            if uri and uri not in links:
                links.append(uri)

    if links:
        text_parts.append("\n[Extracted Hyperlinks]\n" + "\n".join(links))

    return "\n".join(text_parts)


def extract_text_from_txt(file_bytes: bytes) -> str:
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return file_bytes.decode("latin-1", errors="ignore")


def extract_document_text(file_bytes: bytes, filename: str) -> str:
    ext = Path(filename).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        allowed_str = ", ".join(sorted(ALLOWED_EXTENSIONS))
        raise ValueError(f"File format '{ext}' is not supported. Allowed formats: {allowed_str}")

    file_stream = io.BytesIO(file_bytes)
    raw_text = ""

    if ext == ".pdf":
        raw_text = extract_text_from_pdf(file_stream)
        if len(clean_extracted_text(raw_text)) < MIN_SELECTABLE_TEXT_LEN:
            pdf_images = render_pdf_pages_to_png(file_bytes)
            raw_text = extract_text_with_openrouter_ocr(pdf_images)
    elif ext == ".docx":
        raw_text = extract_text_from_docx(file_stream)
    elif ext == ".txt":
        raw_text = extract_text_from_txt(file_bytes)
    elif ext in IMAGE_EXTENSIONS:
        mime_type = IMAGE_MIME_TYPES[ext]
        raw_text = extract_text_with_openrouter_ocr([(file_bytes, mime_type)])

    cleaned = clean_extracted_text(raw_text)

    if not cleaned:
        raise ValueError("Failed to extract readable text from the uploaded file.")

    return cleaned
