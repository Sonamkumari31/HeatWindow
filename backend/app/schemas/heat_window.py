from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    AwareDatetime,
)

from app.schemas.thermal import ThermalRequest


class HeatWindowStatus(str, Enum):
    ALREADY_UNSAFE = "already_unsafe"
    THRESHOLD_CROSSED = "threshold_crossed"
    SAFE_WITHIN_HORIZON = "safe_within_horizon"


class HeatWindowRequest(ThermalRequest):
    """
    Reuses scenario and heating allocation validation
    from the thermal prediction request.
    """
    pass


class BuildingHeatWindow(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    building_id: str
    name: str

    initial_temp_c: float
    min_safe_temp_c: float

    heating_power_kw: float = Field(ge=0)

    heat_window_hours: float | None = Field(
        default=None,
        ge=0,
    )

    crossing_timestamp: AwareDatetime | None = None

    horizon_hours: float = Field(gt=0)

    status: HeatWindowStatus


class HeatWindowResponse(BaseModel):
    scenario_id: str
    scenario_version: int

    horizon_hours: float = Field(gt=0)

    method: str = "linear_interpolation"

    results: list[BuildingHeatWindow]
