from fastapi import APIRouter, HTTPException

from app.schemas.heat_window import (
    HeatWindowRequest,
    HeatWindowResponse,
    BuildingHeatWindow,
)

from app.engines.heat_window import (
    calculate_heat_window,
)


router = APIRouter(
    prefix="/api/heat-window",
    tags=["Heat Window Intelligence"],
)


@router.post(
    "/calculate",
    response_model=HeatWindowResponse,
)
def heat_window_calculate(
    request: HeatWindowRequest,
) -> HeatWindowResponse:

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
            result = calculate_heat_window(
                building=building,
                weather=scenario.weather,
                heating_power_kw=heating_power,
            )

        except ValueError as error:
            raise HTTPException(
                status_code=422,
                detail=str(error),
            ) from error

        results.append(
            BuildingHeatWindow(**result)
        )

    horizon_hours = (
        scenario.weather[-1].timestamp
        - scenario.weather[0].timestamp
    ).total_seconds() / 3600

    return HeatWindowResponse(
        scenario_id=scenario.scenario_id,
        scenario_version=scenario.version,
        horizon_hours=horizon_hours,
        results=results,
    )
