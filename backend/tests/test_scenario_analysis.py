import pytest

from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.data.synthetic_scenario import generate_scenario
from app.services.scenario_analysis import analyze_scenario


client = TestClient(app)


@pytest.fixture
def scenario():
    return generate_scenario()


def test_baseline_analysis(scenario):
    result = analyze_scenario(scenario)

    assert result["scenario_id"] == scenario.scenario_id
    assert result["scenario_version"] == scenario.version
    assert result["horizon_hours"] == 24

    assert len(result["thermal_predictions"]) == 6
    assert len(result["heat_windows"]) == 6
    assert len(result["ranked_risks"]) == 6

    assert result["summary"]["total_buildings"] == 6
    assert result["summary"]["total_heating_power_kw"] == 0
    assert result["summary"]["immediate_action_count"] == 1


def test_heating_improves_hospital_metrics(scenario):
    baseline = analyze_scenario(scenario)

    heated = analyze_scenario(
        scenario,
        {"B001": 20.0},
    )

    before = next(
        r for r in baseline["ranked_risks"]
        if r["building_id"] == "B001"
    )

    after = next(
        r for r in heated["ranked_risks"]
        if r["building_id"] == "B001"
    )

    assert after["risk_score"] < before["risk_score"]
    assert after["heat_window_hours"] > before["heat_window_hours"]

    assert (
        heated["summary"]["average_risk_score"]
        < baseline["summary"]["average_risk_score"]
    )

    assert heated["summary"]["total_heating_power_kw"] == 20


def test_immediate_action_priority(scenario):
    result = analyze_scenario(scenario)

    first = result["ranked_risks"][0]

    assert first["building_id"] == "B006"
    assert first["priority_rank"] == 1
    assert first["immediate_action_required"] is True


def test_deterministic_analysis(scenario):
    first = analyze_scenario(scenario)
    second = analyze_scenario(scenario)

    assert first == second


def test_original_scenario_not_modified(scenario):
    original = scenario.model_dump(mode="json")

    analyze_scenario(
        scenario,
        {"B001": 20.0},
    )

    assert scenario.model_dump(mode="json") == original


def test_empty_allocations_match_default(scenario):
    assert analyze_scenario(scenario, {}) == analyze_scenario(scenario)


@pytest.mark.parametrize(
    "allocations",
    [
        {"B999": 10.0},
        {"B001": -5.0},
        {"B001": 1000.0},
        {"B001": float("inf")},
        {"B001": float("nan")},
    ],
)
def test_invalid_allocations_rejected(scenario, allocations):
    with pytest.raises(ValidationError):
        analyze_scenario(scenario, allocations)


def test_consistent_building_ids(scenario):
    result = analyze_scenario(scenario)

    expected = {
        building.building_id
        for building in scenario.buildings
    }

    for key in (
        "thermal_predictions",
        "heat_windows",
        "ranked_risks",
    ):
        assert {
            item["building_id"]
            for item in result[key]
        } == expected


def test_heat_window_and_risk_consistency(scenario):
    result = analyze_scenario(
        scenario,
        {"B001": 20.0},
    )

    windows = {
        item["building_id"]: item
        for item in result["heat_windows"]
    }

    for risk in result["ranked_risks"]:
        window = windows[risk["building_id"]]

        assert (
            risk["heat_window_hours"]
            == window["heat_window_hours"]
        )

        assert (
            risk["heat_window_status"]
            == window["status"]
        )


def test_summary_average_risk(scenario):
    result = analyze_scenario(scenario)

    expected = round(
        sum(
            item["risk_score"]
            for item in result["ranked_risks"]
        ) / 6,
        4,
    )

    assert result["summary"]["average_risk_score"] == expected


@pytest.mark.parametrize(
    "allocations",
    [
        {},
        {"B001": 20.0},
    ],
)
def test_service_matches_existing_apis(scenario, allocations):
    result = analyze_scenario(scenario, allocations)

    payload = {
        "scenario": scenario.model_dump(mode="json"),
        "heating_allocations_kw": allocations,
    }

    thermal = client.post(
        "/api/thermal/predict",
        json=payload,
    )

    windows = client.post(
        "/api/heat-window/calculate",
        json=payload,
    )

    risks = client.post(
        "/api/risk/calculate",
        json=payload,
    )

    assert thermal.status_code == 200
    assert windows.status_code == 200
    assert risks.status_code == 200

    thermal_api = thermal.json()["predictions"]
    windows_api = windows.json()["results"]
    risks_api = risks.json()["results"]

    for service, api in zip(
        result["thermal_predictions"],
        thermal_api,
        strict=True,
    ):
        assert service["building_id"] == api["building_id"]
        assert service["final_temp_c"] == api["final_temp_c"]
        assert service["heating_demand_kw"] == api["heating_demand_kw"]

    for service, api in zip(
        result["heat_windows"],
        windows_api,
        strict=True,
    ):
        assert service["building_id"] == api["building_id"]
        assert service["heat_window_hours"] == api["heat_window_hours"]
        assert service["status"] == api["status"]

    for service, api in zip(
        result["ranked_risks"],
        risks_api,
        strict=True,
    ):
        assert service["building_id"] == api["building_id"]
        assert service["risk_score"] == api["risk_score"]
        assert service["priority_rank"] == api["priority_rank"]
def test_forecast_timestamps_are_utc_z_format(scenario):
    result = analyze_scenario(scenario)

    for prediction in result["thermal_predictions"]:
        for point in prediction["forecast"]:
            assert point["timestamp"].endswith("Z")
