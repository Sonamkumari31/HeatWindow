from fastapi import APIRouter, HTTPException

from app.engines.optimization.optimizer import (
    optimize_heating_allocation,
)

from app.schemas.optimization import (
    OptimizationRequest,
    OptimizationResponse,
    BuildingAllocationResponse,
)


router = APIRouter(
    prefix="/api/optimization",
    tags=["Optimization & Allocation"],
)


@router.post(
    "/optimize",
    response_model=OptimizationResponse,
)
def optimize_allocation(
    request: OptimizationRequest,
) -> OptimizationResponse:
    try:
        result = optimize_heating_allocation(
            request.scenario
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    return OptimizationResponse(
        scenario_id=result.scenario_id,
        allocations_kw=result.allocations_kw,
        total_demand_kw=result.total_demand_kw,
        total_allocated_kw=result.total_allocated_kw,
        available_heater_capacity_kw=(
            result.available_heater_capacity_kw
        ),
        unmet_demand_kw=result.unmet_demand_kw,
        building_results=[
            BuildingAllocationResponse(
                building_id=item.building_id,
                building_name=item.building_name,
                priority_rank=item.priority_rank,
                priority_score=item.priority_score,
                estimated_demand_kw=item.estimated_demand_kw,
                allocated_power_kw=item.allocated_power_kw,
                unmet_demand_kw=item.unmet_demand_kw,
                risk_level=item.risk_level,
                immediate_action_required=(
                    item.immediate_action_required
                ),
            )
            for item in result.building_results
        ],
    )