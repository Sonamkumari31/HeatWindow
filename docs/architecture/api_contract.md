\# HeatWindow — API Contract and Integration Specification



\*\*Project:\*\* HeatWindow

\*\*Document:\*\* API Contract and Integration Specification

\*\*Version:\*\* 1.0

\*\*Status:\*\* Initial Draft — Pending Developer Agreement

\*\*API Prefix:\*\* `/api/v1`



\---



\# 1. Purpose of This Document



This document defines how the different modules of HeatWindow communicate with each other through REST APIs.



It establishes:



\- API endpoints and their responsibilities.

\- Request and response structures.

\- Common data formats and validation conventions.

\- Module ownership and integration boundaries.

\- Optimization and allocation interfaces.

\- Disruption and dynamic reallocation interfaces.

\- Simulation and performance evaluation interfaces.

\- Error handling and API status conventions.



The purpose is to allow Developer A and Developer B to implement their respective modules independently while following the same integration contract.



\*\*Important:\*\* The schemas, endpoint names and example values in this document are proposed specifications. They must be reviewed and agreed upon before implementation.



\# 2. Overall API Architecture



HeatWindow will use a REST API architecture.



All endpoints will use the common prefix:



`/api/v1`



The backend will follow a modular monolith architecture. Each module will have clearly defined responsibilities and interfaces.



\## 2.1 Main Modules



1\. Building Management

2\. Thermal Intelligence

3\. Temperature Prediction

4\. Intervention Window Management

5\. Risk Assessment

6\. Team Management

7\. Team Availability

8\. Optimization Engine

9\. Resource Allocation

10\. Disruption Management

11\. Dynamic Reallocation

12\. Simulation and Scenario Management

13\. Performance Evaluation



\## 2.2 Main Data Flow



Building Information

→ Thermal Modelling

→ Temperature Prediction

→ Intervention Window Calculation

→ Risk Assessment

→ Intervention Task Generation

→ Team and Availability Data

→ Optimization Engine

→ Allocation Plan

→ Disruption Management

→ Dynamic Reallocation

→ Simulation

→ Performance Evaluation



Developer B supplies validated thermal, prediction and risk information.



Developer A consumes this information to perform intervention-task scheduling, team allocation and optimization.



\# 3. Common API Conventions



All modules must follow the same technical conventions.



| Area | Standard |

|---|---|

| API architecture | REST |

| API version | `/api/v1` |

| Data format | JSON |

| Primary identifiers | UUID |

| Timestamps | ISO 8601 with timezone |

| Internal timestamp convention | UTC |

| Temperature | Celsius |

| Initial currency | INR, configurable |

| Scheduling duration | Minutes |

| Team capacity | Team-hours |

| Validation | Pydantic |

| API documentation | OpenAPI |

| Database | PostgreSQL + PostGIS |

| Initial pagination | Limit and offset |



All timestamps must be timezone-aware.



All measurements must have clearly documented units.



Team-hours and person-hours must not be treated as interchangeable.



\# 4. Common Response Structure



All API endpoints should follow a consistent response format.



\## 4.1 Successful Response



Example:



```json

{

&#x20; "success": true,

&#x20; "data": {

&#x20;   "team\_id": "550e8400-e29b-41d4-a716-446655440000",

&#x20;   "team\_name": "Cooling Operations Team A",

&#x20;   "status": "ACTIVE"

&#x20; },

&#x20; "meta": {

&#x20;   "request\_id": "req-001",

&#x20;   "timestamp": "2026-12-18T12:00:00Z"

&#x20; }

}

```



\## 4.2 Error Response



Example:



```json

{

&#x20; "success": false,

&#x20; "error": {

&#x20;   "code": "TEAM\_NOT\_FOUND",

&#x20;   "message": "The requested team does not exist.",

&#x20;   "details": \[]

&#x20; },

&#x20; "meta": {

&#x20;   "request\_id": "req-002",

&#x20;   "timestamp": "2026-12-18T12:00:00Z"

&#x20; }

}

```



\# 5. Thermal Intelligence and Risk Assessment API



\*\*Owner:\*\* Developer B

\*\*Consumer:\*\* Developer A



This API provides the intervention information required by the optimization engine.



\## 5.1 Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/buildings` | Retrieve buildings |

| GET | `/buildings/{id}` | Retrieve building details |

| GET | `/buildings/{id}/thermal` | Retrieve thermal information |

| GET | `/buildings/{id}/risk` | Retrieve risk assessment |

| GET | `/intervention-tasks` | Retrieve optimization-ready intervention tasks |



\## 5.2 Intervention Categories



HeatWindow will initially support three intervention categories:



\- `ACTIVE\_COOLING`

\- `PASSIVE\_HEAT\_MITIGATION`

\- `THERMAL\_INSPECTION`



The intervention model should allow future categories to be introduced.



\## 5.3 Intervention Task Structure



Each intervention task represents a specific piece of work required at a building.



Example:



```json

{

&#x20; "task\_id": "task-001",

&#x20; "building\_id": "building-001",

&#x20; "intervention\_type": "ACTIVE\_COOLING",

&#x20; "description": "Deploy temporary cooling support",

&#x20; "risk": {

&#x20;   "assessment\_id": "risk-001",

&#x20;   "risk\_score": 85,

&#x20;   "risk\_level": "CRITICAL",

&#x20;   "assessed\_at": "2026-12-18T08:00:00Z"

&#x20; },

&#x20; "thermal\_conditions": {

&#x20;   "predicted\_temperature\_c": 38.5,

&#x20;   "thermal\_load": 0.87,

&#x20;   "thermal\_load\_unit": "NORMALIZED\_INDEX",

&#x20;   "forecast\_time": "2026-12-18T12:00:00Z"

&#x20; },

&#x20; "scheduling": {

&#x20;   "eligible\_windows": \[

&#x20;     {

&#x20;       "start": "2026-12-18T09:00:00Z",

&#x20;       "end": "2026-12-18T15:00:00Z"

&#x20;     }

&#x20;   ],

&#x20;   "estimated\_effort\_team\_hours": 4,

&#x20;   "estimated\_duration\_minutes": 240

&#x20; },

&#x20; "requirements": {

&#x20;   "required\_skills": \[

&#x20;     "COOLING\_INSTALLATION",

&#x20;     "ELECTRICAL\_SAFETY"

&#x20;   ],

&#x20;   "equipment\_requirements": \[

&#x20;     "PORTABLE\_COOLER"

&#x20;   ]

&#x20; },

&#x20; "status": "PENDING",

&#x20; "data\_version": "1.0"

}

```



All values are illustrative.



\## 5.4 Validation Rules



\- Task and building identifiers must be valid UUIDs.

\- Every task must reference an existing building.

\- Intervention types must use recognized identifiers.

\- Risk scores must follow an agreed scoring scale.

\- Risk levels must use standardized identifiers.

\- Thermal measurements must specify their units or scales.

\- Eligible scheduling windows must have valid start and end timestamps.

\- Estimated effort and duration must be greater than zero.

\- Required skills must use standardized identifiers.

\- Every task must have a traceable data version or assessment reference.



\*\*Important:\*\* Thermal load and risk score are separate measurements. Developer B must document the thermal-load scale.



Risk severity must not automatically be treated as the final optimization priority. Developer A will calculate allocation priority using the agreed optimization policy.



\# 6. Team Management and Availability API



\*\*Owner:\*\* Developer A



This API manages the primary assignable resources of HeatWindow: intervention teams.



\## 6.1 Team Management Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/teams` | Register a team |

| GET | `/teams` | List teams |

| GET | `/teams/{team\_id}` | Retrieve team details |

| PATCH | `/teams/{team\_id}` | Update team information |

| GET | `/teams/{team\_id}/skills` | Retrieve team skills |

| PUT | `/teams/{team\_id}/skills` | Update team skills |

| GET | `/teams/{team\_id}/availability` | Retrieve availability |

| PUT | `/teams/{team\_id}/availability` | Update availability |

| GET | `/teams/{team\_id}/shifts` | Retrieve shifts |



\## 6.2 Standard Team Skills



Initial skill identifiers:



\- `COOLING\_INSTALLATION`

\- `ELECTRICAL\_SAFETY`

\- `INSULATION`

\- `ROOFING`

\- `SHADING\_INSTALLATION`

\- `THERMAL\_INSPECTION`

\- `THERMAL\_MEASUREMENT`



Teams can possess multiple skills.



\## 6.3 Team Structure



Example:



```json

{

&#x20; "team\_id": "team-001",

&#x20; "team\_name": "Cooling Operations Team A",

&#x20; "status": "ACTIVE",

&#x20; "capacity": {

&#x20;   "value": 8,

&#x20;   "unit": "TEAM\_HOURS\_PER\_SHIFT"

&#x20; },

&#x20; "skills": \[

&#x20;   "COOLING\_INSTALLATION",

&#x20;   "ELECTRICAL\_SAFETY"

&#x20; ],

&#x20; "base\_location": {

&#x20;   "latitude": 25.5941,

&#x20;   "longitude": 85.1376

&#x20; }

}

```



\## 6.4 Availability Structure



Example:



```json

{

&#x20; "team\_id": "team-001",

&#x20; "availability": \[

&#x20;   {

&#x20;     "start": "2026-12-18T09:00:00Z",

&#x20;     "end": "2026-12-18T17:00:00Z",

&#x20;     "status": "AVAILABLE"

&#x20;   }

&#x20; ]

}

```



Availability must distinguish between:



\- Available

\- Unavailable

\- Temporarily reserved

\- Already assigned



\## 6.5 Team Allocation Constraints



The optimization engine must respect:



1\. Team skill compatibility.

2\. Team availability.

3\. Individual team capacity.

4\. Shift schedules and breaks.

5\. No conflicting simultaneous assignments.

6\. Active operational status.

7\. Travel-time feasibility when enabled.



Team-hours will be the initial common capacity unit.



\# 7. Optimization and Resource Allocation API



\*\*Owner:\*\* Developer A



This is the central API of the optimization system.



It receives intervention tasks and team information and generates allocation plans.



\## 7.1 Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/optimization/runs` | Start an optimization run |

| GET | `/optimization/runs` | List optimization runs |

| GET | `/optimization/runs/{run\_id}` | Retrieve run details |

| POST | `/optimization/runs/{run\_id}/cancel` | Cancel a running optimization |

| GET | `/allocations/{plan\_id}` | Retrieve allocation plan |

| GET | `/allocations/{plan\_id}/assignments` | Retrieve assignments |

| GET | `/allocations/{plan\_id}/summary` | Retrieve allocation summary |



\## 7.2 Optimization Request



Example:



```json

{

&#x20; "planning\_horizon": {

&#x20;   "start": "2026-12-18T00:00:00Z",

&#x20;   "end": "2026-12-21T00:00:00Z",

&#x20;   "period\_minutes": 480

&#x20; },

&#x20; "input\_references": {

&#x20;   "task\_set\_id": "task-set-001",

&#x20;   "team\_set\_id": "team-set-001"

&#x20; },

&#x20; "objective": {

&#x20;   "priority\_weight": 0.50,

&#x20;   "operational\_cost\_weight": 0.20,

&#x20;   "unmet\_demand\_weight": 0.30

&#x20; },

&#x20; "constraints": {

&#x20;   "respect\_team\_skills": true,

&#x20;   "respect\_team\_availability": true,

&#x20;   "respect\_intervention\_windows": true,

&#x20;   "prevent\_overlapping\_assignments": true,

&#x20;   "allow\_unassigned\_tasks": true

&#x20; },

&#x20; "solver\_configuration": {

&#x20;   "time\_limit\_seconds": 60,

&#x20;   "optimality\_gap": 0.05

&#x20; }

}

```



The objective weights and solver parameters are provisional. Their mathematical meanings will be finalized in Phase 2.



Input references should identify immutable data snapshots so that an optimization run can be reproduced.



\## 7.3 Optimization Processing



The engine will perform:



1\. Input validation.

2\. Eligibility filtering.

3\. Priority calculation.

4\. Optimization model construction.

5\. Solver execution.

6\. Solution validation.

7\. Allocation plan generation.

8\. Result persistence.



\## 7.4 Allocation Plan Structure



Example:



```json

{

&#x20; "plan\_id": "plan-001",

&#x20; "run\_id": "run-001",

&#x20; "version": 1,

&#x20; "status": "DRAFT",

&#x20; "planning\_horizon": {

&#x20;   "start": "2026-12-18T00:00:00Z",

&#x20;   "end": "2026-12-21T00:00:00Z"

&#x20; },

&#x20; "assignments": \[

&#x20;   {

&#x20;     "assignment\_id": "assignment-001",

&#x20;     "task\_id": "task-001",

&#x20;     "building\_id": "building-001",

&#x20;     "team\_id": "team-001",

&#x20;     "period": 1,

&#x20;     "scheduled\_start": "2026-12-18T09:00:00Z",

&#x20;     "scheduled\_end": "2026-12-18T13:00:00Z",

&#x20;     "status": "PROPOSED"

&#x20;   }

&#x20; ],

&#x20; "unassigned\_tasks": \[]

}

```



\## 7.5 Optimization Results



The response should provide:



\- Optimization run ID.

\- Solver status.

\- Allocation plan ID.

\- Assignments.

\- Unassigned tasks and reasons.

\- Objective value.

\- Solver runtime.

\- Optimality gap, when available.

\- Team utilization.

\- Operational cost, when available.



\## 7.6 Solver Statuses



| Status | Meaning |

|---|---|

| OPTIMAL | Optimal solution proven |

| FEASIBLE | Valid solution found, optimality not proven |

| INFEASIBLE | No solution satisfies the hard constraints |

| UNKNOWN | No conclusive result |

| TIME\_LIMIT | Solver stopped at its time limit |



A mathematically infeasible result is not automatically an API server failure.



\## 7.7 Allocation Plan Versioning



Every new allocation plan must preserve its history.



Example:



Plan V1 → Disruption → Reallocation → Plan V2



The new plan must reference its parent plan where applicable.



The system must never silently overwrite an earlier allocation plan.



\# 8. Disruption and Dynamic Reallocation API



\*\*Owner:\*\* Developer A

\*\*Thermal and risk support:\*\* Developer B



This API allows HeatWindow to respond to changing operational conditions.



\## 8.1 Supported Disruption Types



\- `RESOURCE\_UNAVAILABLE`

\- `RESOURCE\_CAPACITY\_REDUCED`

\- `BUILDING\_RISK\_CHANGED`

\- `THERMAL\_CONDITION\_CHANGED`

\- `INTERVENTION\_WINDOW\_CHANGED`

\- `BUILDING\_ACCESS\_RESTRICTED`

\- `NEW\_INTERVENTION\_DEMAND`

\- `INTERVENTION\_CANCELLED`



\## 8.2 Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/disruptions` | Register disruption |

| GET | `/disruptions` | List disruptions |

| GET | `/disruptions/{id}` | Retrieve disruption |

| PATCH | `/disruptions/{id}` | Update disruption status |

| GET | `/disruptions/{id}/impact` | Analyze disruption impact |

| POST | `/reallocation/runs` | Start reallocation |

| GET | `/reallocation/runs/{id}` | Retrieve reallocation status |

| GET | `/reallocation/runs/{id}/changes` | Retrieve assignment changes |



\## 8.3 Disruption Request



Example:



```json

{

&#x20; "type": "RESOURCE\_UNAVAILABLE",

&#x20; "severity": "HIGH",

&#x20; "affected\_entity": {

&#x20;   "entity\_type": "TEAM",

&#x20;   "entity\_id": "team-001"

&#x20; },

&#x20; "occurred\_at": "2026-12-18T10:00:00Z",

&#x20; "effective\_from": "2026-12-18T10:00:00Z",

&#x20; "expected\_end": "2026-12-19T00:00:00Z",

&#x20; "description": "Team unavailable for operational deployment",

&#x20; "source": "OPERATOR"

}

```



The server should generate the disruption ID and derive the reporting user's identity from authentication.



\## 8.4 Reallocation Request



Example:



```json

{

&#x20; "source\_plan\_id": "plan-001",

&#x20; "disruption\_ids": \[

&#x20;   "disruption-001"

&#x20; ],

&#x20; "strategy": "MINIMIZE\_CHANGES",

&#x20; "planning\_horizon": {

&#x20;   "start": "2026-12-18T10:00:00Z",

&#x20;   "end": "2026-12-21T00:00:00Z"

&#x20; },

&#x20; "constraints": {

&#x20;   "preserve\_completed\_assignments": true,

&#x20;   "preserve\_in\_progress\_assignments": true,

&#x20;   "respect\_team\_skills": true,

&#x20;   "respect\_team\_availability": true,

&#x20;   "respect\_intervention\_windows": true,

&#x20;   "allow\_unassigned\_tasks": true

&#x20; }

}

```



\## 8.5 Reallocation Strategies



\- `MINIMIZE\_CHANGES`

\- `MAXIMIZE\_PRIORITY\_COVERAGE`

\- `MINIMIZE\_COST`

\- `BALANCED`



These strategies must eventually be supported by mathematically defined objectives.



\## 8.6 Operational Rules



\- Completed assignments must never be automatically reassigned.

\- In-progress assignments should be preserved unless an explicit operational or safety rule requires otherwise.

\- Unaffected assignments should remain unchanged where feasible.

\- Every reassignment must have an explanation.

\- Unavailable teams must never be assigned.

\- Capacity and intervention-window constraints must be respected.

\- Unassigned tasks must remain visible with reasons.

\- Every reallocation must preserve its source plan and disruption references.

\- Concurrent reallocation requests must not silently overwrite each other.



When building thermal conditions change, Developer B supplies updated thermal and risk information. Developer A performs the resulting allocation analysis and re-optimization.



\# 9. Simulation and Scenario Management API



\*\*Owner:\*\* Developer A

\*\*Thermal scenario support:\*\* Developer B



Simulation allows users to test hypothetical conditions without modifying the live allocation plan.



\## 9.1 Scenario Categories



1\. `RESOURCE\_AVAILABILITY`

2\. `THERMAL\_CONDITION`

3\. `RISK\_ESCALATION`

4\. `OPERATIONAL\_DISRUPTION`

5\. `INTERVENTION\_STRATEGY`

6\. `OPTIMIZATION\_POLICY`



\## 9.2 Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/scenarios` | Create scenario |

| GET | `/scenarios` | List scenarios |

| GET | `/scenarios/{id}` | Retrieve scenario |

| PATCH | `/scenarios/{id}` | Update draft scenario |

| DELETE | `/scenarios/{id}` | Delete unused draft |

| POST | `/simulations/runs` | Execute simulation |

| GET | `/simulations/runs` | List simulation runs |

| GET | `/simulations/runs/{id}` | Retrieve simulation status |

| GET | `/simulations/runs/{id}/results` | Retrieve results |

| GET | `/simulations/runs/{id}/comparison` | Compare against baseline |



\## 9.3 Scenario Creation Request



Example:



```json

{

&#x20; "name": "Reduced Team Availability",

&#x20; "description": "Evaluate allocation performance with reduced team capacity.",

&#x20; "scenario\_type": "RESOURCE\_AVAILABILITY",

&#x20; "baseline\_plan\_id": "plan-001",

&#x20; "changes": \[

&#x20;   {

&#x20;     "change\_type": "REDUCE\_TEAM\_CAPACITY",

&#x20;     "target\_type": "TEAM",

&#x20;     "target\_id": "team-001",

&#x20;     "parameters": {

&#x20;       "reduction\_percentage": 30

&#x20;     }

&#x20;   }

&#x20; ]

}

```



\## 9.4 Simulation Execution Request



Example:



```json

{

&#x20; "scenario\_id": "scenario-001",

&#x20; "baseline\_plan\_id": "plan-001",

&#x20; "execution\_configuration": {

&#x20;   "recompute\_optimization": true,

&#x20;   "compare\_with\_baseline": true,

&#x20;   "include\_unassigned\_tasks": true

&#x20; },

&#x20; "metrics": \[

&#x20;   "TASK\_COVERAGE",

&#x20;   "TEAM\_UTILIZATION",

&#x20;   "OPERATIONAL\_COST",

&#x20;   "AVERAGE\_COMPLETION\_TIME",

&#x20;   "PRIORITY\_COVERAGE"

&#x20; ]

}

```



\## 9.5 Simulation Metrics



\- Task coverage.

\- Priority coverage.

\- Team utilization.

\- Operational cost.

\- Unassigned tasks.

\- Completion time.

\- Schedule stability.

\- Risk coverage.



Predicted thermal improvement must be distinguished from observed thermal improvement.



Simulation must operate on isolated scenario data and must not modify live team availability, original observations or active allocation plans.



\# 10. Performance Evaluation API



\*\*Owner:\*\* Developer A

\*\*Thermal and risk evaluation support:\*\* Developer B



This module measures allocation quality and operational performance.



\## 10.1 Evaluation Levels



1\. Allocation evaluation.

2\. Comparative evaluation.

3\. Operational evaluation.



\## 10.2 Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/evaluations/runs` | Start evaluation |

| GET | `/evaluations/runs` | List evaluations |

| GET | `/evaluations/runs/{id}` | Retrieve evaluation |

| GET | `/evaluations/runs/{id}/metrics` | Retrieve metrics |

| POST | `/evaluations/comparisons` | Compare multiple plans |

| GET | `/evaluations/comparisons/{id}` | Retrieve comparison |

| GET | `/allocations/{id}/performance` | Retrieve plan performance |



Assignment execution records will also need dedicated endpoints, coordinated with the assignment lifecycle and incident modules.



\## 10.3 Evaluation Metrics



\### Allocation Effectiveness



\- Task coverage.

\- Priority coverage.

\- Unassigned task rate.

\- Critical task coverage.



\### Resource Efficiency



\- Team utilization.

\- Workload balance.

\- Capacity utilization.

\- Idle capacity.



\### Operational Efficiency



\- Estimated operational cost.

\- Actual operational cost.

\- Average completion time.

\- Schedule delay.

\- Reassignment count.

\- Schedule stability.



\### Thermal and Risk Effectiveness



\- Priority-weighted risk coverage.

\- Critical-risk buildings addressed.

\- Predicted thermal improvement.

\- Observed temperature change.

\- Risk-score change after intervention.



\### Optimization Quality



\- Solver status.

\- Solver runtime.

\- Objective value.

\- Optimality gap.

\- Hard constraint violations.



\## 10.4 Evaluation Request



Example:



```json

{

&#x20; "plan\_id": "plan-001",

&#x20; "evaluation\_type": "ALLOCATION",

&#x20; "evaluation\_scope": {

&#x20;   "include\_resource\_efficiency": true,

&#x20;   "include\_priority\_coverage": true,

&#x20;   "include\_operational\_cost": true,

&#x20;   "include\_solver\_quality": true,

&#x20;   "include\_thermal\_outcomes": false

&#x20; },

&#x20; "metric\_configuration": {

&#x20;   "currency": "INR",

&#x20;   "temperature\_unit": "CELSIUS",

&#x20;   "time\_unit": "HOURS"

&#x20; }

}

```



\## 10.5 Evaluation Rules



\- Unassigned tasks must never be counted as completed.

\- Predicted and observed thermal outcomes must be separate.

\- Utilization must use available capacity over the same planning horizon.

\- Comparisons must use consistent metric definitions.

\- Missing data must be reported explicitly.

\- Estimated and actual costs must remain separate.

\- Evaluation records must preserve their input references and metric-definition versions.



\# 11. Common Status Conventions



\## 11.1 Background Execution Status



Used by optimization, reallocation, simulation and evaluation.



| Status | Meaning |

|---|---|

| QUEUED | Waiting to execute |

| RUNNING | Currently executing |

| COMPLETED | Finished successfully |

| FAILED | Execution failed |

| CANCELLED | Cancelled |

| INFEASIBLE | No feasible optimization solution |



`INFEASIBLE` is a solver outcome, not automatically an application error.



\## 11.2 Allocation Plan Status



| Status | Meaning |

|---|---|

| DRAFT | Generated but not reviewed |

| IN\_REVIEW | Awaiting approval |

| APPROVED | Approved |

| ACTIVE | Currently operational |

| SUPERSEDED | Replaced by a newer plan |

| CANCELLED | Cancelled |



\## 11.3 Assignment Status



| Status | Meaning |

|---|---|

| PROPOSED | Suggested by optimizer |

| SCHEDULED | Included in a plan |

| CONFIRMED | Accepted for execution |

| IN\_PROGRESS | Work started |

| COMPLETED | Work finished |

| DISRUPTED | Execution affected |

| CANCELLED | Assignment cancelled |



Unassigned tasks must be represented separately, with an appropriate reason.



\# 12. Error Handling



The API will use standard HTTP status codes.



| HTTP Status | Meaning |

|---|---|

| 200 | Successful request |

| 201 | Resource created |

| 202 | Request accepted for background execution |

| 204 | Successful request with no response body |

| 400 | Invalid request |

| 401 | Authentication required |

| 403 | Insufficient permissions |

| 404 | Resource not found |

| 409 | Conflicting or outdated data |

| 422 | Input validation error |

| 500 | Internal server error |

| 503 | Required service unavailable |



Long-running optimization, simulation and evaluation operations should generally use an asynchronous execution pattern:



1\. Client submits a request.

2\. Backend validates the request.

3\. Backend creates a queued execution record.

4\. Backend returns HTTP 202 with the run ID.

5\. Background processing executes the operation.

6\. Client retrieves the result using the run ID.



\# 13. Authentication and Authorization



The API should support role-based access control.



Proposed roles:



| Role | Access |

|---|---|

| Administrator | Full system management |

| Operations Manager | Teams, plans, approvals and disruptions |

| Analyst | Thermal data, simulation and evaluation |

| Viewer | Read-only access |



Authorization must be enforced by the backend.



Frontend visibility restrictions alone are not sufficient security.



The authenticated user's identity should be derived from the authentication system, not trusted from arbitrary request fields.



\# 14. Data Consistency and Versioning



The following rules apply across the entire platform.



1\. Use UUIDs for primary entity identifiers.

2\. Use consistent identifiers across APIs and database records.

3\. Preserve immutable optimization input snapshots.

4\. Preserve historical allocation plans.

5\. Preserve simulation inputs and results.

6\. Version important thermal and risk assessments.

7\. Record the source data used by every optimization run.

8\. Record the source plan used by every reallocation run.

9\. Prevent concurrent updates from silently overwriting plans.

10\. Maintain a shared database migration history.

11\. Document API changes in OpenAPI.

12\. Use idempotency keys for operations where duplicate submissions could cause problems.



\# 15. Developer Ownership and Integration Responsibilities



| Module | Developer A | Developer B |

|---|---|---|

| Building Management | Integration | Primary |

| Thermal Modelling | Integration | Primary |

| Temperature Prediction | Integration | Primary |

| Intervention Windows | Consumer | Primary |

| Risk Assessment | Consumer | Primary |

| Intervention Task Generation | Consumer | Primary |

| Team Management | Primary | Integration |

| Team Availability | Primary | Integration |

| Optimization | Primary | Integration |

| Resource Allocation | Primary | Integration |

| Disruption Management | Primary | Thermal/risk support |

| Dynamic Reallocation | Primary | Thermal/risk support |

| Simulation | Primary | Thermal scenario support |

| Performance Evaluation | Primary | Thermal/risk evaluation support |

| Shared API Contracts | Shared | Shared |

| Integration Testing | Shared | Shared |



\# 16. Pending Technical Decisions



The following decisions must be finalized before full implementation:



1\. Final UUID and entity naming conventions.

2\. Final intervention-task schema.

3\. Exact risk-score scale and risk-level thresholds.

4\. Thermal-load measurement and units.

5\. Final team capacity model.

6\. Final availability and shift representation.

7\. Objective-function definitions and weights.

8\. Solver configuration and time-limit policy.

9\. Exact assignment and plan lifecycle.

10\. Final reallocation strategies.

11\. Simulation metric definitions.

12\. Evaluation metric formulas.

13\. Authentication implementation.

14\. Background worker implementation.

15\. Pagination and filtering conventions.

16\. Final OpenAPI specification.

17\. Shared database schema and migration ownership.



\# 17. OpenAPI and Implementation Plan



Once both developers approve this document, the next implementation steps are:



1\. Finalize shared API schemas.

2\. Define Pydantic request and response models.

3\. Create the OpenAPI specification.

4\. Implement the API routers in FastAPI.

5\. Implement service-layer interfaces.

6\. Connect API services to database repositories.

7\. Write unit tests for individual modules.

8\. Write API integration tests.

9\. Test Developer A and Developer B module integration.

10\. Validate the complete OBSERVE → DECIDE → ACT workflow.



\# 18. Document Status



\*\*Phase:\*\* 1.3 — API Architecture



\*\*Status:\*\* Initial consolidated API contract drafted.



\*\*Completed design areas:\*\*



\- Thermal Intelligence and Risk Assessment API.

\- Team Management and Availability API.

\- Optimization and Resource Allocation API.

\- Disruption and Dynamic Reallocation API.

\- Simulation and Scenario Management API.

\- Performance Evaluation API.

\- Consolidated API conventions and integration responsibilities.



\*\*Still pending:\*\*



\- Developer B review and agreement.

\- Final database schema agreement.

\- Final field and validation definitions.

\- OpenAPI specification generation.

\- API implementation.

\- Integration testing.



This document describes the intended API architecture. It does not mean that the endpoints or backend functionality have already been implemented.



\*\*Next Phase:\*\* Phase 2 — Mathematical Formulation of the Optimization Engine.
