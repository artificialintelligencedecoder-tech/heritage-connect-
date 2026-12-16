from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.authentication.security import require_admin
from app.database.db import get_db
from app.models.category import CulturalCategory
from app.models.heritage_site import HeritageSite
from app.models.user import User
from app.schemas.heritage_site import (
    HeritageSiteCreate,
    HeritageSiteDetailOut,
    HeritageSiteOut,
    HeritageSiteUpdate,
)
from app.services.slug_service import generate_unique_slug

router = APIRouter(prefix="/api/heritage", tags=["Heritage Sites"])


@router.get("/filters")
def get_heritage_filters(db: Session = Depends(get_db)):
    """Return distinct districts, periods, and heritage categories for filter controls."""
    districts = [
        row[0]
        for row in db.query(HeritageSite.district).distinct().order_by(HeritageSite.district.asc()).all()
    ]
    periods = [
        row[0]
        for row in db.query(HeritageSite.historical_period)
        .distinct()
        .order_by(HeritageSite.historical_period.asc())
        .all()
    ]
    categories = (
        db.query(CulturalCategory)
        .filter(CulturalCategory.category_type == "heritage")
        .order_by(CulturalCategory.display_order.asc(), CulturalCategory.name.asc())
        .all()
    )
    return {
        "districts": districts,
        "periods": periods,
        "categories": [{"id": c.id, "name": c.name, "slug": c.slug} for c in categories],
    }


@router.get("", response_model=List[HeritageSiteOut])
def list_heritage_sites(
    search: Optional[str] = Query(None, max_length=150),
    district: Optional[str] = Query(None, max_length=120),
    category_id: Optional[int] = Query(None, gt=0),
    period: Optional[str] = Query(None, max_length=150),
    featured: Optional[bool] = Query(None),
    sort_by: str = Query("featured", pattern="^(featured|name_asc|name_desc|newest|district)$"),
    db: Session = Depends(get_db),
):
    """Search, filter, and sort heritage sites."""
    query = db.query(HeritageSite).options(joinedload(HeritageSite.category))

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                HeritageSite.name.ilike(term),
                HeritageSite.location.ilike(term),
                HeritageSite.district.ilike(term),
                HeritageSite.historical_description.ilike(term),
                HeritageSite.historical_period.ilike(term),
            )
        )

    if district and district.strip():
        query = query.filter(HeritageSite.district == district.strip())
    if category_id is not None:
        query = query.filter(HeritageSite.category_id == category_id)
    if period and period.strip():
        query = query.filter(HeritageSite.historical_period == period.strip())
    if featured is not None:
        query = query.filter(HeritageSite.is_featured == featured)

    if sort_by == "name_asc":
        query = query.order_by(HeritageSite.name.asc())
    elif sort_by == "name_desc":
        query = query.order_by(HeritageSite.name.desc())
    elif sort_by == "newest":
        query = query.order_by(HeritageSite.created_at.desc())
    elif sort_by == "district":
        query = query.order_by(HeritageSite.district.asc(), HeritageSite.name.asc())
    else:
        query = query.order_by(HeritageSite.is_featured.desc(), HeritageSite.name.asc())

    return query.all()


@router.get("/{slug_or_id}", response_model=HeritageSiteDetailOut)
def get_heritage_site(slug_or_id: str, db: Session = Depends(get_db)):
    """Retrieve full heritage site details alongside related sites."""
    base_query = db.query(HeritageSite).options(joinedload(HeritageSite.category))
    if slug_or_id.isdigit():
        site = base_query.filter(HeritageSite.id == int(slug_or_id)).first()
    else:
        site = base_query.filter(HeritageSite.slug == slug_or_id).first()

    if not site:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Heritage site not found.")

    related = (
        db.query(HeritageSite)
        .options(joinedload(HeritageSite.category))
        .filter(HeritageSite.id != site.id)
        .filter(
            or_(
                HeritageSite.category_id == site.category_id,
                HeritageSite.district == site.district,
            )
        )
        .limit(3)
        .all()
    )
    if len(related) < 3:
        existing_ids = {site.id} | {r.id for r in related}
        fallback = (
            db.query(HeritageSite)
            .options(joinedload(HeritageSite.category))
            .filter(~HeritageSite.id.in_(existing_ids))
            .limit(3 - len(related))
            .all()
        )
        related.extend(fallback)

    detail = HeritageSiteDetailOut.model_validate(site)
    detail.related_sites = [HeritageSiteOut.model_validate(r) for r in related]
    return detail


@router.post("", response_model=HeritageSiteOut, status_code=status.HTTP_201_CREATED)
def create_heritage_site(
    payload: HeritageSiteCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Create a new heritage site record (Admin only)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    slug = generate_unique_slug(db, HeritageSite, payload.name, payload.slug)
    site = HeritageSite(
        **payload.model_dump(exclude={"slug"}),
        slug=slug,
        created_by=admin_user.id,
    )
    db.add(site)
    db.commit()
    db.refresh(site)
    return db.query(HeritageSite).options(joinedload(HeritageSite.category)).filter(HeritageSite.id == site.id).first()


@router.put("/{site_id}", response_model=HeritageSiteOut)
def update_heritage_site(
    site_id: int,
    payload: HeritageSiteUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Update an existing heritage site record (Admin only)."""
    site = db.query(HeritageSite).filter(HeritageSite.id == site_id).first()
    if not site:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Heritage site not found.")

    update_data = payload.model_dump(exclude_unset=True)
    if "category_id" in update_data:
        cat = db.query(CulturalCategory).filter(CulturalCategory.id == update_data["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    for field, value in update_data.items():
        setattr(site, field, value)

    db.commit()
    return db.query(HeritageSite).options(joinedload(HeritageSite.category)).filter(HeritageSite.id == site.id).first()


@router.delete("/{site_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_heritage_site(
    site_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Delete a heritage site record (Admin only)."""
    site = db.query(HeritageSite).filter(HeritageSite.id == site_id).first()
    if not site:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Heritage site not found.")

    db.delete(site)
    db.commit()
