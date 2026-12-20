
from dataclasses import dataclass
from math import isfinite

from app.schemas.resource import ResourceType
from app.schemas.scenario import Scenario


@dataclass(frozen=True)
class AllocationResult:
    allocations_kw: dict[str, float]
    requested_total_kw: float
    allocated_total_kw: float
    available_heater_capacity_kw: float
    unused_capacity_kw: float


def allocate_heating_power(
    scenario: Scenario,
    requested_allocations_kw: dict[str, float],
) -> AllocationResult:
    """
    Convert requested building allocations into a feasible plan.

    Only available heater capacity is considered.
    Generator constraints are deliberately not inferred.
    """

    buildings = {
        building.building_id: building
        for building in scenario.buildings
    }

    for building_id, power in requested_allocations_kw.items():
        if building_id not in buildings:
            raise ValueError(f"Unknown building: {building_id}")

        if not isfinite(power) or power < 0:
            raise ValueError(
                f"Invalid heating allocation for {building_id}"
            )

        if power > buildings[building_id].max_heating_power_kw:
            raise ValueError(
                f"Heating capacity exceeded: {building_id}"
            )

    available_heater_capacity = sum(
        resource.capacity_kw
        for resource in scenario.resources
        if (
            resource.resource_type == ResourceType.HEATER
            and resource.available
        )
    )

    requested_total = sum(requested_allocations_kw.values())

    if requested_total <= available_heater_capacity:
        allocations = {
            building_id: float(power)
            for building_id, power in requested_allocations_kw.items()
        }
    elif requested_total == 0:
        allocations = {}
    else:
        scale = available_heater_capacity / requested_total

        allocations = {
            building_id: float(power * scale)
            for building_id, power in requested_allocations_kw.items()
        }

    allocated_total = sum(allocations.values())

    return AllocationResult(
        allocations_kw=allocations,
        requested_total_kw=round(requested_total, 4),
        allocated_total_kw=round(allocated_total, 4),
        available_heater_capacity_kw=round(
            available_heater_capacity, 4
        ),
        unused_capacity_kw=round(
            max(available_heater_capacity - allocated_total, 0.0),
            4,
        ),
    )
