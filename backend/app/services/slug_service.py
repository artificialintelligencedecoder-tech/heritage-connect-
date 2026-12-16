import re
from sqlalchemy.orm import Session


def slugify(text: str) -> str:
    """Convert text into a clean URL-safe slug."""
    cleaned = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    cleaned = re.sub(r"[-\s]+", "-", cleaned)
    return cleaned or "record"


def generate_unique_slug(db: Session, model, title: str, preferred_slug: str | None = None, exclude_id: int | None = None) -> str:
    """Generate a unique slug for the given SQLAlchemy model."""
    base_slug = slugify(preferred_slug or title)
    candidate = base_slug
    counter = 2

    while True:
        query = db.query(model).filter(model.slug == candidate)
        if exclude_id is not None:
            query = query.filter(model.id != exclude_id)
        if query.first() is None:
            return candidate
        candidate = f"{base_slug}-{counter}"
        counter += 1
