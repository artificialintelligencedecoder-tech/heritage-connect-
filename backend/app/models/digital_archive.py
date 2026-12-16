from datetime import datetime, timezone
from sqlalchemy import Boolean, CheckConstraint, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class DigitalArchive(Base):
    __tablename__ = "DigitalArchives"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(220), nullable=False, index=True)
    description = Column(Text, nullable=False)
    approximate_period = Column(String(120), nullable=True)
    contributor_name = Column(String(150), nullable=False)
    attribution_copyright = Column(String(300), nullable=False)
    location = Column(String(200), nullable=False)
    source_reference = Column(String(300), nullable=False)
    media_url = Column(String(500), nullable=False)
    media_type = Column(String(30), nullable=False, default="image")
    file_size_bytes = Column(Integer, nullable=True)
    is_demo_data = Column(Boolean, nullable=False, default=True)

    category_id = Column(Integer, ForeignKey("CulturalCategories.id", ondelete="RESTRICT"), nullable=False, index=True)
    heritage_site_id = Column(Integer, ForeignKey("HeritageSites.id", ondelete="SET NULL"), nullable=True)
    uploaded_by = Column(Integer, ForeignKey("Users.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    __table_args__ = (
        CheckConstraint(
            "media_type IN ('image', 'document', 'audio', 'artwork')",
            name="ck_digital_archives_media_type",
        ),
    )

    category = relationship("CulturalCategory", back_populates="digital_archives")
    heritage_site = relationship("HeritageSite", back_populates="archives")
    uploader = relationship("User", back_populates="digital_archives")
