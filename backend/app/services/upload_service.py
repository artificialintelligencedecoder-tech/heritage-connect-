import io
from pathlib import Path
import uuid
from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError
from app.config import UPLOADS_DIR, settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_DOCUMENT_EXTENSIONS = {".pdf", ".txt", ".md"}
ALLOWED_AUDIO_EXTENSIONS = {".mp3", ".wav", ".ogg"}
ALLOWED_SUBFOLDERS = {"heritage", "events", "archives", "submissions", "categories"}

MAX_IMAGE_DIMENSION = 1920


async def save_uploaded_file(
    upload: UploadFile,
    subfolder: str,
    allow_documents: bool = False,
    allow_audio: bool = False,
) -> dict:
    """Validate, optionally process via Pillow, and safely persist an uploaded file."""
    if subfolder not in ALLOWED_SUBFOLDERS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid upload target folder.")

    original_name = Path(upload.filename or "file").name
    ext = Path(original_name).suffix.lower()

    allowed_exts = set(ALLOWED_IMAGE_EXTENSIONS)
    if allow_documents:
        allowed_exts |= ALLOWED_DOCUMENT_EXTENSIONS
    if allow_audio:
        allowed_exts |= ALLOWED_AUDIO_EXTENSIONS

    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(allowed_exts))}",
        )

    raw_bytes = await upload.read()
    if not raw_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    if len(raw_bytes) > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {max_mb} MB.",
        )

    target_dir = UPLOADS_DIR / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)
    unique_id = uuid.uuid4().hex[:16]

    if ext in ALLOWED_IMAGE_EXTENSIONS:
        # Verify and sanitize image content using Pillow
        try:
            with Image.open(io.BytesIO(raw_bytes)) as img:
                img.verify()
            with Image.open(io.BytesIO(raw_bytes)) as img:
                img = ImageOps.exif_transpose(img)
                if max(img.size) > MAX_IMAGE_DIMENSION:
                    img.thumbnail((MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION), Image.Resampling.LANCZOS)
                save_ext = ".jpg" if ext in {".jpg", ".jpeg"} else ext
                if save_ext == ".jpg" and img.mode in ("RGBA", "P", "LA"):
                    img = img.convert("RGB")
                filename = f"{unique_id}{save_ext}"
                dest_path = target_dir / filename
                img.save(dest_path, optimize=True, quality=88)
        except (UnidentifiedImageError, OSError) as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is not a valid or readable image.",
            ) from exc

        file_size = dest_path.stat().st_size
        media_type = "image"
    else:
        # Validate PDF magic header when extension is .pdf
        if ext == ".pdf" and not raw_bytes.startswith(b"%PDF"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded PDF file failed format verification.",
            )
        filename = f"{unique_id}{ext}"
        dest_path = target_dir / filename
        dest_path.write_bytes(raw_bytes)
        file_size = len(raw_bytes)
        media_type = "audio" if ext in ALLOWED_AUDIO_EXTENSIONS else "document"

    return {
        "url": f"/uploads/{subfolder}/{filename}",
        "original_name": original_name,
        "media_type": media_type,
        "file_size_bytes": file_size,
    }
