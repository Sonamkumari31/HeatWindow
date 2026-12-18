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
