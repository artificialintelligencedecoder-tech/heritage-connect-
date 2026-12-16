from typing import List
from pydantic import BaseModel
from app.schemas.category import CategoryOut
from app.schemas.cultural_event import CulturalEventOut
from app.schemas.heritage_site import HeritageSiteOut


class ChartPoint(BaseModel):
    label: str
    count: int


class PublicStatsOut(BaseModel):
    total_heritage_sites: int
    total_cultural_events: int
    total_digital_archives: int
    total_community_contributions: int
    total_categories: int


class HomeBundleOut(BaseModel):
    stats: PublicStatsOut
    featured_sites: List[HeritageSiteOut]
    upcoming_events: List[CulturalEventOut]
    knowledge_categories: List[CategoryOut]


class AdminDashboardStatsOut(BaseModel):
    total_heritage_sites: int
    total_cultural_events: int
    total_digital_archives: int
    pending_community_submissions: int
    approved_community_submissions: int
    rejected_community_submissions: int
    total_categories: int
    sites_by_category: List[ChartPoint]
    events_by_month: List[ChartPoint]
    submissions_by_status: List[ChartPoint]
    submissions_by_category: List[ChartPoint]
    archives_by_category: List[ChartPoint]
