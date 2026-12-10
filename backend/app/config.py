import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "samples"

load_dotenv(BASE_DIR / ".env")

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
DEFAULT_MODEL_NAME = os.getenv("LLM_MODEL", "openai/gpt-oss-120b")

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OCR_MODEL_NAME = os.getenv("OCR_MODEL", "nvidia/nemotron-3.5-super-vl:free")
OCR_MAX_PDF_PAGES = int(os.getenv("OCR_MAX_PDF_PAGES", "4"))

LLM_SETTINGS = {
    "temperature": 0.2,
    "top_p": 0.9,
}

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"} | IMAGE_EXTENSIONS
MAX_FILE_SIZE_MB = 10
