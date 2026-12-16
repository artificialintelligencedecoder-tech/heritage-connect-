from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from app.schemas.category import CategoryOut


class HeritageSiteBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    short_summary: str = Field(..., min_length=10, max_length=400)
    historical_description: str = Field(..., min_length=20)
    location: str = Field(..., min_length=2, max_length=255)
    district: str = Field(..., min_length=2, max_length=120)
    state: str = Field("Karnataka", min_length=2, max_length=120)
    historical_period: str = Field(..., min_length=2, max_length=150)
    architectural_significance: str = Field(..., min_length=10)
    cultural_importance: str = Field(..., min_length=10)
    opening_hours: Optional[str] = Field(None, max_length=255)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    references_sources: str = Field(..., min_length=5)
    image_url: str = Field(..., min_length=1, max_length=500)
    gallery_images: Optional[List[str]] = None
    is_featured: bool = False
    is_demo_data: bool = True
    category_id: int = Field(..., gt=0)


class HeritageSiteCreate(HeritageSiteBase):
    slug: Optional[str] = Field(None, max_length=220)


class HeritageSiteUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    short_summary: Optional[str] = Field(None, min_length=10, max_length=400)
    historical_description: Optional[str] = Field(None, min_length=20)
    location: Optional[str] = Field(None, min_length=2, max_length=255)
    district: Optional[str] = Field(None, min_length=2, max_length=120)
    state: Optional[str] = Field(None, min_length=2, max_length=120)
    historical_period: Optional[str] = Field(None, min_length=2, max_length=150)
    architectural_significance: Optional[str] = Field(None, min_length=10)
    cultural_importance: Optional[str] = Field(None, min_length=10)
    opening_hours: Optional[str] = Field(None, max_length=255)
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0)
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0)
    references_sources: Optional[str] = Field(None, min_length=5)
    image_url: Optional[str] = Field(None, min_length=1, max_length=500)
    gallery_images: Optional[List[str]] = None
    is_featured: Optional[bool] = None
    is_demo_data: Optional[bool] = None
    category_id: Optional[int] = Field(None, gt=0)


class HeritageSiteOut(HeritageSiteBase):
    id: int
    slug: str
    category: Optional[CategoryOut] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class HeritageSiteDetailOut(HeritageSiteOut):
    related_sites: List[HeritageSiteOut] = []
