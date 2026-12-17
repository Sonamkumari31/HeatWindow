from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.data.synthetic_scenario import generate_scenario
from app.schemas.building import Building
from app.schemas.resource import Resource, ResourceType
from app.schemas.scenario import Scenario


client = TestClient(app)


def test_scenario_generation():
    scenario = generate_scenario()

    assert scenario.scenario_id == "SYNTHETIC-WINTER-001"
    assert scenario.version == 1


def test_building_count():
    scenario = generate_scenario()

    assert len(scenario.buildings) == 6


def test_resource_count():
    scenario = generate_scenario()

    assert len(scenario.resources) == 7


def test_resource_types():
    scenario = generate_scenario()

    generators = [
        r for r in scenario.resources
        if r.resource_type == ResourceType.GENERATOR
    ]

    heaters = [
        r for r in scenario.resources
        if r.resource_type == ResourceType.HEATER
    ]

    assert len(generators) == 3
    assert len(heaters) == 4


def test_occupant_counts():
    scenario = generate_scenario()

    assert sum(
        b.occupants for b in scenario.buildings
    ) == 610

    assert sum(
        b.vulnerable_occupants
        for b in scenario.buildings
    ) == 260


def test_unique_building_ids():
    scenario = generate_scenario()

    ids = [b.building_id for b in scenario.buildings]

    assert len(ids) == len(set(ids))


def test_unique_resource_ids():
    scenario = generate_scenario()

    ids = [r.resource_id for r in scenario.resources]

    assert len(ids) == len(set(ids))


def test_weather_points():
    scenario = generate_scenario()

    assert len(scenario.weather) == 97


def test_weather_intervals():
    scenario = generate_scenario()

    for current, following in zip(
        scenario.weather,
        scenario.weather[1:]
    ):
        assert (
            following.timestamp - current.timestamp
        ) == timedelta(minutes=15)


def test_weather_horizon():
    scenario = generate_scenario()

    assert scenario.weather[0].timestamp == scenario.timestamp

    duration = (
        scenario.weather[-1].timestamp
        - scenario.weather[0].timestamp
    )

    assert duration == timedelta(hours=24)


def test_weather_temperature_range():
    scenario = generate_scenario()

    temperatures = [
        w.outdoor_temp_c for w in scenario.weather
    ]

    assert min(temperatures) == -8.0
    assert max(temperatures) == -2.0


def test_invalid_vulnerable_occupants():
    data = generate_scenario().buildings[0].model_dump()

    data["vulnerable_occupants"] = data["occupants"] + 1

    with pytest.raises(ValidationError):
        Building(**data)


def test_invalid_thermal_resistance():
    data = generate_scenario().buildings[0].model_dump()

    data["thermal_resistance_k_per_kw"] = 0

    with pytest.raises(ValidationError):
        Building(**data)


def test_invalid_resource_id():
    with pytest.raises(ValidationError):
        Resource(
            resource_id="H001",
            resource_type="generator",
            capacity_kw=40
        )


def test_duplicate_building_rejected():
    data = generate_scenario().model_dump()

    data["buildings"].append(data["buildings"][0])

    with pytest.raises(ValidationError):
        Scenario(**data)


def test_scenario_is_reproducible():
    first = generate_scenario()
    second = generate_scenario()

    assert first.model_dump() == second.model_dump()


def test_scenario_is_stateless():
    first = generate_scenario()

    first.buildings[0].indoor_temp_c = 5.0

    second = generate_scenario()

    assert second.buildings[0].indoor_temp_c == 20.0


def test_scenario_endpoint():
    response = client.get("/api/scenario")

    assert response.status_code == 200

    data = response.json()

    assert data["scenario_id"] == "SYNTHETIC-WINTER-001"
    assert len(data["buildings"]) == 6
    assert len(data["resources"]) == 7
    assert len(data["weather"]) == 97


def test_scenario_openapi():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/scenario" in response.json()["paths"]
