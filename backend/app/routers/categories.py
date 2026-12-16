from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.authentication.security import require_admin
from app.database.db import get_db
from app.models.category import CulturalCategory
from app.models.cultural_event import CulturalEvent
from app.models.digital_archive import DigitalArchive
from app.models.heritage_site import HeritageSite
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.services.slug_service import generate_unique_slug

router = APIRouter(prefix="/api/categories", tags=["Cultural Categories"])


@router.get("", response_model=List[CategoryOut])
def list_categories(
    category_type: Optional[str] = Query(None, pattern="^(heritage|event|archive|knowledge)$"),
    db: Session = Depends(get_db),
):
    """List cultural categories, optionally filtered by type."""
    query = db.query(CulturalCategory)
    if category_type:
        query = query.filter(CulturalCategory.category_type == category_type)
    return query.order_by(CulturalCategory.display_order.asc(), CulturalCategory.name.asc()).all()


@router.get("/{slug_or_id}", response_model=CategoryOut)
def get_category(slug_or_id: str, db: Session = Depends(get_db)):
    """Fetch a single cultural category or Knowledge Hub topic by slug or ID."""
    if slug_or_id.isdigit():
        cat = db.query(CulturalCategory).filter(CulturalCategory.id == int(slug_or_id)).first()
    else:
        cat = db.query(CulturalCategory).filter(CulturalCategory.slug == slug_or_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")
    return cat


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Create a new cultural category (Admin only)."""
    slug = generate_unique_slug(db, CulturalCategory, payload.name, payload.slug)
    cat = CulturalCategory(
        name=payload.name.strip(),
        slug=slug,
        category_type=payload.category_type,
        description=payload.description.strip(),
        cultural_significance=payload.cultural_significance,
        region_focus=payload.region_focus,
        key_examples=payload.key_examples,
        image_url=payload.image_url or "/images/hero-hampi.jpg",
        icon_name=payload.icon_name or "Landmark",
        display_order=payload.display_order,
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Update a cultural category (Admin only)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(cat, field, value)

    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Delete a category if not referenced by existing records (Admin only)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    has_links = (
        db.query(HeritageSite).filter(HeritageSite.category_id == category_id).first()
        or db.query(CulturalEvent).filter(CulturalEvent.category_id == category_id).first()
        or db.query(DigitalArchive).filter(DigitalArchive.category_id == category_id).first()
    )
    if has_links:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete category while heritage sites, events, or archives reference it.",
        )

    db.delete(cat)
    db.commit()
