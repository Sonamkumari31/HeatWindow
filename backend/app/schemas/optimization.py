from pydantic import BaseModel, ConfigDict, Field

from app.schemas.risk import RiskLevel
from app.schemas.scenario import Scenario


class OptimizationRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario: Scenario


class BuildingAllocationResponse(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    building_id: str
    building_name: str

    priority_rank: int = Field(ge=1)
    priority_score: float = Field(ge=0, le=100)

    estimated_demand_kw: float = Field(ge=0)
    allocated_power_kw: float = Field(ge=0)
    unmet_demand_kw: float = Field(ge=0)

    risk_level: RiskLevel
    immediate_action_required: bool


class OptimizationResponse(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario_id: str

    allocations_kw: dict[str, float]

    total_demand_kw: float = Field(ge=0)
    total_allocated_kw: float = Field(ge=0)
    available_heater_capacity_kw: float = Field(ge=0)
    unmet_demand_kw: float = Field(ge=0)

    building_results: list[BuildingAllocationResponse]