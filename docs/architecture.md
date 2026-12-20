# HeatWindow - System Architecture

## 1. Project Overview

HeatWindow is an emergency thermal intelligence and
resource allocation decision-support prototype.

It predicts indoor temperature degradation during
winter power outages and supports prioritization of
limited emergency heating resources.

## 2. Architecture

Frontend:
- React
- Vite
- Interactive emergency dashboard
- Scenario visualization
- Thermal forecast visualization
- Allocation and disruption controls

Backend:
- Python 3.12
- FastAPI
- Pydantic
- Stateless scenario snapshots
- Modular computational engines

## 3. Backend Modules

### Scenario Module

Generates reproducible synthetic emergency scenarios
containing buildings, generators, heaters and weather.

### Thermal Intelligence Module

Uses a first-order RC thermal model to predict indoor
temperatures and calculate steady-state heating demand.

### Heat Window Module

Planned: estimates time until a building reaches its
configured minimum temperature threshold.

### Risk Intelligence Module

Planned: combines thermal urgency, vulnerability and
building criticality into a prioritization score.

### Optimization Module

Planned: allocates limited resources subject to
resource availability and operational constraints.

### Disruption Module

Planned: modifies scenario snapshots to simulate
resource failures and changing emergency conditions.

### Evaluation Module

Planned: compares allocation strategies using
defined emergency performance metrics.

## 4. Data Flow

Scenario generation
    -> Thermal prediction
    -> Heat Window calculation
    -> Risk assessment
    -> Resource optimization
    -> Updated thermal prediction
    -> Dashboard visualization

Disruption events generate updated scenario snapshots
and trigger recalculation and reallocation.

## 5. Developer Ownership

Developer B - Kunjana Panthy:
- Backend infrastructure
- Scenario generation
- Thermal intelligence
- Heat Window calculation
- Risk intelligence
- Backend deployment

Developer A - Sonam Kumari:
- Decision intelligence
- Resource optimization
- Disruption simulation
- Dynamic reallocation
- Evaluation
- Frontend development

Both developers:
- API contracts
- Integration
- Testing
- Security
- Documentation
- Final release

## 6. Development Workflow

Feature branches -> Integration branch -> Main branch

Shared API changes require coordination between
both developers.

## 7. Current Implementation Status

Implemented:
- FastAPI foundation
- Health endpoint
- Shared scenario schemas
- Synthetic emergency scenario
- Scenario API
- RC thermal prediction engine
- Thermal prediction API
- 47 passing automated tests

Pending:
- Heat Window calculation
- Risk assessment
- Optimization integration
- Disruption and reallocation
- Evaluation
- Production deployment
- Final validation

## 8. Limitations

HeatWindow is currently a synthetic-data prototype.

Thermal parameters, vulnerability weights and
temperature thresholds require real-world calibration
and domain validation before operational use.

It must not be treated as a validated emergency
safety or medical decision system.


## Phase 2 Implementation Update

### Completed Intelligence Components

Developer B has implemented and locally tested:

- Synthetic scenario generation.
- First-order RC thermal prediction.
- Heat Window threshold-crossing calculation.
- Weighted building risk scoring.
- Deterministic emergency priority ranking.

### Backend Module Structure

backend/app/engines/
    thermal.py
    heat_window.py
    risk.py

backend/app/schemas/
    building.py
    resource.py
    weather.py
    scenario.py
    thermal.py
    heat_window.py
    risk.py

backend/app/api/
    scenario.py
    thermal.py
    heat_window.py
    risk.py

### Intelligence Data Flow

1. Generate or receive a validated scenario snapshot.
2. Predict indoor temperatures using the RC model.
3. Estimate the first temperature threshold crossing.
4. Calculate normalized risk components.
5. Calculate weighted building risk scores.
6. Rank buildings by immediate action and risk.
7. Pass intelligence to the allocation optimizer.
8. Evaluate proposed allocations using updated forecasts.
9. Return results to the emergency dashboard.

### Implemented API Endpoints

- GET /api/health
- GET /api/scenario
- POST /api/thermal/predict
- POST /api/heat-window/calculate
- POST /api/risk/calculate

### Automated Testing

Phase 2 local regression results:

| Module | Passing Tests |
|---|---:|
| Backend foundation | 4 |
| Scenario intelligence | 19 |
| Thermal intelligence | 24 |
| Heat Window intelligence | 26 |
| Risk intelligence | 44 |
| Total | 117 |

All 117 tests passed in a combined local regression run.

One Starlette TestClient dependency deprecation
warning remains pending compatibility review.

### Integration Responsibilities

Developer B maintains the thermal, Heat Window
and risk intelligence modules.

Developer A consumes these modules for resource
optimization, disruption simulation, dynamic
reallocation, evaluation and frontend visualization.

Both developers coordinate API contracts,
resource constraints, integration testing and
deployment.

### Pending Integration

- Thermal feature pull request and review.
- Phase 2 feature pull request and review.
- Joint approval of risk scoring parameters.
- Generator and heater compatibility constraints.
- Resource energy budget enforcement.
- Optimization and disruption integration.
- Security hardening and cloud deployment.

### Prototype Limitations

The scenario and thermal parameters are synthetic.

Heat Window calculations use approximate threshold
interpolation. Risk scores use heuristic weights.

The intelligence modules evaluate delivered thermal
power but do not determine whether that power is
physically available from emergency resources.

The prototype is not a validated emergency
response or medical safety system.

## Backend Orchestration and Operational Readiness

The scenario analysis service combines existing
thermal prediction, Heat Window calculation and
risk ranking engines through a reusable internal
Python interface.

Decision intelligence modules can use this service
to evaluate candidate heating allocations without
duplicating the underlying intelligence models.

Operational safeguards include:

- Environment-based configuration.
- Explicit production CORS validation.
- Request body size protection.
- Scenario computational limits.
- Structured JSON request logging.
- Unique request identifiers.
- Non-root Docker execution.
- Automated CI and container validation.

Cloud deployment and final decision intelligence
integration remain pending.
