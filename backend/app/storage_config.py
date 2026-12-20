from urllib.parse import urlsplit

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class StorageSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )

    heatwindow_s3_enabled: bool = False
    heatwindow_s3_endpoint_url: str | None = None
    heatwindow_s3_bucket: str | None = None
    heatwindow_s3_region: str = "us-east-1"

    aws_access_key_id: SecretStr | None = None
    aws_secret_access_key: SecretStr | None = None

    @model_validator(mode="after")
    def validate_storage(self):
        if not self.heatwindow_s3_enabled:
            return self

        if not self.heatwindow_s3_endpoint_url:
            raise ValueError("S3 endpoint URL is required")

        endpoint = urlsplit(
            self.heatwindow_s3_endpoint_url
        )

        if (
            endpoint.scheme not in ("http", "https")
            or endpoint.hostname not in {
                "localhost",
                "127.0.0.1",
                "host.docker.internal",
                "localstack",
            }
            or endpoint.username is not None
            or endpoint.password is not None
            or endpoint.path not in ("", "/")
            or endpoint.query
            or endpoint.fragment
        ):
            raise ValueError(
                "Only supported local S3 endpoints are allowed"
            )

        if not self.heatwindow_s3_bucket:
            raise ValueError("S3 bucket is required")

        if (
            not self.aws_access_key_id
            or not self.aws_access_key_id.get_secret_value()
            or not self.aws_secret_access_key
            or not self.aws_secret_access_key.get_secret_value()
        ):
            raise ValueError("S3 credentials are required")

        return self


def get_storage_settings() -> StorageSettings:
    return StorageSettings()
