import json
from unittest.mock import Mock
from uuid import UUID

import pytest
from botocore.exceptions import ClientError, EndpointConnectionError
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)
REPORT_URL = "/api/reports/assessment"


@pytest.fixture(autouse=True)
def clean_storage_environment(monkeypatch):
    variables = [
        "HEATWINDOW_S3_ENABLED",
        "HEATWINDOW_S3_ENDPOINT_URL",
        "HEATWINDOW_S3_BUCKET",
        "HEATWINDOW_S3_REGION",
        "AWS_ACCESS_KEY_ID",
        "AWS_SECRET_ACCESS_KEY",
    ]

    for variable in variables:
        monkeypatch.delenv(variable, raising=False)

    monkeypatch.setenv(
        "HEATWINDOW_S3_ENABLED", "false"
    )


@pytest.fixture
def enabled_storage(monkeypatch):
    configuration = {
        "HEATWINDOW_S3_ENABLED": "true",
        "HEATWINDOW_S3_ENDPOINT_URL": "http://localhost:4566",
        "HEATWINDOW_S3_BUCKET": "heatwindow-reports",
        "HEATWINDOW_S3_REGION": "us-east-1",
        "AWS_ACCESS_KEY_ID": "test",
        "AWS_SECRET_ACCESS_KEY": "test",
    }

    for key, value in configuration.items():
        monkeypatch.setenv(key, value)


@pytest.fixture
def mock_s3(monkeypatch):
    s3 = Mock()
    factory = Mock(return_value=s3)

    monkeypatch.setattr(
        "app.services.s3_storage.boto3.client",
        factory,
    )

    return factory, s3


@pytest.fixture
def assessment_request():
    response = client.get("/api/scenario")
    assert response.status_code == 200

    return {
        "scenario": response.json(),
        "heating_allocations_kw": {"B001": 20},
    }


def test_storage_disabled(
    assessment_request, mock_s3
):
    factory, _ = mock_s3

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    assert "disabled" in response.json()["detail"]
    factory.assert_not_called()


def test_missing_endpoint(
    enabled_storage, assessment_request,
    mock_s3, monkeypatch
):
    factory, _ = mock_s3

    monkeypatch.setenv(
        "HEATWINDOW_S3_ENDPOINT_URL", ""
    )

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    factory.assert_not_called()


def test_missing_credentials(
    enabled_storage, assessment_request,
    mock_s3, monkeypatch
):
    factory, _ = mock_s3

    monkeypatch.setenv("AWS_ACCESS_KEY_ID", "")

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    factory.assert_not_called()


def test_cloud_endpoint_rejected(
    enabled_storage, assessment_request,
    mock_s3, monkeypatch
):
    factory, _ = mock_s3

    monkeypatch.setenv(
        "HEATWINDOW_S3_ENDPOINT_URL",
        "https://s3.amazonaws.com",
    )

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    factory.assert_not_called()


def test_successful_report_upload(
    enabled_storage, assessment_request, mock_s3
):
    factory, s3 = mock_s3

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 201, response.text

    result = response.json()

    assert result["status"] == "stored"
    assert result["bucket"] == "heatwindow-reports"
    assert result["content_type"] == "application/json"
    assert result["scenario_id"] == "SYNTHETIC-WINTER-001"

    UUID(result["report_id"])

    assert result["object_key"] == (
        f"assessments/{result['report_id']}.json"
    )

    factory.assert_called_once()

    client_kwargs = factory.call_args.kwargs

    assert client_kwargs["endpoint_url"] == (
        "http://localhost:4566"
    )
    assert client_kwargs["region_name"] == "us-east-1"
    assert client_kwargs["aws_access_key_id"] == "test"
    assert client_kwargs["aws_secret_access_key"] == "test"

    s3.put_object.assert_called_once()
    s3.close.assert_called_once()

    upload = s3.put_object.call_args.kwargs

    assert upload["Bucket"] == result["bucket"]
    assert upload["Key"] == result["object_key"]
    assert upload["ContentType"] == "application/json"
    assert "ACL" not in upload

    report = json.loads(upload["Body"])

    assert report["report_id"] == result["report_id"]
    assert report["report_version"] == 1
    assert report["generated_at"]
    assert report["heating_allocations_kw"] == {"B001": 20}

    assessment = report["assessment"]

    assert len(assessment["thermal_predictions"]) == 6
    assert len(assessment["heat_windows"]) == 6
    assert len(assessment["ranked_risks"]) == 6
    assert assessment["summary"]["total_buildings"] == 6
    assert assessment["summary"]["total_heating_power_kw"] == 20


def test_unique_report_keys(
    enabled_storage, assessment_request, mock_s3
):
    first = client.post(
        REPORT_URL, json=assessment_request
    )
    second = client.post(
        REPORT_URL, json=assessment_request
    )

    assert first.status_code == 201
    assert second.status_code == 201

    assert first.json()["object_key"] != (
        second.json()["object_key"]
    )


def test_invalid_request(
    enabled_storage, assessment_request, mock_s3
):
    factory, _ = mock_s3

    assessment_request["heating_allocations_kw"] = {
        "B001": -10
    }

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 422
    factory.assert_not_called()


def test_connection_failure(
    enabled_storage, assessment_request, mock_s3
):
    _, s3 = mock_s3

    s3.put_object.side_effect = EndpointConnectionError(
        endpoint_url="http://localhost:4566"
    )

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    assert response.json()["detail"] == (
        "Assessment report storage is unavailable"
    )

    s3.close.assert_called_once()


def test_bucket_failure(
    enabled_storage, assessment_request, mock_s3
):
    _, s3 = mock_s3

    s3.put_object.side_effect = ClientError(
        {
            "Error": {
                "Code": "NoSuchBucket",
                "Message": "Bucket does not exist",
            }
        },
        "PutObject",
    )

    response = client.post(
        REPORT_URL, json=assessment_request
    )

    assert response.status_code == 503
    assert "NoSuchBucket" not in response.text
    s3.close.assert_called_once()


def test_storage_failure_does_not_break_existing_apis(
    enabled_storage, assessment_request, mock_s3
):
    _, s3 = mock_s3

    s3.put_object.side_effect = EndpointConnectionError(
        endpoint_url="http://localhost:4566"
    )

    report = client.post(
        REPORT_URL, json=assessment_request
    )

    assert report.status_code == 503
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/scenario").status_code == 200
    assert client.get("/api/incidents").status_code == 200

    for path in [
        "/api/thermal/predict",
        "/api/heat-window/calculate",
        "/api/risk/calculate",
    ]:
        response = client.post(
            path, json=assessment_request
        )
        assert response.status_code == 200, response.text
