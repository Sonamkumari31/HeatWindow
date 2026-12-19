
from fastapi import APIRouter, HTTPException

from app.engines.scheduling import schedule_heating
from app.schemas.scheduling import (
    SchedulingRequest,
    SchedulingResponse,
)

router = APIRouter(
    prefix="/api/scheduling",
    tags=["Heating Scheduling"],
)


@router.post("/schedule", response_model=SchedulingResponse)
def create_heating_schedule(
    request: SchedulingRequest,
) -> SchedulingResponse:
    try:
        return schedule_heating(request)
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error
