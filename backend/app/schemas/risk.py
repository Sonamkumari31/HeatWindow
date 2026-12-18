from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
)

from app.schemas.thermal import ThermalRequest
from app.schemas.heat_window import HeatWindowStatus


class RiskLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"


class RiskRequest(ThermalRequest):
    """
    Reuse scenario and heating allocation validation.
    """
    pass


class RiskComponents(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    thermal_urgency: float = Field(ge=0, le=1)

    vulnerability: float = Field(ge=0, le=1)

    criticality: float = Field(ge=0, le=1)

    population_exposure: float = Field(ge=0, le=1)


class BuildingRisk(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    building_id: str
    name: str

    occupants: int = Field(ge=0)

    vulnerable_occupants: int = Field(ge=0)

    initial_temp_c: float

    min_safe_temp_c: float

    heating_power_kw: float = Field(ge=0)

    heat_window_hours: float | None = Field(
        default=None,
        ge=0,
    )

    heat_window_status: HeatWindowStatus

    horizon_hours: float = Field(gt=0)

    risk_score: float = Field(ge=0, le=100)

    risk_level: RiskLevel

    immediate_action_required: bool

    priority_rank: int = Field(ge=1)

    components: RiskComponents


class RiskResponse(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario_id: str

    scenario_version: int = Field(ge=1)

    horizon_hours: float = Field(gt=0)

    model: str = "weighted_risk_v1"

    total_buildings: int = Field(ge=1)

    immediate_action_count: int = Field(ge=0)

    average_risk_score: float = Field(ge=0, le=100)

    results: list[BuildingRisk]
