import io
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def _make_png_bytes() -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (120, 90), color=(196, 83, 51))
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_and_public_stats(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    stats = client.get("/api/dashboard/public-stats")
    assert stats.status_code == 200
    data = stats.json()
    assert data["total_heritage_sites"] >= 8
    assert data["total_cultural_events"] >= 8
    assert data["total_digital_archives"] >= 8
    assert data["total_categories"] >= 18


def test_heritage_search_filters_and_detail(client):
    res = client.get("/api/heritage", params={"search": "Mysore"})
    assert res.status_code == 200
    items = res.json()
    assert any("Mysore Palace" in item["name"] for item in items)

    detail = client.get("/api/heritage/mysore-palace")
    assert detail.status_code == 200
    payload = detail.json()
    assert payload["district"] == "Mysuru"
    assert len(payload["related_sites"]) >= 1


def test_events_upcoming_and_past(client):
    upcoming = client.get("/api/events", params={"timeline": "upcoming"})
    assert upcoming.status_code == 200
    assert len(upcoming.json()) >= 1

    past = client.get("/api/events", params={"timeline": "past"})
    assert past.status_code == 200
    assert len(past.json()) >= 1


def test_community_submission_stays_pending_and_admin_can_review(client):
    # Public submission
    png_bytes = _make_png_bytes()
    res = client.post(
        "/api/contributions",
        data={
            "contributor_name": "Meera Nair",
            "email": "meera.nair@example.org",
            "submission_category": "Undocumented Heritage Site",
            "title": "Ancient Hero Stone (Veeragallu) in Mandya",
            "description": "Carved medieval hero stone discovered near village tank embankment with Kannada inscription.",
            "location": "Srirangapatna, Mandya District",
        },
        files={"attachment": ("veeragallu.png", png_bytes, "image/png")},
    )
    assert res.status_code == 201
    receipt = res.json()
    assert receipt["status"] == "pending"

    # Unauthenticated admin route blocked
    unauth = client.get("/api/contributions")
    assert unauth.status_code == 401

    # Login as seeded admin
    login = client.post(
        "/api/auth/login",
        json={"email": "admin@heritageconnect.org", "password": "Admin@123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Review submission
    review = client.patch(
        f"/api/contributions/{receipt['id']}/review",
        json={"status": "approved", "admin_notes": "Verified in automated test."},
        headers=headers,
    )
    assert review.status_code == 200
    assert review.json()["status"] == "approved"

    # Cleanup test submission
    delete_res = client.delete(f"/api/contributions/{receipt['id']}", headers=headers)
    assert delete_res.status_code == 204


def test_admin_rbac_blocks_contributor_and_allows_admin_crud(client):
    login_contrib = client.post(
        "/api/auth/login",
        json={"email": "curator@heritageconnect.org", "password": "Curator@123"},
    )
    assert login_contrib.status_code == 200
    contrib_headers = {"Authorization": f"Bearer {login_contrib.json()['access_token']}"}

    # Contributor cannot access admin stats
    forbidden = client.get("/api/dashboard/admin-stats", headers=contrib_headers)
    assert forbidden.status_code == 403

    # Admin can access admin stats and create/delete a heritage site
    login_admin = client.post(
        "/api/auth/login",
        json={"email": "admin@heritageconnect.org", "password": "Admin@123"},
    )
    admin_headers = {"Authorization": f"Bearer {login_admin.json()['access_token']}"}

    stats = client.get("/api/dashboard/admin-stats", headers=admin_headers)
    assert stats.status_code == 200
    assert len(stats.json()["events_by_month"]) == 12

    cats = client.get("/api/categories", params={"category_type": "heritage"}).json()
    site_payload = {
        "name": "Test Heritage Pavilion",
        "short_summary": "Temporary verification pavilion for automated backend testing.",
        "historical_description": "Detailed historical summary created during API test suite verification.",
        "location": "Bengaluru",
        "district": "Bengaluru Urban",
        "state": "Karnataka",
        "historical_period": "20th Century CE",
        "architectural_significance": "Neo-classical stone colonnade architecture.",
        "cultural_importance": "Community gathering pavilion.",
        "opening_hours": "9:00 AM – 5:00 PM",
        "latitude": 12.9716,
        "longitude": 77.5946,
        "references_sources": "Automated test verification source",
        "image_url": "/images/bangalore-palace.jpg",
        "is_featured": False,
        "is_demo_data": True,
        "category_id": cats[0]["id"],
    }
    created = client.post("/api/heritage", json=site_payload, headers=admin_headers)
    assert created.status_code == 201
    site_id = created.json()["id"]

    deleted = client.delete(f"/api/heritage/{site_id}", headers=admin_headers)
    assert deleted.status_code == 204
