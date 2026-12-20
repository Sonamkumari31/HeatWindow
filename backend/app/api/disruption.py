
from fastapi import APIRouter, HTTPException

from app.engines.disruption import simulate_disruptions
from app.schemas.disruption import DisruptionRequest


router = APIRouter(
    prefix="/api/disruption",
    tags=["Disruption Simulation"],
)


@router.post("/simulate")
def simulate_disruption(request: DisruptionRequest) -> dict:
    try:
        return simulate_disruptions(request)
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error
