from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.category import CategoryOut


class CulturalEventBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=15)
    event_date: date
    end_date: Optional[date] = None
    location: str = Field(..., min_length=2, max_length=255)
    district: str = Field("Bengaluru", min_length=2, max_length=120)
    cultural_significance: str = Field(..., min_length=10)
    organizer_info: Optional[str] = Field(None, max_length=255)
    image_url: str = Field(..., min_length=1, max_length=500)
    is_featured: bool = False
    is_demo_data: bool = True
    category_id: int = Field(..., gt=0)


class CulturalEventCreate(CulturalEventBase):
    slug: Optional[str] = Field(None, max_length=220)


class CulturalEventUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = Field(None, min_length=15)
    event_date: Optional[date] = None
    end_date: Optional[date] = None
    location: Optional[str] = Field(None, min_length=2, max_length=255)
    district: Optional[str] = Field(None, min_length=2, max_length=120)
    cultural_significance: Optional[str] = Field(None, min_length=10)
    organizer_info: Optional[str] = Field(None, max_length=255)
    image_url: Optional[str] = Field(None, min_length=1, max_length=500)
    is_featured: Optional[bool] = None
    is_demo_data: Optional[bool] = None
    category_id: Optional[int] = Field(None, gt=0)


class CulturalEventOut(CulturalEventBase):
    id: int
    slug: str
    category: Optional[CategoryOut] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
