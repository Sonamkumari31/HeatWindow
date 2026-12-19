import pytest

from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario

from app.engines.heat_window import (
    find_threshold_crossing,
    calculate_heat_window,
)


client = TestClient(app)


def make_forecast(points):
    return [
        {
            "elapsed_hours": hours,
            "indoor_temp_c": temperature,
        }
        for hours, temperature in points
    ]


def test_linear_interpolation():

    forecast = make_forecast([
        (0, 20),
        (1, 19),
        (2, 18.2),
        (2.25, 17.8),
    ])

    result = find_threshold_crossing(forecast, 18)

    assert result == pytest.approx(2.125)


def test_already_below_threshold():

    forecast = make_forecast([
        (0, 15),
        (1, 14),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) == 0


def test_initial_temperature_equals_threshold():

    forecast = make_forecast([
        (0, 18),
        (1, 17),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) == 0


def test_exact_threshold_crossing():

    forecast = make_forecast([
        (0, 20),
        (1, 18),
        (2, 16),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) == 1


def test_no_threshold_crossing():

    forecast = make_forecast([
        (0, 22),
        (1, 21),
        (2, 19),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) is None


def test_crossing_at_forecast_end():

    forecast = make_forecast([
        (0, 20),
        (24, 18),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) == 24


def test_first_crossing_selected():

    forecast = make_forecast([
        (0, 20),
        (1, 16),
        (2, 20),
        (3, 16),
    ])

    assert find_threshold_crossing(
        forecast, 18
    ) == pytest.approx(0.5)


def test_empty_forecast_rejected():

    with pytest.raises(ValueError):
        find_threshold_crossing([], 18)


def test_nonfinite_threshold_rejected():

    forecast = make_forecast([
        (0, 20),
        (1, 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(
            forecast, float("nan")
        )


def test_nonfinite_temperature_rejected():

    forecast = make_forecast([
        (0, 20),
        (1, float("inf")),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_nonfinite_elapsed_time_rejected():

    forecast = make_forecast([
        (0, 20),
        (float("inf"), 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_duplicate_forecast_times_rejected():

    forecast = make_forecast([
        (0, 20),
        (0, 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_decreasing_forecast_times_rejected():

    forecast = make_forecast([
        (0, 20),
        (2, 19),
        (1, 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_negative_forecast_time_rejected():

    forecast = make_forecast([
        (-1, 20),
        (1, 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_forecast_must_start_at_zero():

    forecast = make_forecast([
        (1, 20),
        (2, 17),
    ])

    with pytest.raises(ValueError):
        find_threshold_crossing(forecast, 18)


def test_hospital_unheated_heat_window():

    scenario = generate_scenario()

    result = calculate_heat_window(
        scenario.buildings[0],
        scenario.weather,
        0,
    )

    assert result["heat_window_hours"] == pytest.approx(
        2.9942, abs=0.0001
    )

    assert result["status"] == "threshold_crossed"


def test_already_unsafe_building():

    scenario = generate_scenario()

    result = calculate_heat_window(
        scenario.buildings[5],
        scenario.weather,
        0,
    )

    assert result["heat_window_hours"] == 0

    assert result["status"] == "already_unsafe"

    assert result["crossing_timestamp"] == (
        scenario.timestamp
    )


def test_heating_extends_heat_window():

    scenario = generate_scenario()

    building = scenario.buildings[0]

    baseline = calculate_heat_window(
        building, scenario.weather, 0
    )

    heated = calculate_heat_window(
        building, scenario.weather, 20
    )

    assert (
        heated["heat_window_hours"]
        > baseline["heat_window_hours"]
    )


def test_no_crossing_with_sufficient_heating():

    scenario = generate_scenario()

    result = calculate_heat_window(
        scenario.buildings[0],
        scenario.weather,
        30,
    )

    assert result["heat_window_hours"] is None

    assert result["crossing_timestamp"] is None

    assert result["status"] == "safe_within_horizon"


def test_crossing_timestamp_consistency():

    scenario = generate_scenario()

    result = calculate_heat_window(
        scenario.buildings[0],
        scenario.weather,
        0,
    )

    elapsed = (
        result["crossing_timestamp"]
        - scenario.timestamp
    ).total_seconds() / 3600

    assert elapsed == pytest.approx(
        result["heat_window_hours"]
    )


def test_heat_window_endpoint():

    scenario = generate_scenario()

    response = client.post(
        "/api/heat-window/calculate",
        json={
            "scenario": scenario.model_dump(
                mode="json"
            ),
            "heating_allocations_kw": {},
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["horizon_hours"] == 24

    assert data["method"] == "linear_interpolation"

    assert len(data["results"]) == 6


def test_heat_window_endpoint_with_heating():

    scenario = generate_scenario()

    response = client.post(
        "/api/heat-window/calculate",
        json={
            "scenario": scenario.model_dump(
                mode="json"
            ),
            "heating_allocations_kw": {
                "B001": 30
            },
        },
    )

    assert response.status_code == 200

    hospital = response.json()["results"][0]

    assert hospital["heat_window_hours"] is None

    assert hospital["crossing_timestamp"] is None

    assert hospital["status"] == "safe_within_horizon"


@pytest.mark.parametrize(
    "allocation",
    [
        {"B001": -10},
        {"B001": 1000},
        {"B999": 10},
    ],
)
def test_invalid_heating_allocations(allocation):

    scenario = generate_scenario()

    response = client.post(
        "/api/heat-window/calculate",
        json={
            "scenario": scenario.model_dump(
                mode="json"
            ),
            "heating_allocations_kw": allocation,
        },
    )

    assert response.status_code == 422


def test_heat_window_openapi():

    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert (
        "/api/heat-window/calculate"
        in response.json()["paths"]
    )
