from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.category import CategoryOut


class DigitalArchiveBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=220)
    description: str = Field(..., min_length=10)
    approximate_period: Optional[str] = Field(None, max_length=120)
    contributor_name: str = Field(..., min_length=2, max_length=150)
    attribution_copyright: str = Field(..., min_length=3, max_length=300)
    location: str = Field(..., min_length=2, max_length=200)
    source_reference: str = Field(..., min_length=3, max_length=300)
    media_url: str = Field(..., min_length=1, max_length=500)
    media_type: str = Field("image", pattern="^(image|document|audio|artwork)$")
    file_size_bytes: Optional[int] = Field(None, ge=0)
    is_demo_data: bool = True
    category_id: int = Field(..., gt=0)
    heritage_site_id: Optional[int] = Field(None, gt=0)


class DigitalArchiveCreate(DigitalArchiveBase):
    pass


class DigitalArchiveUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=220)
    description: Optional[str] = Field(None, min_length=10)
    approximate_period: Optional[str] = Field(None, max_length=120)
    contributor_name: Optional[str] = Field(None, min_length=2, max_length=150)
    attribution_copyright: Optional[str] = Field(None, min_length=3, max_length=300)
    location: Optional[str] = Field(None, min_length=2, max_length=200)
    source_reference: Optional[str] = Field(None, min_length=3, max_length=300)
    media_url: Optional[str] = Field(None, min_length=1, max_length=500)
    media_type: Optional[str] = Field(None, pattern="^(image|document|audio|artwork)$")
    file_size_bytes: Optional[int] = Field(None, ge=0)
    is_demo_data: Optional[bool] = None
    category_id: Optional[int] = Field(None, gt=0)
    heritage_site_id: Optional[int] = Field(None, gt=0)


class DigitalArchiveOut(DigitalArchiveBase):
    id: int
    category: Optional[CategoryOut] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
