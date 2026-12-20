# HeatWindow - Shared API Contracts

Status: Draft - pending approval by both developers

## 1. Developer Ownership

Developer B - Kunjana:
- Backend infrastructure
- Scenario generation
- Thermal prediction
- Heat Window calculation
- Risk assessment
- Backend deployment

Developer A - Sonam:
- Optimization
- Resource allocation
- Disruption simulation
- Dynamic reallocation
- Evaluation
- Frontend development

## 2. Shared Technical Standards

- Python: 3.12
- Backend: FastAPI
- Frontend: React + Vite
- Backend port: 8000
- Frontend port: 5173
- Temperature: Celsius
- Power: kW
- Energy: kWh
- Thermal resistance: K/kW
- Thermal capacitance: kWh/K
- Time duration: hours
- Timestamps: ISO 8601 UTC
- Prediction horizon: 24 hours
- Prediction interval: 15 minutes
- Risk score: 0 to 100
- State management: Stateless scenario snapshots

## 3. Synthetic Scenario

- 6 buildings
- 3 generators
- 4 portable heaters

Building IDs: B001 to B006
Generator IDs: G001 to G003
Heater IDs: H001 to H004

## 4. Building Fields

- building_id: string
- name: string
- building_type: string
- occupants: integer
- vulnerable_occupants: integer
- indoor_temp_c: float
- min_safe_temp_c: float
- thermal_resistance_k_per_kw: float
- thermal_capacitance_kwh_per_k: float
- max_heating_power_kw: float
- criticality_weight: float

## 5. Resource Fields

- resource_id: string
- resource_type: generator or heater
- capacity_kw: float
- available: boolean
- remaining_energy_kwh: float or null

Generator capacity represents electrical power.
Heater capacity represents delivered thermal power.
Electrical-to-thermal conversion and compatibility
rules must be agreed before allocation.

## 6. Weather Fields

- timestamp: ISO 8601 UTC
- outdoor_temp_c: float

## 7. Scenario Fields

- scenario_id: string
- version: integer
- timestamp: ISO 8601 UTC
- buildings: array
- resources: array
- weather: array

## 8. API Endpoints

Developer B:
GET /api/health
GET /api/scenario
POST /api/thermal/predict
POST /api/heat-window/calculate
POST /api/risk/calculate

Developer A:
POST /api/allocation/optimize
POST /api/simulation/disruption
POST /api/simulation/reallocate
POST /api/evaluation/compare

## 9. Integration Rules

- All modules use shared Pydantic schemas.
- Building and resource IDs must remain consistent.
- API contract changes require communication.
- Disruptions produce updated scenario snapshots.
- Thermal and risk predictions are recalculated
  before dynamic reallocation.
- No hidden mutable global scenario state.
- Synthetic data must be identified as synthetic.

## 10. Pending Joint Decisions

- Exact request and response schemas
- Generator and heater compatibility
- Resource assignment constraints
- Fuel and energy consumption model
- Risk score formula
- Optimization objective function
- Evaluation metrics
- Heat Window threshold assumptions

## 11. Thermal Prediction API

Endpoint: POST /api/thermal/predict

### Request

- scenario: Scenario object
- heating_allocations_kw: dictionary mapping building IDs
  to delivered thermal power in kW

Example heating allocation:

{
  "B001": 40,
  "B002": 20
}

Buildings omitted from the allocation receive zero heating.

### Response

- scenario_id: string
- scenario_version: integer
- horizon_hours: float
- model: first_order_rc
- predictions: array of building thermal predictions

Each building prediction contains:

- building_id: string
- name: string
- initial_temp_c: float
- final_temp_c: float
- min_safe_temp_c: float
- heating_power_kw: float
- heating_demand_kw: float
- forecast: array of temperature points

Each forecast point contains:

- timestamp: ISO 8601 UTC
- elapsed_hours: float
- indoor_temp_c: float
- outdoor_temp_c: float

### Validation

- Unknown building IDs are rejected.
- Negative heating allocations are rejected.
- Allocations above building heating capacity are rejected.
- Non-finite numeric inputs are rejected by the shared
  numeric schemas and thermal request schema.
- Weather must start at the scenario timestamp.
- At least two weather points are required.
- Invalid requests return HTTP 422 for covered validation
  cases.

### Model Assumptions

- First-order resistance-capacitance thermal model.
- Analytical solution for each weather interval.
- Constant outdoor temperature within each interval.
- Constant delivered heating power during the forecast.
- Heating demand is steady-state maintenance power at
  the initial outdoor temperature.
- No resource depletion or generator compatibility
  enforcement within the thermal engine.
- No explicit solar gains or occupant-generated heat.
- All demonstration parameters are synthetic.

### Integration

The optimization engine may call the thermal engine
directly or use the thermal prediction API.

Resource feasibility must be enforced by the allocation
engine before treating an allocation as operationally
feasible.

The thermal engine evaluates temperature behavior.
It does not determine whether sufficient resources exist
to deliver the requested heating power.


## 12. Heat Window Intelligence API

### Endpoint

POST /api/heat-window/calculate

Owner: Developer B

### Request

The request uses the same structure as ThermalRequest:

- scenario: Complete validated Scenario snapshot.
- heating_allocations_kw: Mapping of building IDs
  to delivered thermal heating power in kW.

Missing building allocations default to zero.

### Response

Top-level fields:

| Field | Type |
|---|---|
| scenario_id | string |
| scenario_version | integer |
| horizon_hours | number |
| method | string |
| results | array of BuildingHeatWindow |

The method is linear_interpolation.

Each BuildingHeatWindow contains:

| Field | Type |
|---|---|
| building_id | string |
| name | string |
| initial_temp_c | number |
| min_safe_temp_c | number |
| heating_power_kw | number |
| heat_window_hours | number or null |
| crossing_timestamp | UTC datetime or null |
| horizon_hours | number |
| status | string |

### Heat Window Status

- already_unsafe: Initial temperature is at or below
  the configured threshold. Heat Window equals zero.
- threshold_crossed: First threshold crossing occurs
  during the prediction horizon.
- safe_within_horizon: No threshold crossing occurs
  during the prediction horizon.

When no crossing occurs, heat_window_hours and
crossing_timestamp are null.

Null must not be interpreted as zero.

### Calculation Method

The engine uses the first-order RC thermal forecast
and estimates the first threshold crossing using
linear interpolation between consecutive forecast points.

The forecast uses rounded temperatures, so the
crossing time is an approximation.

### Validation

The endpoint inherits ThermalRequest validation.

Invalid building IDs, negative heating allocations,
excessive building heating power and invalid weather
inputs are rejected with HTTP 422.

### Integration Notes

- Results follow scenario building order.
- All timestamps use UTC.
- Heat Window measures the first threshold crossing.
- It does not measure recovery time or cumulative
  exposure below the threshold.
- Resource availability and energy feasibility are
  handled by the allocation engine.
- Thresholds are synthetic prototype assumptions,
  not certified medical safety limits.


## 13. Risk Intelligence API

### Endpoint

POST /api/risk/calculate

Owner: Developer B

Model version: weighted_risk_v1

### Request

The request inherits ThermalRequest:

- scenario: Complete validated Scenario snapshot.
- heating_allocations_kw: Building-level delivered
  thermal heating power in kW.

### Response

| Field | Type |
|---|---|
| scenario_id | string |
| scenario_version | integer |
| horizon_hours | number |
| model | string |
| total_buildings | integer |
| immediate_action_count | integer |
| average_risk_score | number |
| results | array of BuildingRisk |

Each BuildingRisk contains:

| Field | Type |
|---|---|
| building_id | string |
| name | string |
| occupants | integer |
| vulnerable_occupants | integer |
| initial_temp_c | number |
| min_safe_temp_c | number |
| heating_power_kw | number |
| heat_window_hours | number or null |
| heat_window_status | string |
| horizon_hours | number |
| risk_score | number |
| risk_level | string |
| immediate_action_required | boolean |
| priority_rank | integer |
| components | object |

Risk components:

- thermal_urgency
- vulnerability
- criticality
- population_exposure

All components are normalized between zero and one.

### Risk Formula

Risk = 100 * (0.50*U + 0.25*V + 0.15*C + 0.10*P)

Where:

U = clamp(1 - HeatWindowHours / 6, 0, 1)

V = vulnerable_occupants / occupants

C = clamp(criticality_weight / 5, 0, 1)

P = clamp(occupants / 150, 0, 1)

Vulnerability equals zero for an empty building.

When Heat Window is null, the forecast horizon
is used as the effective crossing-time lower bound.

### Model Parameters

| Parameter | Value |
|---|---|
| Thermal urgency weight | 0.50 |
| Vulnerability weight | 0.25 |
| Criticality weight | 0.15 |
| Population exposure weight | 0.10 |
| Urgency reference window | 6 hours |
| Reference population | 150 |
| Reference criticality | 5 |

### Risk Categories

- low: 0 <= score < 25
- moderate: 25 <= score < 50
- high: 50 <= score < 75
- critical: 75 <= score <= 100

### Priority Ranking

Results are sorted by:

1. Immediate action required, true first.
2. Risk score, descending.
3. Building ID, ascending.

Priority ranks begin at one.

A building initially at or below its configured
threshold receives the immediate-action flag.

### Aggregation

average_risk_score is the arithmetic mean of
building risk scores, not a population-weighted mean.

Risk scores are rounded to four decimal places.
Normalized components are rounded to six decimals.

### Optimization Integration

The allocation engine may import:

- app.engines.risk.calculate_risk
- app.engines.risk.rank_building_risks
- app.engines.heat_window.calculate_heat_window
- app.engines.thermal.predict_temperature

Direct Python imports are preferred for backend
optimization loops.

Risk scores alone must not determine allocations.
The optimizer should also consider Heat Window,
thermal recovery, resource constraints and
marginal heating benefits.

Results must be matched using building_id,
not array position.

### Limitations

- The risk formula is a proposed MVP heuristic.
- Model parameters require joint developer approval.
- Risk scores are not probabilities of injury or death.
- Thermal urgency saturates beyond six hours.
- Immediate-action flags describe initial conditions,
  not predicted recovery.
- Heating feasibility is not enforced by this API.
- This model is not validated for real-world
  emergency or medical decision-making.

## Scenario Computational Limits

The backend introduces the following proposed MVP
validation constraints:

- Maximum 100 buildings.
- Maximum 200 resources.
- Maximum 673 weather forecast points.
- Maximum forecast horizon of 168 hours.

Invalid scenario inputs are rejected during validation.

The default HTTP request body limit is 2 MiB.
Oversized request bodies receive HTTP 413.

Handled API responses include a server-generated
X-Request-ID header for request correlation.

Existing thermal, Heat Window and risk response
structures remain unchanged.

These constraints should be reviewed jointly before
final integration.
