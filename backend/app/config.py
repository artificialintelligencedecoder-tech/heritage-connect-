from pathlib import Path
import secrets
from pydantic_settings import BaseSettings


BASE_DIR = Path(__file__).resolve().parent.parent
UPLOADS_DIR = BASE_DIR / "uploads"
DB_PATH = BASE_DIR / "heritage_connect.db"


class Settings(BaseSettings):
    APP_NAME: str = "HERITAGE CONNECT"
    APP_VERSION: str = "1.0.0"
    DATABASE_URL: str = f"sqlite:///{DB_PATH}"
    # Fallback ephemeral secret for local dev if env var not supplied;
    # in production, always set HERITAGE_SECRET_KEY in environment.
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12  # 12 hours
    MAX_UPLOAD_SIZE_BYTES: int = 8 * 1024 * 1024  # 8 MB
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]

    model_config = {"env_prefix": "HERITAGE_", "env_file": ".env", "extra": "ignore"}


settings = Settings()

# Persist generated dev secret key in a local gitignored file so server reloads keep sessions valid
_DEV_SECRET_FILE = BASE_DIR / ".dev_secret_key"
if not _DEV_SECRET_FILE.exists():
    _DEV_SECRET_FILE.write_text(settings.SECRET_KEY, encoding="utf-8")
else:
    stored_key = _DEV_SECRET_FILE.read_text(encoding="utf-8").strip()
    if stored_key:
        settings.SECRET_KEY = stored_key
