
import pytest

from app.data.synthetic_scenario import generate_scenario
from app.engines.optimization.optimizer import optimize_heating_allocation


def test_optimizer_returns_all_buildings():
    result = optimize_heating_allocation(generate_scenario())

    assert len(result.building_results) == 6
    assert len(result.allocations_kw) == 6


def test_optimizer_respects_total_heater_capacity():
    scenario = generate_scenario()
    result = optimize_heating_allocation(scenario)

    assert result.total_allocated_kw <= 53.0
    assert result.total_allocated_kw <= result.available_heater_capacity_kw


def test_optimizer_respects_building_capacity():
    scenario = generate_scenario()
    result = optimize_heating_allocation(scenario)

    buildings = {
        building.building_id: building
        for building in scenario.buildings
    }

    for building_id, power in result.allocations_kw.items():
        assert power <= buildings[building_id].max_heating_power_kw


def test_optimizer_allocation_matches_building_results():
    result = optimize_heating_allocation(generate_scenario())

    for building in result.building_results:
        assert result.allocations_kw[building.building_id] == (
            building.allocated_power_kw
        )


def test_optimizer_prioritizes_higher_ranked_buildings():
    result = optimize_heating_allocation(generate_scenario())

    for previous, following in zip(
        result.building_results,
        result.building_results[1:],
    ):
        if previous.unmet_demand_kw > 0:
            assert following.allocated_power_kw == 0.0


def test_optimizer_reports_unmet_demand():
    result = optimize_heating_allocation(generate_scenario())

    assert result.unmet_demand_kw == pytest.approx(
        max(0.0, result.total_demand_kw - result.total_allocated_kw)
    )


def test_optimizer_is_deterministic():
    scenario = generate_scenario()

    first = optimize_heating_allocation(scenario)
    second = optimize_heating_allocation(scenario)

    assert first == second


def test_optimizer_does_not_modify_scenario():
    scenario = generate_scenario()
    original = scenario.model_dump()

    optimize_heating_allocation(scenario)

    assert scenario.model_dump() == original


def test_optimizer_excludes_unavailable_heaters():
    scenario = generate_scenario()

    resources = [
        resource.model_copy(update={"available": False})
        if resource.resource_id == "H001"
        else resource
        for resource in scenario.resources
    ]

    scenario = scenario.model_copy(update={"resources": resources})
    result = optimize_heating_allocation(scenario)

    assert result.available_heater_capacity_kw == 33.0
    assert result.total_allocated_kw <= 33.0


def test_optimizer_includes_weighted_risk_information():
    result = optimize_heating_allocation(generate_scenario())

    for building in result.building_results:
        assert 0.0 <= building.priority_score <= 100.0
        assert building.risk_level in {
            "low",
            "moderate",
            "high",
            "critical",
        }
        assert isinstance(building.immediate_action_required, bool)


def test_optimizer_prioritizes_immediate_action_buildings():
    result = optimize_heating_allocation(generate_scenario())

    first = result.building_results[0]

    assert first.building_id == "B006"
    assert first.immediate_action_required is True
    assert first.priority_rank == 1
