from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy.orm import Session

from app.authentication.security import require_admin
from app.database.db import get_db
from app.models.community_submission import CommunitySubmission
from app.models.user import User
from app.schemas.community_submission import (
    ALLOWED_SUBMISSION_CATEGORIES,
    CommunitySubmissionOut,
    CommunitySubmissionPublicReceipt,
    CommunitySubmissionReview,
)
from app.services.upload_service import save_uploaded_file

router = APIRouter(prefix="/api/contributions", tags=["Community Contributions"])
_email_adapter = TypeAdapter(EmailStr)


@router.get("/categories", response_model=List[str])
def list_submission_categories():
    """Return allowed community submission categories."""
    return ALLOWED_SUBMISSION_CATEGORIES


@router.post("", response_model=CommunitySubmissionPublicReceipt, status_code=status.HTTP_201_CREATED)
async def submit_community_contribution(
    contributor_name: str = Form(..., min_length=2, max_length=150),
    email: str = Form(...),
    submission_category: str = Form(...),
    title: str = Form(..., min_length=3, max_length=220),
    description: str = Form(..., min_length=15),
    location: str = Form(..., min_length=2, max_length=255),
    attachment: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """
    Accept a community heritage contribution.
    All submissions enter 'pending' status and are never published automatically.
    """
    try:
        validated_email = str(_email_adapter.validate_python(email.strip()))
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Please enter a valid email address.") from exc

    if submission_category not in ALLOWED_SUBMISSION_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid submission category. Choose one of: {', '.join(ALLOWED_SUBMISSION_CATEGORIES)}",
        )

    attachment_url = None
    attachment_name = None
    if attachment is not None and attachment.filename:
        saved = await save_uploaded_file(attachment, "submissions", allow_documents=True)
        attachment_url = saved["url"]
        attachment_name = saved["original_name"]

    submission = CommunitySubmission(
        contributor_name=contributor_name.strip(),
        email=validated_email.lower(),
        submission_category=submission_category,
        title=title.strip(),
        description=description.strip(),
        location=location.strip(),
        attachment_url=attachment_url,
        attachment_name=attachment_name,
        status="pending",
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    return CommunitySubmissionPublicReceipt(
        id=submission.id,
        title=submission.title,
        submission_category=submission.submission_category,
        status=submission.status,
        created_at=submission.created_at,
        message="Thank you! Your contribution has been recorded in our pending-review queue for editorial verification.",
    )


@router.get("", response_model=List[CommunitySubmissionOut])
def list_community_submissions(
    status_filter: Optional[str] = Query(None, alias="status", pattern="^(pending|approved|rejected)$"),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """List community submissions for editorial review (Admin only)."""
    query = db.query(CommunitySubmission)
    if status_filter:
        query = query.filter(CommunitySubmission.status == status_filter)
    return query.order_by(CommunitySubmission.created_at.desc()).all()


@router.patch("/{submission_id}/review", response_model=CommunitySubmissionOut)
def review_community_submission(
    submission_id: int,
    payload: CommunitySubmissionReview,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Approve or reject a community submission with editorial notes (Admin only)."""
    submission = db.query(CommunitySubmission).filter(CommunitySubmission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Community submission not found.")

    submission.status = payload.status
    submission.admin_notes = payload.admin_notes.strip() if payload.admin_notes else None
    submission.reviewed_by = admin_user.id
    submission.reviewed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(submission)
    return submission


@router.delete("/{submission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_community_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Delete a community submission record (Admin only)."""
    submission = db.query(CommunitySubmission).filter(CommunitySubmission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Community submission not found.")

    db.delete(submission)
    db.commit()
