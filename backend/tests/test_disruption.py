
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario


client = TestClient(app)


def make_request(scenario, disruptions):
    return {
        "scenario": scenario.model_dump(mode="json"),
        "disruptions": disruptions,
    }


def test_disruption_endpoint_resource_failure():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "resource_failure",
                    "resource_id": "H001",
                }
            ],
        ),
    )

    assert response.status_code == 200
    data = response.json()

    assert data["baseline"]["available_heater_capacity_kw"] == pytest.approx(53.0)
    assert data["disrupted"]["available_heater_capacity_kw"] == pytest.approx(33.0)
    assert data["impact"]["heater_capacity_change_kw"] == pytest.approx(-20.0)
    assert data["applied_disruptions"][0]["effective_capacity_kw"] == 0.0


def test_disruption_endpoint_capacity_reduction():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "capacity_reduction",
                    "resource_id": "H001",
                    "capacity_reduction_fraction": 0.5,
                }
            ],
        ),
    )

    assert response.status_code == 200
    data = response.json()

    assert data["baseline"]["available_heater_capacity_kw"] == pytest.approx(53.0)
    assert data["disrupted"]["available_heater_capacity_kw"] == pytest.approx(43.0)
    assert data["applied_disruptions"][0]["effective_capacity_kw"] == pytest.approx(10.0)


def test_disruption_endpoint_full_capacity_reduction():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "capacity_reduction",
                    "resource_id": "H001",
                    "capacity_reduction_fraction": 1.0,
                }
            ],
        ),
    )

    assert response.status_code == 200
    data = response.json()

    assert data["disrupted"]["available_heater_capacity_kw"] == pytest.approx(33.0)
    assert data["applied_disruptions"][0]["effective_capacity_kw"] == 0.0
    assert data["applied_disruptions"][0]["resulting_available"] is False


def test_disruption_endpoint_weather_shock():
    scenario = generate_scenario()
    original_temperature = scenario.weather[4].outdoor_temp_c

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "weather_shock",
                    "temperature_drop_c": 5.0,
                    "start_step": 4,
                }
            ],
        ),
    )

    assert response.status_code == 200
    data = response.json()

    assert data["applied_disruptions"][0]["affected_weather_points"] == (
        len(scenario.weather) - 4
    )
    assert data["applied_disruptions"][0]["temperature_drop_c"] == 5.0
    assert scenario.weather[4].outdoor_temp_c == original_temperature


def test_disruption_endpoint_rejects_unknown_resource():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "resource_failure",
                    "resource_id": "H999",
                }
            ],
        ),
    )

    assert response.status_code == 422


def test_disruption_endpoint_rejects_duplicate_resource_disruptions():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "resource_failure",
                    "resource_id": "H001",
                },
                {
                    "disruption_type": "capacity_reduction",
                    "resource_id": "H001",
                    "capacity_reduction_fraction": 0.5,
                },
            ],
        ),
    )

    assert response.status_code == 422


def test_disruption_endpoint_rejects_invalid_weather_step():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "weather_shock",
                    "temperature_drop_c": 5.0,
                    "start_step": len(scenario.weather),
                }
            ],
        ),
    )

    assert response.status_code == 422


def test_disruption_endpoint_rejects_empty_request():
    response = client.post(
        "/api/disruption/simulate",
        json={},
    )

    assert response.status_code == 422


def test_disruption_endpoint_openapi():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/disruption/simulate" in response.json()["paths"]


def test_disruption_reports_building_level_reallocation():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "resource_failure",
                    "resource_id": "H001",
                }
            ],
        ),
    )

    assert response.status_code == 200

    data = response.json()
    reallocation = data["reallocation"]

    assert len(reallocation) == len(scenario.buildings)

    for item in reallocation:
        assert "baseline_allocation_kw" in item
        assert "new_allocation_kw" in item
        assert "allocation_change_kw" in item

        assert item["reallocation_status"] in (
            "increased",
            "decreased",
            "unchanged",
        )

        expected_change = round(
            item["new_allocation_kw"]
            - item["baseline_allocation_kw"],
            4,
        )

        assert item["allocation_change_kw"] == pytest.approx(
            expected_change
        )


def test_disruption_reallocation_matches_total_allocation_change():
    scenario = generate_scenario()

    response = client.post(
        "/api/disruption/simulate",
        json=make_request(
            scenario,
            [
                {
                    "disruption_type": "resource_failure",
                    "resource_id": "H001",
                }
            ],
        ),
    )

    assert response.status_code == 200

    data = response.json()

    total_building_change = sum(
        item["allocation_change_kw"]
        for item in data["reallocation"]
    )

    assert total_building_change == pytest.approx(
        data["impact"]["allocated_power_change_kw"],
        abs=0.0001,
    )
