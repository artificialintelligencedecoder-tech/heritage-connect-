from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.authentication.security import require_admin
from app.database.db import get_db
from app.models.category import CulturalCategory
from app.models.cultural_event import CulturalEvent
from app.models.user import User
from app.schemas.cultural_event import CulturalEventCreate, CulturalEventOut, CulturalEventUpdate
from app.services.slug_service import generate_unique_slug

router = APIRouter(prefix="/api/events", tags=["Cultural Events"])


@router.get("", response_model=List[CulturalEventOut])
def list_events(
    search: Optional[str] = Query(None, max_length=150),
    category_id: Optional[int] = Query(None, gt=0),
    district: Optional[str] = Query(None, max_length=120),
    timeline: str = Query("all", pattern="^(all|upcoming|past)$"),
    featured: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    """List cultural events filtered by timeline (upcoming/past/all), category, district, or search text."""
    query = db.query(CulturalEvent).options(joinedload(CulturalEvent.category))
    today = date.today()

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                CulturalEvent.name.ilike(term),
                CulturalEvent.description.ilike(term),
                CulturalEvent.location.ilike(term),
                CulturalEvent.district.ilike(term),
            )
        )

    if category_id is not None:
        query = query.filter(CulturalEvent.category_id == category_id)
    if district and district.strip():
        query = query.filter(CulturalEvent.district == district.strip())
    if featured is not None:
        query = query.filter(CulturalEvent.is_featured == featured)

    if timeline == "upcoming":
        query = query.filter(CulturalEvent.event_date >= today).order_by(CulturalEvent.event_date.asc())
    elif timeline == "past":
        query = query.filter(CulturalEvent.event_date < today).order_by(CulturalEvent.event_date.desc())
    else:
        query = query.order_by(CulturalEvent.event_date.asc())

    return query.all()


@router.get("/{slug_or_id}", response_model=CulturalEventOut)
def get_event(slug_or_id: str, db: Session = Depends(get_db)):
    """Get full details for a cultural event by slug or ID."""
    query = db.query(CulturalEvent).options(joinedload(CulturalEvent.category))
    if slug_or_id.isdigit():
        event = query.filter(CulturalEvent.id == int(slug_or_id)).first()
    else:
        event = query.filter(CulturalEvent.slug == slug_or_id).first()

    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cultural event not found.")
    return event


@router.post("", response_model=CulturalEventOut, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: CulturalEventCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Create a new cultural event (Admin only)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    slug = generate_unique_slug(db, CulturalEvent, payload.name, payload.slug)
    event = CulturalEvent(
        **payload.model_dump(exclude={"slug"}),
        slug=slug,
        created_by=admin_user.id,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return db.query(CulturalEvent).options(joinedload(CulturalEvent.category)).filter(CulturalEvent.id == event.id).first()


@router.put("/{event_id}", response_model=CulturalEventOut)
def update_event(
    event_id: int,
    payload: CulturalEventUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Update a cultural event (Admin only)."""
    event = db.query(CulturalEvent).filter(CulturalEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cultural event not found.")

    update_data = payload.model_dump(exclude_unset=True)
    if "category_id" in update_data:
        cat = db.query(CulturalCategory).filter(CulturalCategory.id == update_data["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    for field, value in update_data.items():
        setattr(event, field, value)

    db.commit()
    return db.query(CulturalEvent).options(joinedload(CulturalEvent.category)).filter(CulturalEvent.id == event.id).first()


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Delete a cultural event (Admin only)."""
    event = db.query(CulturalEvent).filter(CulturalEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cultural event not found.")

    db.delete(event)
    db.commit()
