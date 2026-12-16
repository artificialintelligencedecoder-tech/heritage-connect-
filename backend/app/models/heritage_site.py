from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class HeritageSite(Base):
    __tablename__ = "HeritageSites"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    slug = Column(String(220), unique=True, nullable=False, index=True)
    short_summary = Column(String(400), nullable=False)
    historical_description = Column(Text, nullable=False)
    location = Column(String(255), nullable=False)
    district = Column(String(120), nullable=False, index=True)
    state = Column(String(120), nullable=False, default="Karnataka")
    historical_period = Column(String(150), nullable=False, index=True)
    architectural_significance = Column(Text, nullable=False)
    cultural_importance = Column(Text, nullable=False)
    opening_hours = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    references_sources = Column(Text, nullable=False)
    image_url = Column(String(500), nullable=False)
    gallery_images = Column(JSON, nullable=True)
    is_featured = Column(Boolean, nullable=False, default=False)
    is_demo_data = Column(Boolean, nullable=False, default=True)

    category_id = Column(Integer, ForeignKey("CulturalCategories.id", ondelete="RESTRICT"), nullable=False, index=True)
    created_by = Column(Integer, ForeignKey("Users.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    __table_args__ = (
        CheckConstraint("latitude >= -90 AND latitude <= 90", name="ck_heritage_lat"),
        CheckConstraint("longitude >= -180 AND longitude <= 180", name="ck_heritage_lng"),
    )

    category = relationship("CulturalCategory", back_populates="heritage_sites")
    creator = relationship("User", back_populates="heritage_sites")
    archives = relationship("DigitalArchive", back_populates="heritage_site")
