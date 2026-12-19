
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


Severity = Literal["Critical", "High", "Medium", "Low"]
IncidentStatus = Literal[
    "Open", "Investigating", "Resolved", "Closed"
]
IncidentCategory = Literal[
    "Operational",
    "Temperature Alert",
    "Scheduling",
    "Resource Conflict",
    "Equipment Failure",
    "Safety",
]


class IncidentCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=3, max_length=160)
    building_id: str = Field(pattern=r"^B\d{3}$")
    severity: Severity
    category: IncidentCategory
    description: str = Field(default="", max_length=2000)
    reported_by: str = Field(
        default="Operations Team",
        min_length=1,
        max_length=100,
    )


class IncidentStatusUpdate(BaseModel):
    status: IncidentStatus


class Incident(BaseModel):
    id: str
    title: str
    building_id: str
    building: str
    severity: Severity
    status: IncidentStatus
    category: IncidentCategory
    reported_by: str
    date: date
    description: str = ""
