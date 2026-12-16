from datetime import date, datetime, timezone
from sqlalchemy import Boolean, Column, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class CulturalEvent(Base):
    __tablename__ = "CulturalEvents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    slug = Column(String(220), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=False)
    event_date = Column(Date, nullable=False, index=True)
    end_date = Column(Date, nullable=True)
    location = Column(String(255), nullable=False)
    district = Column(String(120), nullable=False, default="Bengaluru")
    cultural_significance = Column(Text, nullable=False)
    organizer_info = Column(String(255), nullable=True)
    image_url = Column(String(500), nullable=False)
    is_featured = Column(Boolean, nullable=False, default=False)
    is_demo_data = Column(Boolean, nullable=False, default=True)

    category_id = Column(Integer, ForeignKey("CulturalCategories.id", ondelete="RESTRICT"), nullable=False, index=True)
    created_by = Column(Integer, ForeignKey("Users.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    category = relationship("CulturalCategory", back_populates="cultural_events")
    creator = relationship("User", back_populates="cultural_events")
