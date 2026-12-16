from collections import OrderedDict
from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.authentication.security import require_admin
from app.database.db import get_db
from app.models.category import CulturalCategory
from app.models.community_submission import CommunitySubmission
from app.models.cultural_event import CulturalEvent
from app.models.digital_archive import DigitalArchive
from app.models.heritage_site import HeritageSite
from app.models.user import User
from app.schemas.dashboard import AdminDashboardStatsOut, ChartPoint, HomeBundleOut, PublicStatsOut

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard & Statistics"])


@router.get("/public-stats", response_model=PublicStatsOut)
def get_public_stats(db: Session = Depends(get_db)):
    """Return live summary counts displayed on the public Home Page."""
    return PublicStatsOut(
        total_heritage_sites=db.query(HeritageSite).count(),
        total_cultural_events=db.query(CulturalEvent).count(),
        total_digital_archives=db.query(DigitalArchive).count(),
        total_community_contributions=db.query(CommunitySubmission).count(),
        total_categories=db.query(CulturalCategory).count(),
    )


@router.get("/home-bundle", response_model=HomeBundleOut)
def get_home_bundle(db: Session = Depends(get_db)):
    """Return all Home Page data in a single compressed round-trip."""
    today = date.today()
    stats = PublicStatsOut(
        total_heritage_sites=db.query(HeritageSite).count(),
        total_cultural_events=db.query(CulturalEvent).count(),
        total_digital_archives=db.query(DigitalArchive).count(),
        total_community_contributions=db.query(CommunitySubmission).count(),
        total_categories=db.query(CulturalCategory).count(),
    )
    featured_sites = (
        db.query(HeritageSite)
        .options(joinedload(HeritageSite.category))
        .filter(HeritageSite.is_featured.is_(True))
        .order_by(HeritageSite.name.asc())
        .limit(3)
        .all()
    )
    upcoming_events = (
        db.query(CulturalEvent)
        .options(joinedload(CulturalEvent.category))
        .filter(CulturalEvent.event_date >= today)
        .order_by(CulturalEvent.event_date.asc())
        .limit(3)
        .all()
    )
    knowledge_categories = (
        db.query(CulturalCategory)
        .filter(CulturalCategory.category_type == "knowledge")
        .order_by(CulturalCategory.display_order.asc(), CulturalCategory.name.asc())
        .limit(8)
        .all()
    )
    return HomeBundleOut(
        stats=stats,
        featured_sites=featured_sites,
        upcoming_events=upcoming_events,
        knowledge_categories=knowledge_categories,
    )


@router.get("/admin-stats", response_model=AdminDashboardStatsOut)
def get_admin_stats(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    """Compute live administrative KPIs and Recharts chart series from SQLite records."""
    total_sites = db.query(HeritageSite).count()
    total_events = db.query(CulturalEvent).count()
    total_archives = db.query(DigitalArchive).count()
    total_categories = db.query(CulturalCategory).count()

    pending_subs = db.query(CommunitySubmission).filter(CommunitySubmission.status == "pending").count()
    approved_subs = db.query(CommunitySubmission).filter(CommunitySubmission.status == "approved").count()
    rejected_subs = db.query(CommunitySubmission).filter(CommunitySubmission.status == "rejected").count()

    # 1. Heritage sites by category
    site_cat_rows = (
        db.query(CulturalCategory.name, func.count(HeritageSite.id))
        .join(HeritageSite, HeritageSite.category_id == CulturalCategory.id)
        .group_by(CulturalCategory.id, CulturalCategory.name)
        .order_by(func.count(HeritageSite.id).desc())
        .all()
    )
    sites_by_category = [ChartPoint(label=name, count=count) for name, count in site_cat_rows]

    # 2. Cultural events by month (across all calendar months)
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    month_counts = OrderedDict((m, 0) for m in month_names)
    for (event_date,) in db.query(CulturalEvent.event_date).all():
        if event_date:
            month_counts[month_names[event_date.month - 1]] += 1
    events_by_month = [ChartPoint(label=m, count=c) for m, c in month_counts.items()]

    # 3. Community contribution statistics (by status & category)
    submissions_by_status = [
        ChartPoint(label="Pending", count=pending_subs),
        ChartPoint(label="Approved", count=approved_subs),
        ChartPoint(label="Rejected", count=rejected_subs),
    ]
    sub_cat_rows = (
        db.query(CommunitySubmission.submission_category, func.count(CommunitySubmission.id))
        .group_by(CommunitySubmission.submission_category)
        .order_by(func.count(CommunitySubmission.id).desc())
        .all()
    )
    submissions_by_category = [ChartPoint(label=cat, count=cnt) for cat, cnt in sub_cat_rows]

    # 4. Archive collection distribution
    archive_cat_rows = (
        db.query(CulturalCategory.name, func.count(DigitalArchive.id))
        .join(DigitalArchive, DigitalArchive.category_id == CulturalCategory.id)
        .group_by(CulturalCategory.id, CulturalCategory.name)
        .order_by(func.count(DigitalArchive.id).desc())
        .all()
    )
    archives_by_category = [ChartPoint(label=name, count=count) for name, count in archive_cat_rows]

    return AdminDashboardStatsOut(
        total_heritage_sites=total_sites,
        total_cultural_events=total_events,
        total_digital_archives=total_archives,
        pending_community_submissions=pending_subs,
        approved_community_submissions=approved_subs,
        rejected_community_submissions=rejected_subs,
        total_categories=total_categories,
        sites_by_category=sites_by_category,
        events_by_month=events_by_month,
        submissions_by_status=submissions_by_status,
        submissions_by_category=submissions_by_category,
        archives_by_category=archives_by_category,
    )
