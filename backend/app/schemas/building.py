from pydantic import ConfigDict
from pydantic import BaseModel, Field, model_validator


class Building(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    building_id: str = Field(pattern=r"^B\d{3}$")
    name: str = Field(min_length=1)
    building_type: str = Field(min_length=1)

    occupants: int = Field(ge=0)
    vulnerable_occupants: int = Field(ge=0)

    indoor_temp_c: float
    min_safe_temp_c: float

    thermal_resistance_k_per_kw: float = Field(gt=0)
    thermal_capacitance_kwh_per_k: float = Field(gt=0)

    max_heating_power_kw: float = Field(ge=0)
    criticality_weight: float = Field(gt=0)

    @model_validator(mode="after")
    def validate_occupants(self):
        if self.vulnerable_occupants > self.occupants:
            raise ValueError(
                "Vulnerable occupants cannot exceed total occupants"
            )
        return self
