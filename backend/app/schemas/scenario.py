from app.utils.limits import validate_scenario_limits
from datetime import timezone

from pydantic import (
    BaseModel,
    Field,
    AwareDatetime,
    field_validator,
    model_validator,
)

from app.schemas.building import Building
from app.schemas.resource import Resource
from app.schemas.weather import WeatherPoint


class Scenario(BaseModel):
    scenario_id: str = Field(min_length=1)
    version: int = Field(default=1, ge=1)
    timestamp: AwareDatetime

    buildings: list[Building] = Field(min_length=1)
    resources: list[Resource]
    weather: list[WeatherPoint] = Field(min_length=1)

    @field_validator("timestamp")
    @classmethod
    def normalize_timestamp(cls, value):
        return value.astimezone(timezone.utc)

    @model_validator(mode="after")
    def validate_scenario(self):
        building_ids = [
            building.building_id
            for building in self.buildings
        ]

        resource_ids = [
            resource.resource_id
            for resource in self.resources
        ]

        if len(building_ids) != len(set(building_ids)):
            raise ValueError("Duplicate building IDs")

        if len(resource_ids) != len(set(resource_ids)):
            raise ValueError("Duplicate resource IDs")

        timestamps = [
            point.timestamp
            for point in self.weather
        ]

        if any(
            current >= following
            for current, following in zip(
                timestamps, timestamps[1:]
            )
        ):
            raise ValueError(
                "Weather timestamps must be strictly increasing"
            )

        return self


    @model_validator(mode="after")
    def enforce_computational_limits(self):
        validate_scenario_limits(self)
        return self
