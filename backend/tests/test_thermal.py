from math import exp

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario
from app.engines.thermal import (
    calculate_next_temperature,
    calculate_heating_demand,
    predict_temperature,
)


client = TestClient(app)


def test_single_step_cooling():
    result = calculate_next_temperature(
        20, -8, 0.8, 50, 0, 0.25
    )

    assert result == pytest.approx(
        19.8255, abs=0.0001
    )


def test_thermal_equilibrium():
    result = calculate_next_temperature(
        20, 20, 0.8, 50, 0, 1
    )

    assert result == pytest.approx(20)


def test_heated_equilibrium():
    result = calculate_next_temperature(
        20, 0, 1, 50, 20, 1
    )

    assert result == pytest.approx(20)


def test_analytical_solution():
    result = calculate_next_temperature(
        20, -8, 0.8, 50, 0, 24
    )

    expected = -8 + 28 * exp(-24 / 40)

    assert result == pytest.approx(expected)


def test_heating_increases_temperature():
    unheated = calculate_next_temperature(
        20, -8, 0.8, 50, 0, 1
    )

    heated = calculate_next_temperature(
        20, -8, 0.8, 50, 40, 1
    )

    assert heated > unheated


def test_invalid_resistance():
    with pytest.raises(ValueError):
        calculate_next_temperature(
            20, -8, 0, 50, 0, 1
        )


def test_invalid_capacitance():
    with pytest.raises(ValueError):
        calculate_next_temperature(
            20, -8, 0.8, 0, 0, 1
        )


def test_negative_heating():
    with pytest.raises(ValueError):
        calculate_next_temperature(
            20, -8, 0.8, 50, -5, 1
        )


def test_invalid_duration():
    with pytest.raises(ValueError):
        calculate_next_temperature(
            20, -8, 0.8, 50, 0, 0
        )


def test_nonfinite_input():
    with pytest.raises(ValueError):
        calculate_next_temperature(
            float("nan"), -8, 0.8, 50, 0, 1
        )


def test_heating_demand():
    building = generate_scenario().buildings[0]

    assert calculate_heating_demand(
        building, -8
    ) == pytest.approx(32.5)


def test_zero_heating_demand():
    building = generate_scenario().buildings[0]

    assert calculate_heating_demand(
        building, 25
    ) == 0


def test_forecast_length():
    scenario = generate_scenario()

    forecast = predict_temperature(
        scenario.buildings[0],
        scenario.weather,
    )

    assert len(forecast) == 97


def test_forecast_horizon():
    scenario = generate_scenario()

    forecast = predict_temperature(
        scenario.buildings[0],
        scenario.weather,
    )

    assert forecast[0]["elapsed_hours"] == 0
    assert forecast[-1]["elapsed_hours"] == 24


def test_unheated_hospital_forecast():
    scenario = generate_scenario()

    forecast = predict_temperature(
        scenario.buildings[0],
        scenario.weather,
    )

    assert forecast[-1]["indoor_temp_c"] == (
        pytest.approx(8.7123, abs=0.0001)
    )


def test_heated_forecast():
    scenario = generate_scenario()
    building = scenario.buildings[0]

    unheated = predict_temperature(
        building, scenario.weather, 0
    )

    heated = predict_temperature(
        building, scenario.weather, 40
    )

    assert (
        heated[-1]["indoor_temp_c"]
        > unheated[-1]["indoor_temp_c"]
    )


def test_excessive_heating_rejected():
    scenario = generate_scenario()

    with pytest.raises(ValueError):
        predict_temperature(
            scenario.buildings[0],
            scenario.weather,
            1000,
        )


def test_insufficient_weather_rejected():
    scenario = generate_scenario()

    with pytest.raises(ValueError):
        predict_temperature(
            scenario.buildings[0],
            scenario.weather[:1],
        )


def test_thermal_endpoint():
    scenario = generate_scenario()

    response = client.post(
        "/api/thermal/predict",
        json={
            "scenario": scenario.model_dump(mode="json"),
            "heating_allocations_kw": {},
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["model"] == "first_order_rc"
    assert data["horizon_hours"] == 24
    assert len(data["predictions"]) == 6

    for prediction in data["predictions"]:
        assert len(prediction["forecast"]) == 97


def test_thermal_endpoint_with_heating():
    scenario = generate_scenario()

    response = client.post(
        "/api/thermal/predict",
        json={
            "scenario": scenario.model_dump(mode="json"),
            "heating_allocations_kw": {"B001": 40},
        },
    )

    assert response.status_code == 200

    hospital = response.json()["predictions"][0]

    assert hospital["heating_power_kw"] == 40
    assert hospital["final_temp_c"] > 18


@pytest.mark.parametrize(
    "allocation",
    [
        {"B001": -10},
        {"B001": 1000},
        {"B999": 10},
    ],
)
def test_invalid_allocations(allocation):
    scenario = generate_scenario()

    response = client.post(
        "/api/thermal/predict",
        json={
            "scenario": scenario.model_dump(mode="json"),
            "heating_allocations_kw": allocation,
        },
    )

    assert response.status_code == 422


def test_thermal_openapi():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/thermal/predict" in response.json()["paths"]
