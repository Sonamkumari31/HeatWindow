
import pytest

from app.data.synthetic_scenario import generate_scenario
from app.engines.optimization.allocation import allocate_heating_power


def test_allocation_respects_requested_power():
    scenario = generate_scenario()

    result = allocate_heating_power(
        scenario,
        {"B001": 20.0, "B002": 15.0},
    )

    assert result.allocations_kw == {
        "B001": 20.0,
        "B002": 15.0,
    }
    assert result.allocated_total_kw == 35.0


def test_allocation_does_not_exceed_available_heater_capacity():
    scenario = generate_scenario()

    result = allocate_heating_power(
        scenario,
        {"B001": 40.0, "B002": 30.0},
    )

    assert result.allocated_total_kw == pytest.approx(53.0)
    assert result.allocated_total_kw <= result.available_heater_capacity_kw


def test_over_capacity_allocation_preserves_proportions():
    scenario = generate_scenario()

    result = allocate_heating_power(
        scenario,
        {"B001": 40.0, "B002": 20.0},
    )

    assert result.allocations_kw["B001"] == pytest.approx(53.0 * 2 / 3)
    assert result.allocations_kw["B002"] == pytest.approx(53.0 / 3)


def test_unknown_building_is_rejected():
    scenario = generate_scenario()

    with pytest.raises(ValueError, match="Unknown building"):
        allocate_heating_power(scenario, {"B999": 10.0})


@pytest.mark.parametrize("power", [-1.0, float("inf"), float("nan")])
def test_invalid_power_is_rejected(power):
    scenario = generate_scenario()

    with pytest.raises(ValueError, match="Invalid heating allocation"):
        allocate_heating_power(scenario, {"B001": power})


def test_building_heating_limit_is_enforced():
    scenario = generate_scenario()

    with pytest.raises(ValueError, match="Heating capacity exceeded"):
        allocate_heating_power(scenario, {"B001": 61.0})


def test_unavailable_heaters_are_excluded():
    scenario = generate_scenario()

    resources = [
        resource.model_copy(update={"available": False})
        if resource.resource_id == "H001"
        else resource
        for resource in scenario.resources
    ]
    scenario = scenario.model_copy(update={"resources": resources})

    result = allocate_heating_power(scenario, {"B001": 40.0})

    assert result.available_heater_capacity_kw == 33.0
    assert result.allocated_total_kw == 33.0
