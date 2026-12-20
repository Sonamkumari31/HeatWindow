import json

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

from app.storage_config import StorageSettings


class StorageUnavailableError(RuntimeError):
    """Raised when report storage is unavailable."""


def upload_assessment_report(
    report: dict,
    report_id: str,
    settings: StorageSettings,
) -> dict:
    if not settings.heatwindow_s3_enabled:
        raise StorageUnavailableError(
            "Assessment report storage is disabled"
        )

    object_key = f"assessments/{report_id}.json"

    body = json.dumps(
        report,
        ensure_ascii=False,
        allow_nan=False,
        indent=2,
    ).encode("utf-8")

    try:
        client = boto3.client(
            "s3",
            endpoint_url=settings.heatwindow_s3_endpoint_url,
            region_name=settings.heatwindow_s3_region,
            aws_access_key_id=(
                settings.aws_access_key_id.get_secret_value()
            ),
            aws_secret_access_key=(
                settings.aws_secret_access_key.get_secret_value()
            ),
            config=Config(
                s3={"addressing_style": "path"},
                connect_timeout=3,
                read_timeout=5,
                retries={"total_max_attempts": 1},
            ),
        )

        try:
            client.put_object(
                Bucket=settings.heatwindow_s3_bucket,
                Key=object_key,
                Body=body,
                ContentType="application/json",
            )
        finally:
            client.close()

    except (BotoCoreError, ClientError) as exc:
        raise StorageUnavailableError(
            "Assessment report storage is unavailable"
        ) from exc

    return {
        "bucket": settings.heatwindow_s3_bucket,
        "object_key": object_key,
        "content_type": "application/json",
    }
