from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.authentication.security import require_admin, require_authorized_uploader
from app.database.db import get_db
from app.models.category import CulturalCategory
from app.models.digital_archive import DigitalArchive
from app.models.heritage_site import HeritageSite
from app.models.user import User
from app.schemas.digital_archive import DigitalArchiveCreate, DigitalArchiveOut, DigitalArchiveUpdate
from app.services.upload_service import save_uploaded_file

router = APIRouter(prefix="/api/archives", tags=["Digital Archives"])


@router.get("", response_model=List[DigitalArchiveOut])
def list_archives(
    search: Optional[str] = Query(None, max_length=150),
    category_id: Optional[int] = Query(None, gt=0),
    media_type: Optional[str] = Query(None, pattern="^(image|document|audio|artwork)$"),
    heritage_site_id: Optional[int] = Query(None, gt=0),
    db: Session = Depends(get_db),
):
    """List digital archive items with search, category, and media type filters."""
    query = db.query(DigitalArchive).options(joinedload(DigitalArchive.category))

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                DigitalArchive.title.ilike(term),
                DigitalArchive.description.ilike(term),
                DigitalArchive.contributor_name.ilike(term),
                DigitalArchive.location.ilike(term),
                DigitalArchive.source_reference.ilike(term),
            )
        )

    if category_id is not None:
        query = query.filter(DigitalArchive.category_id == category_id)
    if media_type:
        query = query.filter(DigitalArchive.media_type == media_type)
    if heritage_site_id is not None:
        query = query.filter(DigitalArchive.heritage_site_id == heritage_site_id)

    return query.order_by(DigitalArchive.created_at.desc()).all()


@router.get("/{archive_id}", response_model=DigitalArchiveOut)
def get_archive(archive_id: int, db: Session = Depends(get_db)):
    """Get a single digital archive record."""
    item = (
        db.query(DigitalArchive)
        .options(joinedload(DigitalArchive.category))
        .filter(DigitalArchive.id == archive_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archive record not found.")
    return item


@router.post("/upload", response_model=DigitalArchiveOut, status_code=status.HTTP_201_CREATED)
async def upload_archive_item(
    title: str = Form(..., min_length=2, max_length=220),
    description: str = Form(..., min_length=10),
    approximate_period: Optional[str] = Form(None, max_length=120),
    contributor_name: str = Form(..., min_length=2, max_length=150),
    attribution_copyright: str = Form(..., min_length=3, max_length=300),
    location: str = Form(..., min_length=2, max_length=200),
    source_reference: str = Form(..., min_length=3, max_length=300),
    category_id: int = Form(..., gt=0),
    media_type: str = Form("image"),
    heritage_site_id: Optional[int] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_authorized_uploader),
):
    """Upload a digital archive image, document, or recording (Authorized users & Admins)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced archive category not found.")

    if heritage_site_id is not None:
        site = db.query(HeritageSite).filter(HeritageSite.id == heritage_site_id).first()
        if not site:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced heritage site not found.")

    if media_type not in ("image", "document", "audio", "artwork"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid media_type value.")

    saved = await save_uploaded_file(file, "archives", allow_documents=True, allow_audio=True)

    record = DigitalArchive(
        title=title.strip(),
        description=description.strip(),
        approximate_period=approximate_period.strip() if approximate_period else None,
        contributor_name=contributor_name.strip(),
        attribution_copyright=attribution_copyright.strip(),
        location=location.strip(),
        source_reference=source_reference.strip(),
        media_url=saved["url"],
        media_type=media_type,
        file_size_bytes=saved["file_size_bytes"],
        is_demo_data=False,
        category_id=category_id,
        heritage_site_id=heritage_site_id,
        uploaded_by=current_user.id,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return db.query(DigitalArchive).options(joinedload(DigitalArchive.category)).filter(DigitalArchive.id == record.id).first()


@router.post("", response_model=DigitalArchiveOut, status_code=status.HTTP_201_CREATED)
def create_archive_record(
    payload: DigitalArchiveCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Create a digital archive record via JSON payload (Admin only)."""
    cat = db.query(CulturalCategory).filter(CulturalCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    record = DigitalArchive(**payload.model_dump(), uploaded_by=current_user.id)
    db.add(record)
    db.commit()
    db.refresh(record)
    return db.query(DigitalArchive).options(joinedload(DigitalArchive.category)).filter(DigitalArchive.id == record.id).first()


@router.put("/{archive_id}", response_model=DigitalArchiveOut)
def update_archive_record(
    archive_id: int,
    payload: DigitalArchiveUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Update an existing digital archive record (Admin only)."""
    record = db.query(DigitalArchive).filter(DigitalArchive.id == archive_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archive record not found.")

    update_data = payload.model_dump(exclude_unset=True)
    if "category_id" in update_data:
        cat = db.query(CulturalCategory).filter(CulturalCategory.id == update_data["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced category does not exist.")

    for field, value in update_data.items():
        setattr(record, field, value)

    db.commit()
    return db.query(DigitalArchive).options(joinedload(DigitalArchive.category)).filter(DigitalArchive.id == record.id).first()


@router.delete("/{archive_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_archive_record(
    archive_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Delete a digital archive record (Admin only)."""
    record = db.query(DigitalArchive).filter(DigitalArchive.id == archive_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archive record not found.")

    db.delete(record)
    db.commit()
