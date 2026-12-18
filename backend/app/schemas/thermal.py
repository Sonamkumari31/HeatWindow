from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    AwareDatetime,
    model_validator,
)

from app.schemas.scenario import Scenario


class ThermalRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    scenario: Scenario

    heating_allocations_kw: dict[str, float] = Field(
        default_factory=dict
    )

    @model_validator(mode="after")
    def validate_request(self):
        buildings = {
            b.building_id: b
            for b in self.scenario.buildings
        }

        for building_id, power in (
            self.heating_allocations_kw.items()
        ):
            if building_id not in buildings:
                raise ValueError(
                    f"Unknown building: {building_id}"
                )

            if power < 0:
                raise ValueError(
                    "Heating power cannot be negative"
                )

            if power > buildings[
                building_id
            ].max_heating_power_kw:
                raise ValueError(
                    f"Heating capacity exceeded: "
                    f"{building_id}"
                )

        weather = self.scenario.weather

        if len(weather) < 2:
            raise ValueError(
                "At least two weather points required"
            )

        if weather[0].timestamp != self.scenario.timestamp:
            raise ValueError(
                "Weather must start at scenario timestamp"
            )

        return self


class TemperaturePoint(BaseModel):
    timestamp: AwareDatetime
    elapsed_hours: float = Field(ge=0)
    indoor_temp_c: float
    outdoor_temp_c: float


class BuildingThermalPrediction(BaseModel):
    building_id: str
    name: str

    initial_temp_c: float
    final_temp_c: float
    min_safe_temp_c: float

    heating_power_kw: float = Field(ge=0)
    heating_demand_kw: float = Field(ge=0)

    forecast: list[TemperaturePoint]


class ThermalResponse(BaseModel):
    scenario_id: str
    scenario_version: int
    horizon_hours: float
    model: str = "first_order_rc"

    predictions: list[BuildingThermalPrediction]
