from datetime import timedelta

import pytest
from pydantic import ValidationError

from app.data.synthetic_scenario import generate_scenario
from app.schemas.scenario import Scenario
from app.utils.limits import (
    MAX_BUILDINGS,
    MAX_RESOURCES,
    MAX_WEATHER_POINTS,
    MAX_FORECAST_HOURS,
)


def scenario_payload():
    return generate_scenario().model_dump(mode="python")


def test_default_scenario_within_limits():
    scenario = generate_scenario()

    assert len(scenario.buildings) <= MAX_BUILDINGS
    assert len(scenario.resources) <= MAX_RESOURCES
    assert len(scenario.weather) <= MAX_WEATHER_POINTS


def test_maximum_buildings_accepted():
    payload = scenario_payload()
    template = payload["buildings"][0]

    payload["buildings"] = [
        {
            **template,
            "building_id": f"B{i:03d}",
        }
        for i in range(1, MAX_BUILDINGS + 1)
    ]

    scenario = Scenario.model_validate(payload)

    assert len(scenario.buildings) == MAX_BUILDINGS


def test_excessive_buildings_rejected():
    payload = scenario_payload()
    template = payload["buildings"][0]

    payload["buildings"] = [
        {
            **template,
            "building_id": f"B{i:03d}",
        }
        for i in range(1, MAX_BUILDINGS + 2)
    ]

    with pytest.raises(
        ValidationError,
        match="buildings",
    ):
        Scenario.model_validate(payload)


def test_excessive_resources_rejected():
    payload = scenario_payload()
    template = payload["resources"][0]

    payload["resources"] = [
        {
            **template,
            "resource_id": f"G{i:03d}",
        }
        for i in range(1, MAX_RESOURCES + 2)
    ]

    with pytest.raises(
        ValidationError,
        match="resources",
    ):
        Scenario.model_validate(payload)


def test_maximum_weather_points_accepted():
    payload = scenario_payload()
    start = payload["timestamp"]

    payload["weather"] = [
        {
            "timestamp": start + timedelta(minutes=15 * i),
            "outdoor_temp_c": -5.0,
        }
        for i in range(MAX_WEATHER_POINTS)
    ]

    scenario = Scenario.model_validate(payload)

    assert len(scenario.weather) == MAX_WEATHER_POINTS


def test_excessive_weather_points_rejected():
    payload = scenario_payload()
    start = payload["timestamp"]

    payload["weather"] = [
        {
            "timestamp": start + timedelta(minutes=5 * i),
            "outdoor_temp_c": -5.0,
        }
        for i in range(MAX_WEATHER_POINTS + 1)
    ]

    with pytest.raises(
        ValidationError,
        match="weather points",
    ):
        Scenario.model_validate(payload)


def test_maximum_forecast_horizon_accepted():
    payload = scenario_payload()
    start = payload["timestamp"]

    payload["weather"] = [
        {
            "timestamp": start,
            "outdoor_temp_c": -5.0,
        },
        {
            "timestamp": start + timedelta(
                hours=MAX_FORECAST_HOURS
            ),
            "outdoor_temp_c": -6.0,
        },
    ]

    Scenario.model_validate(payload)


def test_excessive_forecast_horizon_rejected():
    payload = scenario_payload()
    start = payload["timestamp"]

    payload["weather"] = [
        {
            "timestamp": start,
            "outdoor_temp_c": -5.0,
        },
        {
            "timestamp": start + timedelta(
                hours=MAX_FORECAST_HOURS + 1
            ),
            "outdoor_temp_c": -6.0,
        },
    ]

    with pytest.raises(
        ValidationError,
        match="Forecast horizon",
    ):
        Scenario.model_validate(payload)
