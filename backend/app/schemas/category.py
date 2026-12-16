from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    category_type: str = Field(..., pattern="^(heritage|event|archive|knowledge)$")
    description: str = Field(..., min_length=10)
    cultural_significance: Optional[str] = None
    region_focus: Optional[str] = Field(None, max_length=160)
    key_examples: Optional[List[str]] = None
    image_url: Optional[str] = Field(None, max_length=500)
    icon_name: Optional[str] = Field("Landmark", max_length=60)
    display_order: int = Field(0, ge=0, le=9999)


class CategoryCreate(CategoryBase):
    slug: Optional[str] = Field(None, max_length=140)

    @field_validator("slug", mode="before")
    @classmethod
    def clean_slug(cls, v):
        if v is None:
            return None
        v = v.strip().lower()
        return v or None


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    category_type: Optional[str] = Field(None, pattern="^(heritage|event|archive|knowledge)$")
    description: Optional[str] = Field(None, min_length=10)
    cultural_significance: Optional[str] = None
    region_focus: Optional[str] = Field(None, max_length=160)
    key_examples: Optional[List[str]] = None
    image_url: Optional[str] = Field(None, max_length=500)
    icon_name: Optional[str] = Field(None, max_length=60)
    display_order: Optional[int] = Field(None, ge=0, le=9999)


class CategoryOut(CategoryBase):
    id: int
    slug: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
