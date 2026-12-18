from fastapi import APIRouter, HTTPException

from app.schemas.thermal import (
    ThermalRequest,
    ThermalResponse,
    BuildingThermalPrediction,
)

from app.engines.thermal import (
    predict_temperature,
    calculate_heating_demand,
)


router = APIRouter(
    prefix="/api/thermal",
    tags=["Thermal Intelligence"],
)


@router.post(
    "/predict",
    response_model=ThermalResponse,
)
def thermal_predict(
    request: ThermalRequest,
) -> ThermalResponse:

    scenario = request.scenario
    predictions = []

    for building in scenario.buildings:

        power = request.heating_allocations_kw.get(
            building.building_id,
            0.0,
        )

        try:
            forecast = predict_temperature(
                building=building,
                weather=scenario.weather,
                heating_power_kw=power,
            )

            demand = calculate_heating_demand(
                building,
                scenario.weather[0].outdoor_temp_c,
            )

        except ValueError as error:
            raise HTTPException(
                status_code=422,
                detail=str(error),
            ) from error

        predictions.append(
            BuildingThermalPrediction(
                building_id=building.building_id,
                name=building.name,
                initial_temp_c=building.indoor_temp_c,
                final_temp_c=forecast[-1]["indoor_temp_c"],
                min_safe_temp_c=building.min_safe_temp_c,
                heating_power_kw=power,
                heating_demand_kw=round(demand, 4),
                forecast=forecast,
            )
        )

    horizon = (
        scenario.weather[-1].timestamp
        - scenario.weather[0].timestamp
    ).total_seconds() / 3600

    return ThermalResponse(
        scenario_id=scenario.scenario_id,
        scenario_version=scenario.version,
        horizon_hours=horizon,
        predictions=predictions,
    )
