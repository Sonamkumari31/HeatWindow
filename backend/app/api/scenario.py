from fastapi import APIRouter

from app.schemas.scenario import Scenario
from app.data.synthetic_scenario import generate_scenario


router = APIRouter(
    prefix="/api",
    tags=["Scenario"]
)


@router.get("/scenario", response_model=Scenario)
def get_scenario() -> Scenario:
    return generate_scenario()
