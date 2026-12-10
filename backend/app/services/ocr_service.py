import base64
import re
from typing import List, Tuple
import fitz
import httpx
from app.config import OCR_MAX_PDF_PAGES, OCR_MODEL_NAME, OPENROUTER_API_KEY

OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"

OCR_SYSTEM_PROMPT = (
    "You are a precise document OCR engine. "
    "Transcribe all visible text from the provided resume image(s) verbatim, "
    "preserving reading order, section headings, bullet points, dates, and exact spelling of names. "
    "Output plain text only—do not summarize, translate, or add commentary."
)


def render_pdf_pages_to_png(file_bytes: bytes, max_pages: int = OCR_MAX_PDF_PAGES) -> List[Tuple[bytes, str]]:
    """Render up to max_pages of a PDF to PNG bytes at 150 DPI for OCR."""
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    images: List[Tuple[bytes, str]] = []
    zoom = 150 / 72
    matrix = fitz.Matrix(zoom, zoom)

    try:
        for page_index in range(min(len(doc), max_pages)):
            page = doc[page_index]
            pix = page.get_pixmap(matrix=matrix, alpha=False)
            images.append((pix.tobytes("png"), "image/png"))
    finally:
        doc.close()

    return images


def _strip_reasoning_tags(text: str) -> str:
    return re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL).strip()


def extract_text_with_openrouter_ocr(
    images: List[Tuple[bytes, str]],
    model_name: str = OCR_MODEL_NAME,
) -> str:
    """Send one or more (bytes, mime_type) images to OpenRouter Vision OCR with reasoning disabled."""
    if not images:
        raise ValueError("No image pages found to run OCR.")

    if not OPENROUTER_API_KEY:
        raise ValueError(
            "OPENROUTER_API_KEY is not configured. Set it in backend/.env to enable OCR for scanned PDFs and images."
        )

    content_parts: list[dict] = [
        {"type": "text", "text": "Extract all text from this resume document:"}
    ]
    for img_bytes, mime_type in images:
        encoded = base64.b64encode(img_bytes).decode("ascii")
        content_parts.append(
            {
                "type": "image_url",
                "image_url": {"url": f"data:{mime_type};base64,{encoded}"},
            }
        )

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": model_name,
        "messages": [
            {"role": "system", "content": OCR_SYSTEM_PROMPT},
            {"role": "user", "content": content_parts},
        ],
        "reasoning": {"enabled": False},
        "temperature": 0.0,
    }

    with httpx.Client(timeout=90.0) as client:
        response = client.post(OPENROUTER_CHAT_URL, headers=headers, json=payload)

        if response.status_code == 400 and "reasoning" in response.text.lower():
            payload.pop("reasoning", None)
            response = client.post(OPENROUTER_CHAT_URL, headers=headers, json=payload)

        if response.status_code >= 400:
            raise RuntimeError(
                f"OpenRouter OCR request failed ({response.status_code}): {response.text}"
            )

        data = response.json()

    choices = data.get("choices") or []
    if not choices:
        raise RuntimeError("OpenRouter OCR returned no choices.")

    raw_content = choices[0].get("message", {}).get("content") or ""
    return _strip_reasoning_tags(raw_content)
