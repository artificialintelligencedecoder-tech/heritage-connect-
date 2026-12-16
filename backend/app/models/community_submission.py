from datetime import datetime, timezone
from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class CommunitySubmission(Base):
    __tablename__ = "CommunitySubmissions"

    id = Column(Integer, primary_key=True, index=True)
    contributor_name = Column(String(150), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    submission_category = Column(String(100), nullable=False, index=True)
    title = Column(String(220), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(255), nullable=False)
    attachment_url = Column(String(500), nullable=True)
    attachment_name = Column(String(255), nullable=True)
    status = Column(String(30), nullable=False, default="pending", index=True)
    admin_notes = Column(Text, nullable=True)
    reviewed_by = Column(Integer, ForeignKey("Users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected')",
            name="ck_community_submissions_status",
        ),
    )

    reviewer = relationship("User", back_populates="reviewed_submissions")
