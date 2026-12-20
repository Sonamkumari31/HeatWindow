
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario


client = TestClient(app)


def test_optimization_endpoint_returns_success():
    scenario = generate_scenario()

    response = client.post(
        "/api/optimization/optimize",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["scenario_id"] == scenario.scenario_id
    assert len(data["building_results"]) == 6
    assert len(data["allocations_kw"]) == 6


def test_optimization_endpoint_respects_heater_capacity():
    scenario = generate_scenario()

    response = client.post(
        "/api/optimization/optimize",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_allocated_kw"] <= (
        data["available_heater_capacity_kw"]
    )

    assert data["total_allocated_kw"] == pytest.approx(53.0)


def test_optimization_endpoint_prioritizes_immediate_action():
    scenario = generate_scenario()

    response = client.post(
        "/api/optimization/optimize",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    results = response.json()["building_results"]

    assert results[0]["building_id"] == "B006"
    assert results[0]["priority_rank"] == 1
    assert results[0]["immediate_action_required"] is True


def test_optimization_endpoint_reports_unmet_demand():
    scenario = generate_scenario()

    response = client.post(
        "/api/optimization/optimize",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["unmet_demand_kw"] == pytest.approx(
        data["total_demand_kw"] - data["total_allocated_kw"]
    )


def test_optimization_endpoint_excludes_unavailable_heaters():
    scenario = generate_scenario()

    resources = [
        resource.model_copy(update={"available": False})
        if resource.resource_id == "H001"
        else resource
        for resource in scenario.resources
    ]

    scenario = scenario.model_copy(
        update={"resources": resources}
    )

    response = client.post(
        "/api/optimization/optimize",
        json={
            "scenario": scenario.model_dump(mode="json"),
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["available_heater_capacity_kw"] == pytest.approx(33.0)
    assert data["total_allocated_kw"] <= 33.0


def test_optimization_endpoint_rejects_invalid_request():
    response = client.post(
        "/api/optimization/optimize",
        json={},
    )

    assert response.status_code == 422


def test_optimization_endpoint_openapi():
    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert (
        "/api/optimization/optimize"
        in response.json()["paths"]
    )
