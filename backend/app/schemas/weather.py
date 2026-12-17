from datetime import timezone

from pydantic import BaseModel, AwareDatetime, field_validator


class WeatherPoint(BaseModel):
    timestamp: AwareDatetime
    outdoor_temp_c: float

    @field_validator("timestamp")
    @classmethod
    def normalize_timestamp(cls, value):
        return value.astimezone(timezone.utc)
