from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.scenario import Scenario


class DisruptionType(str, Enum):
    RESOURCE_FAILURE = "resource_failure"
    CAPACITY_REDUCTION = "capacity_reduction"
    WEATHER_SHOCK = "weather_shock"


class Disruption(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    disruption_type: DisruptionType

    resource_id: str | None = None
    capacity_reduction_fraction: float | None = Field(
        default=None,
        gt=0,
        le=1,
    )

    temperature_drop_c: float | None = Field(
        default=None,
        gt=0,
        le=50,
    )

    start_step: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_disruption(self):
        if self.disruption_type == DisruptionType.RESOURCE_FAILURE:
            if not self.resource_id:
                raise ValueError(
                    "resource_id is required for resource failure"
                )

            if any(value is not None for value in (
                self.capacity_reduction_fraction,
                self.temperature_drop_c,
                self.start_step,
            )):
                raise ValueError(
                    "Resource failure accepts only resource_id"
                )

        elif self.disruption_type == DisruptionType.CAPACITY_REDUCTION:
            if not self.resource_id:
                raise ValueError(
                    "resource_id is required for capacity reduction"
                )

            if self.capacity_reduction_fraction is None:
                raise ValueError(
                    "capacity_reduction_fraction is required"
                )

            if self.temperature_drop_c is not None or self.start_step is not None:
                raise ValueError(
                    "Capacity reduction does not accept weather fields"
                )

        elif self.disruption_type == DisruptionType.WEATHER_SHOCK:
            if self.temperature_drop_c is None:
                raise ValueError(
                    "temperature_drop_c is required for weather shock"
                )

            if self.start_step is None:
                raise ValueError(
                    "start_step is required for weather shock"
                )

            if self.resource_id is not None or self.capacity_reduction_fraction is not None:
                raise ValueError(
                    "Weather shock does not accept resource fields"
                )

        return self


class DisruptionRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario: Scenario
    disruptions: list[Disruption] = Field(min_length=1)