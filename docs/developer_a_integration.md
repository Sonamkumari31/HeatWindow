# HeatWindow - Developer A Integration Guide

## Backend Intelligence Status

Developer B: Kunjana Panthy

Current feature branch: feature/heat-window-risk

All 117 backend tests pass locally.

Integration into the shared integration branch
is pending pull request review.

## Backend Setup

From the repository root:

    cd backend
    conda create -n heatwindow python=3.12 -y
    conda activate heatwindow
    python -m pip install -r requirements.txt
    python -m uvicorn app.main:app --reload

If the environment already exists, skip its creation.

Backend URL:

    http://127.0.0.1:8000

Swagger documentation:

    http://127.0.0.1:8000/docs

## Available API Endpoints

GET /api/health
GET /api/scenario
POST /api/thermal/predict
POST /api/heat-window/calculate
POST /api/risk/calculate

## Python Engine Imports

    from app.engines.thermal import predict_temperature
    from app.engines.thermal import calculate_heating_demand
    from app.engines.heat_window import calculate_heat_window
    from app.engines.risk import calculate_risk
    from app.engines.risk import rank_building_risks

## Example Usage

    from app.data.synthetic_scenario import generate_scenario
    from app.engines.risk import calculate_risk
    from app.engines.risk import rank_building_risks

    scenario = generate_scenario()

    results = [
        calculate_risk(building, scenario.weather, 0)
        for building in scenario.buildings
    ]

    ranked = rank_building_risks(results)

## Optimization Workflow

1. Receive a validated scenario snapshot.
2. Calculate baseline Heat Windows and risk.
3. Determine feasible resource allocations.
4. Convert resource allocations into delivered
   thermal heating power per building.
5. Recalculate thermal forecasts and Heat Windows.
6. Recalculate risk scores.
7. Evaluate intervention benefits.
8. Return allocation decisions and explanations.

## Important Constraints

- Generator capacity represents electrical power.
- Heater capacity represents delivered thermal power.
- Electrical and thermal capacities must not be
  added without a defined conversion model.
- Building heating power must not exceed capacity.
- Resource availability must be respected.
- Resource energy budgets must be enforced.
- Heat Window null means no crossing within horizon.
- Heat Window zero means initially at or below threshold.
- Risk ranking is not itself an allocation decision.
- Match all results using building_id.

## Risk Model Considerations

The weighted risk model is a proposed MVP heuristic.

Thermal urgency reaches zero beyond six hours.

An initially below-threshold building retains its
immediate-action flag under the current model.

The optimizer should consider predicted recovery,
temperature deficits and Heat Window improvement,
not only changes in risk score.

## Frontend Integration

Example requests and responses are available in:

    docs/examples/

The full current API specification is available in:

    docs/examples/openapi.json

Shared API contracts are available in:

    docs/api_contracts.md

## Coordination Required

Both developers must agree on:

- Generator and heater compatibility.
- Electrical-to-thermal conversion efficiency.
- Resource energy consumption.
- Allocation optimization objective.
- Disruption scenario representation.
- Evaluation metrics.
- Risk model weights and priority rules.

All emergency scenarios and safety thresholds
are synthetic prototype assumptions.
