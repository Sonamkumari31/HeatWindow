from pydantic import ConfigDict
from enum import Enum

from pydantic import BaseModel, Field, model_validator


class ResourceType(str, Enum):
    GENERATOR = "generator"
    HEATER = "heater"


class Resource(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    resource_id: str = Field(pattern=r"^[GH]\d{3}$")
    resource_type: ResourceType

    capacity_kw: float = Field(gt=0)
    available: bool = True

    remaining_energy_kwh: float | None = Field(
        default=None,
        ge=0
    )

    @model_validator(mode="after")
    def validate_resource_id(self):
        expected_prefix = (
            "G"
            if self.resource_type == ResourceType.GENERATOR
            else "H"
        )

        if not self.resource_id.startswith(expected_prefix):
            raise ValueError(
                "Resource ID must match resource type"
            )

        return self
