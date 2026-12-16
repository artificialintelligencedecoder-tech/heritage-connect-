from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


ALLOWED_SUBMISSION_CATEGORIES = [
    "Undocumented Heritage Site",
    "Historical Photograph",
    "Local Cultural Story",
    "Traditional Practice",
    "Upcoming Cultural Event",
]


class CommunitySubmissionCreate(BaseModel):
    contributor_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    submission_category: str = Field(..., min_length=3, max_length=100)
    title: str = Field(..., min_length=3, max_length=220)
    description: str = Field(..., min_length=15)
    location: str = Field(..., min_length=2, max_length=255)


class CommunitySubmissionReview(BaseModel):
    status: str = Field(..., pattern="^(pending|approved|rejected)$")
    admin_notes: Optional[str] = Field(None, max_length=1000)


class CommunitySubmissionOut(BaseModel):
    id: int
    contributor_name: str
    email: str
    submission_category: str
    title: str
    description: str
    location: str
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None
    status: str
    admin_notes: Optional[str] = None
    reviewed_by: Optional[int] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CommunitySubmissionPublicReceipt(BaseModel):
    id: int
    title: str
    submission_category: str
    status: str
    created_at: datetime
    message: str
