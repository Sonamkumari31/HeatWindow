import json
import logging
from uuid import UUID

from fastapi.testclient import TestClient

from app.main import app
from app.utils.logging import JSONFormatter, configure_logging


client = TestClient(app)


def test_health_request_id():
    response = client.get("/api/health")

    assert response.status_code == 200
    UUID(response.headers["x-request-id"])


def test_request_ids_are_unique():
    first = client.get("/api/health")
    second = client.get("/api/health")

    assert (
        first.headers["x-request-id"]
        != second.headers["x-request-id"]
    )


def test_error_response_request_id():
    response = client.get("/api/nonexistent")

    assert response.status_code == 404
    UUID(response.headers["x-request-id"])


def test_client_request_id_is_not_trusted():
    response = client.get(
        "/api/health",
        headers={"x-request-id": "untrusted-id"},
    )

    request_id = response.headers["x-request-id"]

    assert request_id != "untrusted-id"
    UUID(request_id)


def test_validation_error_request_id():
    response = client.post(
        "/api/thermal/predict",
        json={},
    )

    assert response.status_code == 422
    UUID(response.headers["x-request-id"])


def test_json_log_formatter():
    record = logging.LogRecord(
        name="heatwindow.requests",
        level=logging.INFO,
        pathname=__file__,
        lineno=1,
        msg="request_completed",
        args=(),
        exc_info=None,
    )

    record.request_id = "test-request"
    record.method = "GET"
    record.path = "/api/health"
    record.status_code = 200
    record.duration_ms = 1.25

    result = json.loads(JSONFormatter().format(record))

    assert result["service"] == "heatwindow-backend"
    assert result["level"] == "INFO"
    assert result["message"] == "request_completed"
    assert result["request_id"] == "test-request"
    assert result["method"] == "GET"
    assert result["path"] == "/api/health"
    assert result["status_code"] == 200
    assert result["duration_ms"] == 1.25
    assert "timestamp" in result


def test_formatter_excludes_sensitive_fields():
    record = logging.LogRecord(
        name="heatwindow.requests",
        level=logging.INFO,
        pathname=__file__,
        lineno=1,
        msg="request_completed",
        args=(),
        exc_info=None,
    )

    record.authorization = "sensitive-token"
    record.request_body = "sensitive-body"
    record.password = "sensitive-password"

    result = JSONFormatter().format(record)

    assert "sensitive-token" not in result
    assert "sensitive-body" not in result
    assert "sensitive-password" not in result


def test_logging_configuration_is_idempotent():
    logger = configure_logging()
    count = len(logger.handlers)

    configure_logging()
    configure_logging()

    assert len(logger.handlers) == count


def test_logging_level_configuration():
    logger = logging.getLogger("heatwindow")
    original_level = logger.level

    try:
        configured = configure_logging("WARNING")
        assert configured.level == logging.WARNING
    finally:
        logger.setLevel(original_level)


def test_request_completion_log():
    logger = logging.getLogger("heatwindow")
    records = []

    class CaptureHandler(logging.Handler):
        def emit(self, record):
            records.append(record)

    handler = CaptureHandler()
    original_level = logger.level

    logger.addHandler(handler)
    logger.setLevel(logging.INFO)

    try:
        response = client.get(
            "/api/health?token=private-value"
        )
    finally:
        logger.removeHandler(handler)
        logger.setLevel(original_level)

    completed = [
        record for record in records
        if record.getMessage() == "request_completed"
    ]

    assert len(completed) == 1

    record = completed[0]

    assert record.status_code == 200
    assert record.method == "GET"
    assert record.path == "/api/health"
    assert record.duration_ms >= 0
    assert record.request_id == response.headers["x-request-id"]
    assert "private-value" not in JSONFormatter().format(record)
