import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import incident_service


@pytest.fixture(autouse=True)
def isolate_incident_store(tmp_path, monkeypatch):
    test_store = tmp_path / "incidents.json"
    monkeypatch.setattr(incident_service, "STORE_PATH", test_store)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_list_incidents_initially_empty(client):
    response = client.get("/api/incidents")

    assert response.status_code == 200
    assert response.json() == []


def test_create_incident(client):
    response = client.post(
        "/api/incidents",
        json={
            "title": "Test temperature alert",
            "building_id": "B001",
            "severity": "Critical",
            "category": "Temperature Alert",
            "description": "Test incident description",
            "reported_by": "Test Team",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Test temperature alert"
    assert data["building_id"] == "B001"
    assert data["building"] == "Central Hospital"
    assert data["severity"] == "Critical"
    assert data["status"] == "Open"


def test_update_incident_status(client):
    created = client.post(
        "/api/incidents",
        json={
            "title": "Test status update",
            "building_id": "B002",
            "severity": "High",
            "category": "Operational",
        },
    )

    incident_id = created.json()["id"]

    response = client.patch(
        f"/api/incidents/{incident_id}",
        json={"status": "Investigating"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Investigating"


def test_create_incident_invalid_building(client):
    response = client.post(
        "/api/incidents",
        json={
            "title": "Invalid building test",
            "building_id": "B999",
            "severity": "High",
            "category": "Operational",
        },
    )

    assert response.status_code == 404


def test_update_nonexistent_incident(client):
    response = client.patch(
        "/api/incidents/INC-2026-999",
        json={"status": "Resolved"},
    )

    assert response.status_code == 404


def test_invalid_incident_status(client):
    response = client.patch(
        "/api/incidents/INC-2026-999",
        json={"status": "Unknown"},
    )

    assert response.status_code == 422