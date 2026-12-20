from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.schemas.report import AssessmentReportResponse
from app.schemas.thermal import ThermalRequest
from app.services.scenario_analysis import analyze_scenario
from app.services.s3_storage import (
    StorageUnavailableError,
    upload_assessment_report,
)
from app.storage_config import get_storage_settings


router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"],
)


@router.post(
    "/assessment",
    response_model=AssessmentReportResponse,
    status_code=201,
)
def create_assessment_report(request: ThermalRequest):
    try:
        settings = get_storage_settings()
    except ValidationError:
        raise HTTPException(
            status_code=503,
            detail="Assessment report storage is not configured",
        ) from None

    if not settings.heatwindow_s3_enabled:
        raise HTTPException(
            status_code=503,
            detail="Assessment report storage is disabled",
        )

    report_id = str(uuid4())
    generated_at = datetime.now(timezone.utc)

    try:
        assessment = analyze_scenario(
            scenario=request.scenario,
            heating_allocations_kw=request.heating_allocations_kw,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    report = {
        "report_id": report_id,
        "report_type": "thermal_risk_assessment",
        "report_version": 1,
        "generated_at": generated_at.isoformat(),
        "heating_allocations_kw": request.heating_allocations_kw,
        "assessment": assessment,
    }

    try:
        storage = upload_assessment_report(
            report=report,
            report_id=report_id,
            settings=settings,
        )
    except StorageUnavailableError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        ) from None

    return AssessmentReportResponse(
        report_id=report_id,
        scenario_id=request.scenario.scenario_id,
        generated_at=generated_at,
        **storage,
    )
