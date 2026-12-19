import pytest
from pydantic import ValidationError

from app.config import Settings, get_settings


HTTP_ORIGIN = "http" + "://localhost:5173"
HTTPS_ORIGIN = "https" + "://example.com"


def test_default_configuration():
    settings = Settings(_env_file=None)

    assert settings.app_name == "HeatWindow API"
    assert settings.app_version == "0.1.0"
    assert settings.environment == "development"
    assert settings.debug is False


def test_default_request_size():
    settings = Settings(_env_file=None)
    assert settings.max_request_size_bytes == 2097152


def test_development_http_origin():
    settings = Settings(
        environment="development",
        cors_origins=[HTTP_ORIGIN],
    )
    assert settings.cors_origins == [HTTP_ORIGIN]


def test_valid_production_configuration():
    settings = Settings(
        environment="production",
        debug=False,
        cors_origins=[HTTPS_ORIGIN],
    )
    assert settings.environment == "production"


def test_production_debug_rejected():
    with pytest.raises(ValidationError):
        Settings(
            environment="production",
            debug=True,
            cors_origins=[HTTPS_ORIGIN],
        )


def test_production_http_rejected():
    with pytest.raises(ValidationError):
        Settings(
            environment="production",
            cors_origins=[HTTP_ORIGIN],
        )


@pytest.mark.parametrize(
    "origin",
    [
        "*",
        "invalid-origin",
        HTTPS_ORIGIN + "/dashboard",
        HTTPS_ORIGIN + "?query=1",
        HTTPS_ORIGIN + "#section",
        HTTPS_ORIGIN + ":99999",
    ],
)
def test_invalid_cors_origin(origin):
    with pytest.raises(ValidationError):
        Settings(cors_origins=[origin])


@pytest.mark.parametrize(
    "size",
    [0, -1, 10485761],
)
def test_invalid_request_size(size):
    with pytest.raises(ValidationError):
        Settings(max_request_size_bytes=size)


def test_environment_override(monkeypatch):
    monkeypatch.setenv(
        "HEATWINDOW_ENVIRONMENT", "testing"
    )
    settings = Settings(_env_file=None)
    assert settings.environment == "testing"


def test_settings_cache():
    get_settings.cache_clear()

    try:
        assert get_settings() is get_settings()
    finally:
        get_settings.cache_clear()
