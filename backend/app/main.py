from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import BASE_DIR, UPLOADS_DIR, settings
from app.database.seed import init_db
from app.routers import auth, archives, categories, contributions, dashboard, events, heritage, uploads


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Ensure upload directories exist and initialize + seed SQLite on startup."""
    for folder in ("heritage", "events", "archives", "submissions", "categories"):
        (UPLOADS_DIR / folder).mkdir(parents=True, exist_ok=True)
    init_db()
    yield


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    version=settings.APP_VERSION,
    description="Digital Heritage Preservation and Cultural Information Portal REST API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=500)


@app.middleware("http")
async def add_cache_headers(request: Request, call_next):
    """Apply aggressive browser caching to hashed assets and static images."""
    response = await call_next(request)
    path = request.url.path
    if path.startswith("/assets/"):
        response.headers.setdefault("Cache-Control", "public, max-age=31536000, immutable")
    elif path.startswith("/images/"):
        response.headers.setdefault("Cache-Control", "public, max-age=86400")
    elif path.startswith("/uploads/"):
        response.headers.setdefault("Cache-Control", "public, max-age=3600")
    return response


@app.exception_handler(Exception)
async def safe_unhandled_exception_handler(_request: Request, _exc: Exception):
    """Return safe generic error messages without leaking internal stack traces."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


# Serve uploaded media files safely as static assets
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Register API routers
app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(heritage.router)
app.include_router(events.router)
app.include_router(archives.router)
app.include_router(contributions.router)
app.include_router(dashboard.router)
app.include_router(uploads.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Simple backend readiness probe."""
    return {"status": "ok", "service": settings.APP_NAME, "version": settings.APP_VERSION}


# Serve built React frontend bundle (SPA) when available for unified single-port hosting
FRONTEND_DIST_DIR = (BASE_DIR.parent / "frontend" / "dist").resolve()
if FRONTEND_DIST_DIR.exists() and (FRONTEND_DIST_DIR / "index.html").exists():
    assets_dir = FRONTEND_DIST_DIR / "assets"
    images_dir = FRONTEND_DIST_DIR / "images"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend-assets")
    if images_dir.exists():
        app.mount("/images", StaticFiles(directory=str(images_dir)), name="frontend-images")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        """Serve static dist files or fall back to index.html for React Router paths."""
        if full_path.startswith("api/") or full_path == "api" or full_path.startswith("uploads/"):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
        if full_path:
            candidate = (FRONTEND_DIST_DIR / full_path).resolve()
            if candidate.is_relative_to(FRONTEND_DIST_DIR) and candidate.is_file():
                return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST_DIR / "index.html")
