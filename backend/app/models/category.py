from datetime import datetime, timezone
from sqlalchemy import CheckConstraint, Column, DateTime, Integer, JSON, String, Text
from sqlalchemy.orm import relationship
from app.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class CulturalCategory(Base):
    __tablename__ = "CulturalCategories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    slug = Column(String(140), unique=True, nullable=False, index=True)
    category_type = Column(String(30), nullable=False, index=True)
    description = Column(Text, nullable=False)
    cultural_significance = Column(Text, nullable=True)
    region_focus = Column(String(160), nullable=True)
    key_examples = Column(JSON, nullable=True)
    image_url = Column(String(500), nullable=True)
    icon_name = Column(String(60), nullable=True, default="Landmark")
    display_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    __table_args__ = (
        CheckConstraint(
            "category_type IN ('heritage', 'event', 'archive', 'knowledge')",
            name="ck_cultural_categories_type",
        ),
    )

    heritage_sites = relationship("HeritageSite", back_populates="category")
    cultural_events = relationship("CulturalEvent", back_populates="category")
    digital_archives = relationship("DigitalArchive", back_populates="category")
