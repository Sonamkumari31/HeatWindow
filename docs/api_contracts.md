# HeatWindow – Shared API Contracts



**Status:** Integrated technical reference

**Release baseline:** `5d2f51ae1ba092b94c40ec2415ec38c480170813`



This document describes implemented backend API contracts, shared data conventions and proposed integration designs. Proposed capabilities must not be interpreted as proof of implementation or production deployment. For exact current endpoint schemas, consult the backend OpenAPI specification.



## 1. Developer Ownership



**Backend implementation – Kunjana Panthy**



- Backend infrastructure and API implementation

- Scenario generation and validation

- Thermal prediction

- Heat Window calculation

- Risk assessment

- Incident and other backend API functionality

- Assessment report generation and S3-compatible storage integration

- Backend deployment configuration



**Frontend and integration – Developer A**



- React frontend implementation

- Frontend-to-backend integration

- Dashboard and application workflows

- Frontend validation and production build

- Integration testing

- Documentation, demonstration and submission preparation



Feature ownership does not imply that every proposed capability in this document is implemented.



## 2. Shared Technical Standards



| Standard | Value |

|---|---|

| Python | 3.12 |

| Backend | FastAPI |

| Frontend | React + Vite |

| Backend development port | 8000 |

| Frontend development port | 5173 |

| Temperature | Celsius |

| Power | kW |

| Energy | kWh |

| Thermal resistance | K/kW |

| Thermal capacitance | kWh/K |

| Time duration | Hours |

| Timestamps | ISO 8601 UTC |

| Default prediction horizon | 24 hours |

| Default prediction interval | 15 minutes |

| Risk score | 0 to 100 |

| Scenario handling | Stateless scenario snapshots |



Actual request limits and validation constraints are enforced by the backend schemas and application configuration.



## 3. Synthetic Scenario



The demonstration scenario contains:



- 6 buildings

- 3 generators

- 4 portable heaters



Identifiers:



- Building IDs: `B001` to `B006`

- Generator IDs: `G001` to `G003`

- Heater IDs: `H001` to `H004`



These are synthetic demonstration entities, not verified real-world infrastructure.



## 4. Building Fields



The shared building model uses the following conceptual fields:



| Field | Type |

|---|---|

| `building_id` | string |

| `name` | string |

| `building_type` | string |

| `occupants` | integer |

| `vulnerable_occupants` | integer |

| `indoor_temp_c` | float |

| `min_safe_temp_c` | float |

| `thermal_resistance_k_per_kw` | float |

| `thermal_capacitance_kwh_per_k` | float |

| `max_heating_power_kw` | float |

| `criticality_weight` | float |



Refer to the backend OpenAPI specification and Pydantic schemas for exact field requirements and validation rules.



## 5. Resource Fields



The conceptual resource model includes:



| Field | Type |

|---|---|

| `resource_id` | string |

| `resource_type` | generator or heater |

| `capacity_kw` | float |

| `available` | boolean |

| `remaining_energy_kwh` | float or null |



Important engineering distinction:



- Generator capacity represents electrical power.

- Heater capacity represents delivered thermal power.

- Electrical and thermal capacities must not be added directly without a defined conversion model.

- Generator-to-heater compatibility must be established before resource allocation can be treated as operationally feasible.



The presence of resource fields does not establish that a fully validated resource-allocation optimizer is implemented.



## 6. Weather Fields



| Field | Type |

|---|---|

| `timestamp` | ISO 8601 UTC |

| `outdoor_temp_c` | float |



Weather observations and forecasts used in the demonstration are synthetic.



## 7. Scenario Fields



The conceptual scenario structure contains:



| Field | Type |

|---|---|

| `scenario_id` | string |

| `version` | integer |

| `timestamp` | ISO 8601 UTC |

| `buildings` | array |

| `resources` | array |

| `weather` | array |



A scenario snapshot provides the input context for thermal, Heat Window and risk analysis.



## 8. API Endpoint Status



The following core endpoints are implemented in the integrated backend:



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/api/health` | Backend health check |

| GET | `/api/scenario` | Retrieve the demonstration scenario |

| POST | `/api/thermal/predict` | Calculate building thermal forecasts |

| POST | `/api/heat-window/calculate` | Calculate Heat Window results |

| POST | `/api/risk/calculate` | Calculate and rank building risks |

| POST | `/api/reports/assessment` | Generate and store an assessment report |



The backend also contains other application functionality, including incident, scheduling, optimization and disruption-related workflows. Consult the current OpenAPI specification for exact implemented paths, methods and schemas.



The following paths appeared in earlier design discussions but must not be assumed to be implemented API endpoints without confirmation from the current OpenAPI specification:



- `/api/allocation/optimize`

- `/api/simulation/disruption`

- `/api/simulation/reallocate`

- `/api/evaluation/compare`



The frontend contains corresponding application workflows and interfaces, but their presence does not establish that every underlying optimization or allocation capability is fully implemented and validated.



## 9. Integration Rules



- Use consistent building and resource identifiers across modules.

- API contract changes should be communicated between developers.

- Match prediction and risk results using `building_id`, not array position.

- Identify synthetic data clearly.

- Treat scenario inputs as explicit snapshots rather than relying on hidden mutable global scenario state.

- Recalculate thermal forecasts, Heat Windows and risk when a changed scenario or heating allocation requires updated analysis.

- Enforce resource feasibility before describing a heating allocation as operationally feasible.

- Keep electrical power and delivered thermal power conceptually separate.

- Use the backend OpenAPI specification as the current reference for implemented API schemas.



## 10. Shared Engineering Decisions and Future Work



The following areas require further implementation, validation or agreement where applicable:



- Generator and heater compatibility.

- Electrical-to-thermal conversion efficiency.

- Resource assignment constraints.

- Fuel and energy consumption models.

- Feasibility-aware allocation objectives.

- Disruption scenario representation and validation.

- Evaluation metrics for intervention effectiveness.

- Validation of risk model weights and priority rules.

- Realistic operational datasets and safety-threshold validation.



The risk formula documented below describes the current MVP risk model; its presence does not mean the model has been validated for real-world emergency use.



## 11. Thermal Prediction API



### Endpoint



`POST /api/thermal/predict`



### Request



The request uses a validated thermal request containing:



- `scenario`: Scenario object.

- `heating_allocations_kw`: Dictionary mapping building IDs to delivered thermal heating power in kW.



Example heating allocation:



```json

{

&#x20; "B001": 40,

&#x20; "B002": 20

}

```



Buildings omitted from the allocation receive zero heating.



### Response



The response contains:



| Field | Type |

|---|---|

| `scenario_id` | string |

| `scenario_version` | integer |

| `horizon_hours` | float |

| `model` | string |

| `predictions` | array of building thermal predictions |



Each building prediction contains:



| Field | Type |

|---|---|

| `building_id` | string |

| `name` | string |

| `initial_temp_c` | float |

| `final_temp_c` | float |

| `min_safe_temp_c` | float |

| `heating_power_kw` | float |

| `heating_demand_kw` | float |

| `forecast` | array of temperature points |



Each forecast point contains:



- `timestamp`: ISO 8601 UTC

- `elapsed_hours`: float

- `indoor_temp_c`: float

- `outdoor_temp_c`: float



### Validation



The thermal request validation includes:



- Unknown building IDs are rejected.

- Negative heating allocations are rejected.

- Allocations above building heating capacity are rejected.

- Non-finite numeric inputs are rejected by the relevant schemas.

- Weather must start at the scenario timestamp.

- At least two weather points are required.

- Covered invalid requests return HTTP 422.



### Model Assumptions



- First-order resistance-capacitance thermal model.

- Analytical solution for each weather interval.

- Constant outdoor temperature within each interval.

- Constant delivered heating power during the forecast.

- Heating demand represents steady-state maintenance power at the initial outdoor temperature.

- No resource depletion or generator compatibility enforcement within the thermal engine.

- No explicit solar gains or occupant-generated heat.

- Demonstration parameters are synthetic.



### Integration



The thermal engine evaluates building temperature behaviour. It does not determine whether sufficient resources exist to deliver a requested heating allocation.



Resource feasibility must be enforced separately before an allocation is treated as operationally feasible.



## 12. Heat Window Intelligence API



### Endpoint



`POST /api/heat-window/calculate`



### Owner



Backend implementation – Kunjana Panthy.



### Request



The request uses the same general structure as `ThermalRequest`:



- `scenario`: Complete validated Scenario snapshot.

- `heating_allocations_kw`: Mapping of building IDs to delivered thermal heating power in kW.



Missing building allocations default to zero.



### Response



Top-level fields:



| Field | Type |

|---|---|

| `scenario_id` | string |

| `scenario_version` | integer |

| `horizon_hours` | number |

| `method` | string |

| `results` | array of `BuildingHeatWindow` |



The calculation method is `linear_interpolation`.



Each `BuildingHeatWindow` contains:



| Field | Type |

|---|---|

| `building_id` | string |

| `name` | string |

| `initial_temp_c` | number |

| `min_safe_temp_c` | number |

| `heating_power_kw` | number |

| `heat_window_hours` | number or null |

| `crossing_timestamp` | UTC datetime or null |

| `horizon_hours` | number |

| `status` | string |



### Heat Window Status



- `already_unsafe`: Initial temperature is at or below the configured threshold. Heat Window equals zero.

- `threshold_crossed`: First threshold crossing occurs during the prediction horizon.

- `safe_within_horizon`: No threshold crossing occurs during the prediction horizon.



When no crossing occurs, `heat_window_hours` and `crossing_timestamp` are null.



**Null must not be interpreted as zero.**



### Calculation Method



The engine uses the first-order RC thermal forecast and estimates the first threshold crossing using linear interpolation between consecutive forecast points.



The forecast uses rounded temperatures, so the crossing time is an approximation.



### Validation



The endpoint inherits `ThermalRequest` validation.



Invalid building IDs, negative heating allocations, excessive building heating power and invalid weather inputs are rejected with HTTP 422 for covered validation cases.



### Integration Notes



- Results follow scenario building order.

- All timestamps use UTC.

- Heat Window measures the first threshold crossing.

- It does not measure recovery time or cumulative exposure below the threshold.

- Resource availability and energy feasibility are separate from the thermal and Heat Window calculations.

- Thresholds are synthetic prototype assumptions, not certified medical safety limits.



## 13. Risk Intelligence API



### Endpoint



`POST /api/risk/calculate`



### Owner



Backend implementation – Kunjana Panthy.



### Model Version



`weighted_risk_v1`



### Request



The request inherits the general `ThermalRequest` structure:



- `scenario`: Complete validated Scenario snapshot.

- `heating_allocations_kw`: Building-level delivered thermal heating power in kW.



### Response



| Field | Type |

|---|---|

| `scenario_id` | string |

| `scenario_version` | integer |

| `horizon_hours` | number |

| `model` | string |

| `total_buildings` | integer |

| `immediate_action_count` | integer |

| `average_risk_score` | number |

| `results` | array of `BuildingRisk` |



Each `BuildingRisk` contains:



| Field | Type |

|---|---|

| `building_id` | string |

| `name` | string |

| `occupants` | integer |

| `vulnerable_occupants` | integer |

| `initial_temp_c` | number |

| `min_safe_temp_c` | number |

| `heating_power_kw` | number |

| `heat_window_hours` | number or null |

| `heat_window_status` | string |

| `horizon_hours` | number |

| `risk_score` | number |

| `risk_level` | string |

| `immediate_action_required` | boolean |

| `priority_rank` | integer |

| `components` | object |



### Risk Components



- `thermal_urgency`

- `vulnerability`

- `criticality`

- `population_exposure`



All components are normalized between zero and one.



### Risk Formula



The current MVP weighted risk formula is:



\\\[

Risk = 100 \\times (0.50U + 0.25V + 0.15C + 0.10P)

\\]



Where:



- \\(U = clamp(1 - HeatWindowHours / 6, 0, 1)\\)

- \\(V = vulnerable\\_occupants / occupants\\)

- \\(C = clamp(criticality\\_weight / 5, 0, 1)\\)

- \\(P = clamp(occupants / 150, 0, 1)\\)



Vulnerability equals zero for an empty building.



When Heat Window is null, the forecast horizon is used as the effective crossing-time lower bound.



### Model Parameters



| Parameter | Value |

|---|---:|

| Thermal urgency weight | 0.50 |

| Vulnerability weight | 0.25 |

| Criticality weight | 0.15 |

| Population exposure weight | 0.10 |

| Urgency reference window | 6 hours |

| Reference population | 150 |

| Reference criticality | 5 |



### Risk Categories



- `low`: 0 ≤ score < 25

- `moderate`: 25 ≤ score < 50

- `high`: 50 ≤ score < 75

- `critical`: 75 ≤ score ≤ 100



### Priority Ranking



Results are sorted by:



1\. Immediate action required, true first.

2\. Risk score, descending.

3\. Building ID, ascending.



Priority ranks begin at one.



A building initially at or below its configured threshold receives the immediate-action flag.



### Aggregation



- `average_risk_score` is the arithmetic mean of building risk scores, not a population-weighted mean.

- Risk scores are rounded to four decimal places.

- Normalized components are rounded to six decimal places.



### Optimization Integration



The allocation engine may use the following backend functions:



- `app.engines.risk.calculate_risk`

- `app.engines.risk.rank_building_risks`

- `app.engines.heat_window.calculate_heat_window`

- `app.engines.thermal.predict_temperature`



Direct Python imports are preferred for backend optimization loops.



Risk scores alone must not determine resource allocations. A feasibility-aware optimizer should also consider Heat Window, thermal recovery, resource constraints and marginal heating benefits.



Results must be matched using `building_id`, not array position.



### Limitations



- The risk formula is an MVP heuristic.

- Model parameters require further validation.

- Risk scores are not probabilities of injury or death.

- Thermal urgency saturates beyond six hours.

- Immediate-action flags describe initial conditions, not predicted recovery.

- Heating feasibility is not enforced by this API.

- The model is not validated for real-world emergency or medical decision-making.



## 14. Assessment Report Storage API



### Endpoint



`POST /api/reports/assessment`



### Status



Implemented and verified using LocalStack S3-compatible local emulation.



### Request



The endpoint accepts a validated thermal request containing:



- `scenario`: Complete validated Scenario object.

- `heating_allocations_kw`: Mapping of building IDs to delivered thermal power in kW.



### Processing



The endpoint:



1\. Validates storage configuration.

2\. Validates the submitted scenario request.

3\. Runs scenario analysis.

4\. Generates a JSON thermal-risk assessment report.

5\. Uploads the report to the configured S3-compatible object storage.

6\. Returns report metadata.



### Successful Response



HTTP status: `201 Created`



Response fields:



| Field | Type |

|---|---|

| `status` | string |

| `report_id` | string |

| `scenario_id` | string |

| `generated_at` | UTC datetime |

| `bucket` | string |

| `object_key` | string |

| `content_type` | string |



The stored report includes:



- Report ID

- Report type

- Report version

- Generation timestamp

- Heating allocations

- Scenario assessment results



### Object Key



Reports use the following object-key format:



`assessments/{report_id}.json`



### Storage Configuration



| Variable | Purpose |

|---|---|

| `HEATWINDOW_S3_ENABLED` | Enables or disables report storage |

| `HEATWINDOW_S3_ENDPOINT_URL` | S3-compatible endpoint URL |

| `HEATWINDOW_S3_BUCKET` | Destination bucket |

| `HEATWINDOW_S3_REGION` | Storage region |

| `AWS_ACCESS_KEY_ID` | Storage access key |

| `AWS_SECRET_ACCESS_KEY` | Storage secret key |



### LocalStack Verification



The verified local configuration uses:



- Endpoint: `http://localhost:4566`

- Bucket: `heatwindow-reports`

- Region: `us-east-1`

- Local test credentials: `test`



When the backend runs inside Docker, the LocalStack endpoint is:



`http://host.docker.internal:4566`



The end-to-end test verified:



- Backend Docker container startup and health check.

- Scenario retrieval.

- Assessment report generation.

- HTTP 201 response.

- Report upload to the LocalStack bucket.

- Object listing and download.

- Successful parsing of the downloaded JSON report.

- Six thermal predictions, six Heat Window results and six ranked building risks.



This verifies local S3-compatible storage integration.



**Important limitation:** The current backend storage configuration explicitly restricts endpoint hostnames to supported local endpoints, including LocalStack. Direct connection to an actual Amazon S3 cloud endpoint is not implemented in this release.



The endpoint supports report creation and upload. A report retrieval API endpoint is not currently provided.



## 15. Scenario Computational Limits



The backend applies the following scenario validation constraints:



| Parameter | Limit |

|---|---:|

| Maximum buildings | 100 |

| Maximum resources | 200 |

| Maximum weather forecast points | 673 |

| Maximum forecast horizon | 168 hours |

| Default HTTP request body limit | 2 MiB |



Invalid scenario inputs are rejected during validation.



Oversized request bodies receive HTTP 413.



Handled API responses include a server-generated `X-Request-ID` header for request correlation.



These are engineering safeguards, not evidence of production load-testing capacity.



## 16. Integration and Deployment Status



The final integration baseline is:



`5d2f51ae1ba092b94c40ec2415ec38c480170813`



The baseline includes the backend assessment report storage implementation from commit:



`44fa0e4dc8a0fa94756275755e66ab361015a9e2`



Frontend linting and production build have passed on the integration baseline.



The backend owner reported 262 automated tests passing, including 10 S3-specific tests. The final release checkout should be independently revalidated before publishing the final test report.



LocalStack verification demonstrates local S3-compatible storage, not actual AWS cloud deployment.



The following remain outside the verified production implementation:



- Actual AWS cloud deployment.

- Direct production Amazon S3 integration.

- Production frontend hosting through S3 and CloudFront.

- Persistent production database deployment.

- Production load testing.

- Comprehensive authentication and rate limiting.

- Fully validated automated resource allocation and feasibility optimization.



HeatWindow is a synthetic-data decision-support prototype. It is not a validated emergency safety, medical or operational control system.



## 17. Reference Documentation



- Backend OpenAPI specification: `/openapi.json`

- Interactive API documentation: `/docs`

- API examples: `docs/examples/`

- Backend deployment guide: `docs/backend_deployment.md`

- Developer integration guide: `docs/developer_a_integration.md`

- Frontend setup and build instructions: `frontend/README.md`

- Frontend architecture: `frontend/docs/architecture/`
