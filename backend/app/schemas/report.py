from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class AssessmentReportResponse(BaseModel):
    status: Literal["stored"] = "stored"
    report_id: str
    scenario_id: str
    generated_at: datetime
    bucket: str
    object_key: str
    content_type: Literal["application/json"] = "application/json"
