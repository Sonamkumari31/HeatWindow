
from dataclasses import dataclass

from app.engines.optimization.allocation import allocate_heating_power
from app.engines.risk import calculate_risk, rank_building_risks
from app.engines.thermal import calculate_heating_demand
from app.schemas.scenario import Scenario


@dataclass(frozen=True)
class BuildingAllocation:
    building_id: str
    building_name: str
    priority_rank: int
    priority_score: float
    estimated_demand_kw: float
    allocated_power_kw: float
    unmet_demand_kw: float
    risk_level: str
    immediate_action_required: bool


@dataclass(frozen=True)
class OptimizationResult:
    scenario_id: str
    allocations_kw: dict[str, float]
    total_demand_kw: float
    total_allocated_kw: float
    available_heater_capacity_kw: float
    unmet_demand_kw: float
    building_results: list[BuildingAllocation]


def optimize_heating_allocation(
    scenario: Scenario,
) -> OptimizationResult:
    """
    Generate a deterministic risk-aware heating allocation.

    Uses the shared weighted risk engine for ranking.
    This is a baseline heuristic, not a globally optimal solution.
    Risk ranking is calculated before allocation.
    """

    outdoor_temp = scenario.weather[0].outdoor_temp_c

    requested = {}

    for building in scenario.buildings:
        demand = calculate_heating_demand(
            building,
            outdoor_temp,
        )

        requested[building.building_id] = min(
            demand,
            building.max_heating_power_kw,
        )

    # Calculate baseline risk without additional heating.
    risk_results = [
        calculate_risk(
            building=building,
            weather=scenario.weather,
            heating_power_kw=0.0,
        )
        for building in scenario.buildings
    ]

    ranked_risks = rank_building_risks(risk_results)

    remaining_capacity = sum(
        resource.capacity_kw
        for resource in scenario.resources
        if resource.available
        and resource.resource_type.value == "heater"
    )

    allocations = {}

    for risk in ranked_risks:
        building_id = risk["building_id"]
        demand = requested[building_id]

        allocated = min(demand, remaining_capacity)

        allocations[building_id] = round(allocated, 4)
        remaining_capacity = max(
            0.0,
            remaining_capacity - allocated,
        )

    # Validate generated allocations against shared constraints.
    feasible = allocate_heating_power(
        scenario,
        allocations,
    )

    results = []

    for risk in ranked_risks:
        building_id = risk["building_id"]
        demand = requested[building_id]

        allocated = feasible.allocations_kw.get(
            building_id,
            0.0,
        )

        results.append(
            BuildingAllocation(
                building_id=building_id,
                building_name=risk["name"],
                priority_rank=risk["priority_rank"],
                priority_score=risk["risk_score"],
                estimated_demand_kw=round(demand, 4),
                allocated_power_kw=round(allocated, 4),
                unmet_demand_kw=round(
                    max(0.0, demand - allocated),
                    4,
                ),
                risk_level=risk["risk_level"],
                immediate_action_required=risk[
                    "immediate_action_required"
                ],
            )
        )

    total_demand = sum(requested.values())
    total_allocated = sum(feasible.allocations_kw.values())

    return OptimizationResult(
        scenario_id=scenario.scenario_id,
        allocations_kw=feasible.allocations_kw,
        total_demand_kw=round(total_demand, 4),
        total_allocated_kw=round(total_allocated, 4),
        available_heater_capacity_kw=(
            feasible.available_heater_capacity_kw
        ),
        unmet_demand_kw=round(
            max(0.0, total_demand - total_allocated),
            4,
        ),
        building_results=results,
    )
