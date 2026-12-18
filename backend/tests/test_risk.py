import pytest

from fastapi.testclient import TestClient

from app.main import app
from app.data.synthetic_scenario import generate_scenario

from app.engines.risk import (
    calculate_urgency,
    calculate_vulnerability,
    calculate_criticality,
    calculate_exposure,
    classify_risk,
    calculate_risk,
    rank_building_risks,
)


client = TestClient(app)


@pytest.mark.parametrize(
    "hours,horizon,expected",
    [
        (0, 24, 1.0),
        (1.5, 24, 0.75),
        (3, 24, 0.5),
        (6, 24, 0.0),
        (12, 24, 0.0),
        (None, 24, 0.0),
        (None, 3, 0.5),
    ],
)
def test_urgency(hours, horizon, expected):

    assert calculate_urgency(
        hours, horizon
    ) == pytest.approx(expected)


@pytest.mark.parametrize(
    "hours,horizon",
    [
        (-1, 24),
        (25, 24),
        (float("nan"), 24),
        (1, 0),
        (1, float("inf")),
    ],
)
def test_invalid_urgency_inputs(hours, horizon):

    with pytest.raises(ValueError):
        calculate_urgency(hours, horizon)


@pytest.mark.parametrize(
    "score,expected",
    [
        (0, "low"),
        (24.99, "low"),
        (25, "moderate"),
        (49.99, "moderate"),
        (50, "high"),
        (74.99, "high"),
        (75, "critical"),
        (100, "critical"),
    ],
)
def test_risk_classification(score, expected):

    assert classify_risk(score) == expected


@pytest.mark.parametrize(
    "score",
    [-1, 101, float("nan")],
)
def test_invalid_risk_score(score):

    with pytest.raises(ValueError):
        classify_risk(score)


def test_hospital_vulnerability():

    building = generate_scenario().buildings[0]

    assert calculate_vulnerability(
        building
    ) == pytest.approx(80 / 120)


def test_zero_occupant_vulnerability():

    building = generate_scenario().buildings[0]

    building = building.model_copy(
        update={
            "occupants": 0,
            "vulnerable_occupants": 0,
        }
    )

    assert calculate_vulnerability(building) == 0


def test_criticality_normalization():

    building = generate_scenario().buildings[0]

    assert calculate_criticality(building) == 1


def test_criticality_clamping():

    building = generate_scenario().buildings[0]

    building = building.model_copy(
        update={"criticality_weight": 10}
    )

    assert calculate_criticality(building) == 1


def test_population_exposure():

    building = generate_scenario().buildings[0]

    assert calculate_exposure(
        building
    ) == pytest.approx(0.8)


def test_population_exposure_clamping():

    building = generate_scenario().buildings[0]

    building = building.model_copy(
        update={"occupants": 300}
    )

    assert calculate_exposure(building) == 1


def test_hospital_baseline_risk():

    scenario = generate_scenario()

    result = calculate_risk(
        scenario.buildings[0],
        scenario.weather,
        0,
    )

    assert result["risk_score"] == pytest.approx(
        64.7154,
        abs=0.0001,
    )

    assert result["risk_level"] == "high"


def test_risk_score_bounds():

    scenario = generate_scenario()

    for building in scenario.buildings:

        result = calculate_risk(
            building,
            scenario.weather,
        )

        assert 0 <= result["risk_score"] <= 100

        for value in result["components"].values():
            assert 0 <= value <= 1


def test_immediate_action_flag():

    scenario = generate_scenario()

    result = calculate_risk(
        scenario.buildings[5],
        scenario.weather,
    )

    assert result["immediate_action_required"] is True

    assert result["heat_window_hours"] == 0


def test_heating_reduces_hospital_risk():

    scenario = generate_scenario()

    hospital = scenario.buildings[0]

    baseline = calculate_risk(
        hospital,
        scenario.weather,
        0,
    )

    heated = calculate_risk(
        hospital,
        scenario.weather,
        20,
    )

    assert heated["risk_score"] < baseline["risk_score"]


def test_risk_monotonicity():

    scenario = generate_scenario()

    hospital = scenario.buildings[0]

    scores = [
        calculate_risk(
            hospital,
            scenario.weather,
            power,
        )["risk_score"]
        for power in [0, 10, 20, 30, 40, 60]
    ]

    assert scores == sorted(scores, reverse=True)


def test_no_crossing_urgency():

    scenario = generate_scenario()

    result = calculate_risk(
        scenario.buildings[0],
        scenario.weather,
        30,
    )

    assert result["heat_window_hours"] is None

    assert result["components"]["thermal_urgency"] == 0


def test_priority_ranking():

    scenario = generate_scenario()

    results = [
        calculate_risk(building, scenario.weather)
        for building in scenario.buildings
    ]

    ranked = rank_building_risks(results)

    assert [
        result["building_id"]
        for result in ranked
    ] == [
        "B006",
        "B002",
        "B003",
        "B001",
        "B005",
        "B004",
    ]

    assert [
        result["priority_rank"]
        for result in ranked
    ] == [1, 2, 3, 4, 5, 6]


def test_ranking_deterministic_tie_break():

    results = [
        {
            "building_id": "B002",
            "risk_score": 60,
            "immediate_action_required": False,
        },
        {
            "building_id": "B001",
            "risk_score": 60,
            "immediate_action_required": False,
        },
    ]

    ranked = rank_building_risks(results)

    assert ranked[0]["building_id"] == "B001"


def test_ranking_does_not_mutate_inputs():

    results = [
        {
            "building_id": "B001",
            "risk_score": 60,
            "immediate_action_required": False,
        }
    ]

    rank_building_risks(results)

    assert "priority_rank" not in results[0]


def test_risk_endpoint():

    scenario = generate_scenario()

    response = client.post(
        "/api/risk/calculate",
        json={
            "scenario": scenario.model_dump(
                mode="json"
            ),
            "heating_allocations_kw": {},
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["model"] == "weighted_risk_v1"

    assert data["horizon_hours"] == 24

    assert data["total_buildings"] == 6

    assert data["immediate_action_count"] == 1

    assert len(data["results"]) == 6

    assert data["results"][0]["building_id"] == "B006"

    assert data["average_risk_score"] == pytest.approx(
        sum(
            result["risk_score"]
            for result in data["results"]
        ) / 6,
        abs=0.0001,
    )


def test_risk_endpoint_with_heating():

    scenario = generate_scenario()

    response = client.post(
        "/api/risk/calculate",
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

    hospital = next(
        result
        for result in response.json()["results"]
        if result["building_id"] == "B001"
    )

    assert hospital["heat_window_hours"] is None

    assert hospital["risk_score"] == pytest.approx(
        39.6667,
        abs=0.0001,
    )

    assert hospital["risk_level"] == "moderate"


@pytest.mark.parametrize(
    "allocation",
    [
        {"B001": -10},
        {"B001": 1000},
        {"B999": 10},
    ],
)
def test_invalid_risk_allocations(allocation):

    scenario = generate_scenario()

    response = client.post(
        "/api/risk/calculate",
        json={
            "scenario": scenario.model_dump(
                mode="json"
            ),
            "heating_allocations_kw": allocation,
        },
    )

    assert response.status_code == 422


def test_risk_openapi():

    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert (
        "/api/risk/calculate"
        in response.json()["paths"]
    )
