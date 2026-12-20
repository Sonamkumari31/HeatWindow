from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "Welcome to HeatWindow API"


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "healthy"
    assert data["service"] == "HeatWindow Backend"
    assert data["version"] == "0.1.0"


def test_invalid_endpoint():
    response = client.get("/api/nonexistent")
    assert response.status_code == 404


def test_openapi():
    response = client.get("/openapi.json")
    assert response.status_code == 200
    assert "/api/health" in response.json()["paths"]
