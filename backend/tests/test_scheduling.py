
from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario
from app.engines.scheduling import schedule_heating
from app.schemas.scheduling import SchedulingRequest
from app.schemas.resource import ResourceType


client = TestClient(app)


def _make_request():
    return SchedulingRequest(scenario=generate_scenario())


def test_schedule_uses_full_weather_horizon():
    result = schedule_heating(_make_request())

    assert result.total_intervals == 96
    assert result.interval_minutes == 15
    assert result.scheduling_horizon_hours == 24
    assert len(result.interval_results) == 96


def test_schedule_respects_generator_energy_budget():
    result = schedule_heating(_make_request())

    assert result.generator_energy_constraint_applied is True
    assert (
        result.generator_energy_consumed_kwh
        <= result.initial_generator_energy_kwh + 1e-6
    )
    assert result.remaining_generator_energy_kwh >= 0


def test_schedule_respects_power_capacity():
    result = schedule_heating(_make_request())

    power_limit = min(
        result.available_heater_capacity_kw,
        result.available_generator_capacity_kw,
    )

    assert result.peak_heating_power_kw <= power_limit + 1e-6

    for interval in result.interval_results:
        assert (
            interval["total_allocated_power_kw"]
            <= power_limit + 1e-6
        )


def test_building_energy_matches_total_energy():
    result = schedule_heating(_make_request())

    building_energy = sum(
        building.total_energy_scheduled_kwh
        for building in result.building_results
    )

    # Small tolerance accounts for per-building rounding.
    assert abs(
        building_energy - result.total_heating_energy_kwh
    ) < 1e-3


def test_schedule_reports_resource_shortage():
    result = schedule_heating(_make_request())

    assert result.schedule_feasible is False
    assert result.total_safety_violations > 0
    assert result.buildings_below_safe_temperature > 0
    assert result.estimated_energy_shortfall_kwh > 0


def test_schedule_returns_all_buildings():
    result = schedule_heating(_make_request())

    assert len(result.building_results) == 6

    building_ids = {
        building.building_id
        for building in result.building_results
    }

    assert building_ids == {
        "B001",
        "B002",
        "B003",
        "B004",
        "B005",
        "B006",
    }


def test_unknown_generator_energy_disables_energy_constraint():
    scenario = generate_scenario()

    generator = next(
        resource
        for resource in scenario.resources
        if resource.resource_type == ResourceType.GENERATOR
        and resource.available
    )

    generator.remaining_energy_kwh = None

    result = schedule_heating(
        SchedulingRequest(scenario=scenario)
    )

    assert result.generator_energy_constraint_applied is False
    assert result.initial_generator_energy_kwh == 0
    assert result.generator_energy_consumed_kwh >= 0


def test_no_available_generators_produces_zero_heating():
    scenario = generate_scenario()

    for resource in scenario.resources:
        if resource.resource_type == ResourceType.GENERATOR:
            resource.available = False

    result = schedule_heating(
        SchedulingRequest(scenario=scenario)
    )

    assert result.available_generator_capacity_kw == 0
    assert result.total_heating_energy_kwh == 0
    assert result.peak_heating_power_kw == 0
    assert result.schedule_feasible is False


def test_scheduling_api_endpoint():
    scenario = generate_scenario()

    response = client.post(
        "/api/scheduling/schedule",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["scenario_id"] == scenario.scenario_id
    assert data["total_intervals"] == 96
    assert len(data["building_results"]) == 6
    assert len(data["interval_results"]) == 96
