from fastapi import APIRouter, HTTPException

from app.schemas.risk import (
    RiskRequest,
    RiskResponse,
    BuildingRisk,
)

from app.engines.risk import (
    RISK_MODEL_VERSION,
    calculate_risk,
    rank_building_risks,
)


router = APIRouter(
    prefix="/api/risk",
    tags=["Risk Intelligence"],
)


@router.post(
    "/calculate",
    response_model=RiskResponse,
)
def risk_calculate(
    request: RiskRequest,
) -> RiskResponse:

    scenario = request.scenario

    results = []

    for building in scenario.buildings:

        heating_power = (
            request.heating_allocations_kw.get(
                building.building_id,
                0.0,
            )
        )

        try:
            result = calculate_risk(
                building=building,
                weather=scenario.weather,
                heating_power_kw=heating_power,
            )

        except ValueError as error:
            raise HTTPException(
                status_code=422,
                detail=str(error),
            ) from error

        results.append(result)

    ranked = rank_building_risks(results)

    immediate_action_count = sum(
        result["immediate_action_required"]
        for result in ranked
    )

    average_risk = sum(
        result["risk_score"]
        for result in ranked
    ) / len(ranked)

    horizon_hours = (
        scenario.weather[-1].timestamp
        - scenario.weather[0].timestamp
    ).total_seconds() / 3600

    return RiskResponse(
        scenario_id=scenario.scenario_id,
        scenario_version=scenario.version,
        horizon_hours=horizon_hours,
        model=RISK_MODEL_VERSION,
        total_buildings=len(ranked),
        immediate_action_count=immediate_action_count,
        average_risk_score=round(average_risk, 4),
        results=[
            BuildingRisk(**result)
            for result in ranked
        ],
    )
