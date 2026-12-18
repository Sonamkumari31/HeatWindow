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
