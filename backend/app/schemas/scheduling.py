
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.scenario import Scenario


class SchedulingRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario: Scenario


class ScheduledBuildingResult(BaseModel):
    building_id: str
    building_name: str

    priority_rank: int = Field(ge=1)

    initial_temperature_c: float
    final_temperature_c: float
    minimum_temperature_c: float
    minimum_safe_temperature_c: float

    total_energy_scheduled_kwh: float = Field(ge=0)
    average_heating_power_kw: float = Field(ge=0)

    safety_violations: int = Field(ge=0)
    safety_status: str


class SchedulingResponse(BaseModel):
    scenario_id: str
    scheduling_method: str

    interval_minutes: float = Field(gt=0)
    total_intervals: int = Field(ge=1)
    scheduling_horizon_hours: float = Field(gt=0)

    total_heating_energy_kwh: float = Field(ge=0)
    peak_heating_power_kw: float = Field(ge=0)

    available_heater_capacity_kw: float = Field(ge=0)
    available_generator_capacity_kw: float = Field(ge=0)

    initial_generator_energy_kwh: float = Field(ge=0)
    remaining_generator_energy_kwh: float = Field(ge=0)
    generator_energy_consumed_kwh: float = Field(ge=0)
    generator_energy_constraint_applied: bool

    estimated_unconstrained_energy_demand_kwh: float = Field(ge=0)
    estimated_energy_shortfall_kwh: float = Field(ge=0)

    total_safety_violations: int = Field(ge=0)
    buildings_below_safe_temperature: int = Field(ge=0)
    schedule_feasible: bool
    feasibility_status: str

    building_results: list[ScheduledBuildingResult]
    interval_results: list[dict]
