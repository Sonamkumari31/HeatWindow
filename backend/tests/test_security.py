from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app
from app.middleware.request_size import (
    RequestSizeLimitMiddleware,
)


client = TestClient(app)

ALLOWED_ORIGIN = "http" + "://localhost:5173"
BLOCKED_ORIGIN = "https" + "://untrusted.example"


def test_health_endpoint_accessible():
    response = client.get("/api/health")
    assert response.status_code == 200


def test_normal_thermal_request():
    scenario = client.get("/api/scenario").json()

    response = client.post(
        "/api/thermal/predict",
        json={
            "scenario": scenario,
            "heating_allocations_kw": {},
        },
    )

    assert response.status_code == 200


def test_oversized_request_rejected():
    limit = get_settings().max_request_size_bytes

    response = client.post(
        "/api/thermal/predict",
        content=b"x" * (limit + 1),
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 413


def test_allowed_cors_origin():
    response = client.get(
        "/api/health",
        headers={"Origin": ALLOWED_ORIGIN},
    )

    assert response.headers.get(
        "access-control-allow-origin"
    ) == ALLOWED_ORIGIN


def test_untrusted_cors_origin():
    response = client.get(
        "/api/health",
        headers={"Origin": BLOCKED_ORIGIN},
    )

    assert "access-control-allow-origin" not in response.headers


def test_cors_preflight():
    response = client.options(
        "/api/thermal/predict",
        headers={
            "Origin": ALLOWED_ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200


def test_oversized_response_has_cors_headers():
    limit = get_settings().max_request_size_bytes

    response = client.post(
        "/api/thermal/predict",
        content=b"x" * (limit + 1),
        headers={"Origin": ALLOWED_ORIGIN},
    )

    assert response.status_code == 413
    assert response.headers.get(
        "access-control-allow-origin"
    ) == ALLOWED_ORIGIN


def create_small_test_app():
    test_app = FastAPI()

    test_app.add_middleware(
        RequestSizeLimitMiddleware,
        max_bytes=16,
    )

    @test_app.post("/echo")
    async def echo(request: Request):
        body = await request.body()
        return {"size": len(body)}

    return TestClient(test_app)


def test_request_at_exact_limit():
    small_client = create_small_test_app()

    response = small_client.post(
        "/echo",
        content=b"x" * 16,
    )

    assert response.status_code == 200
    assert response.json()["size"] == 16


def test_request_above_exact_limit():
    small_client = create_small_test_app()

    response = small_client.post(
        "/echo",
        content=b"x" * 17,
    )

    assert response.status_code == 413


def test_streamed_oversized_request():
    small_client = create_small_test_app()

    def chunks():
        yield b"x" * 10
        yield b"x" * 10

    response = small_client.post(
        "/echo",
        content=chunks(),
    )

    assert response.status_code == 413
