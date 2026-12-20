\# HeatWindow — System Architecture



\*\*Project:\*\* HeatWindow

\*\*Document:\*\* System Architecture

\*\*Version:\*\* 1.0

\*\*Status:\*\* Initial Architecture Specification



\---



\## 1. Project Overview



HeatWindow is a decision-support and resource optimization platform designed to transform building-level thermal information into operational decisions.



The system processes building conditions, temperature observations, future temperature predictions, intervention windows and thermal risk assessments to determine how available intervention teams should be allocated across buildings and operational periods.



The primary objective is to support effective planning, resource allocation, disruption management and operational decision-making.



The overall system follows three major stages:



\### 1.1 OBSERVE — Understand Building Conditions



This stage collects and processes building-level information.



It includes:



\- Building information and geographical location.

\- Thermal observations.

\- Thermal modelling.

\- Temperature predictions.

\- Intervention windows.

\- Risk assessment.



\### 1.2 DECIDE — Determine Operational Decisions



This stage uses the information produced during OBSERVE to determine the best operational decisions.



It includes:



\- Priority preparation.

\- Multi-period optimization.

\- Resource allocation.

\- Team scheduling.

\- Scenario simulation.

\- Performance evaluation.



\### 1.3 ACT — Manage Operational Activities



This stage manages actual operational activities and responds to unexpected changes.



It includes:



\- Team assignments.

\- Disruption management.

\- Dynamic reallocation.

\- Incident management.

\- Operational recovery.



\---



\## 2. Architecture Decisions



The following foundational architecture decisions have been established for HeatWindow.



| Decision | Selected Approach |

|---|---|

| Backend architecture | Modular Monolith |

| Resource allocation model | Multi-period scheduling |

| Primary assignable resources | Intervention teams |

| Backend framework | Python + FastAPI (proposed) |

| Database | PostgreSQL + PostGIS (proposed) |

| Frontend | React + TypeScript (proposed) |

| API communication | REST APIs (proposed) |



\### 2.1 Modular Monolith



HeatWindow will use a modular monolithic backend rather than a microservices architecture.



A modular monolith is a single backend application divided internally into independent modules, each responsible for a specific part of the system.



This approach is suitable because:



\- The project has two developers.

\- The system contains several interconnected algorithms.

\- Modules need to communicate frequently.

\- Development, testing and deployment can remain manageable.

\- Responsibilities can be separated without introducing the complexity of independently deployed services.



Each module will maintain its own business logic, validation and service interfaces.



\### 2.2 Multi-Period Resource Allocation



HeatWindow will support resource allocation across multiple operational periods.



The system must determine:



\- Which team should perform an intervention.

\- Which building requires the intervention.

\- When the intervention should take place.

\- Whether the team is available during that period.

\- Whether the team has sufficient capacity and the required skills.

\- Whether the intervention fits within the building's eligible intervention window.



The initial scope is multi-period scheduling rather than a full vehicle-routing problem.



Travel-time feasibility may be considered where required, without initially implementing complex route optimization.



\### 2.3 Intervention Teams as Primary Resources



Intervention teams will be the primary assignable resources.



Each team may have the following attributes:



\- Team ID.

\- Team name.

\- Capacity.

\- Skills.

\- Availability.

\- Location.

\- Operational status.

\- Shift schedule.

\- Operational cost.



Team capacity and intervention demand must use compatible, clearly defined units, such as team-hours or standardized workload units.



\---



\## 3. Overall System Architecture



HeatWindow will be organized into a frontend layer, an API layer, a modular backend layer and a shared data layer.



\### 3.1 Frontend Layer — Developer A



The frontend provides the interface through which operators interact with HeatWindow.



Its responsibilities include:



\- Displaying building information.

\- Showing geographical building locations.

\- Displaying thermal conditions and risk information.

\- Presenting optimization results.

\- Displaying team schedules and assignments.

\- Showing disruptions and revised allocation plans.

\- Presenting simulation and performance results.

\- Providing operational dashboards and visualizations.



Proposed technologies:



\- React.

\- TypeScript.

\- Vite.

\- SWR.

\- MapLibre GL JS.

\- Three.js / React Three Fiber, if required.



\### 3.2 Backend Layer — Modular Monolith



The backend contains the core business logic and computational modules.



It is divided into three responsibility groups.



\*\*OBSERVE — Developer B\*\*



\- Building Management.

\- Thermal Modelling.

\- Temperature Prediction.

\- Intervention Windows.

\- Risk Assessment.



\*\*DECIDE — Developer A\*\*



\- Priority Preparation.

\- Optimization Engine.

\- Multi-period Optimization.

\- Resource Allocation.

\- Team Scheduling.

\- Simulation Engine.

\- Performance Evaluation.



\*\*ACT — Shared Responsibilities\*\*



\- Disruption Management.

\- Dynamic Reallocation.

\- Incident Management.



\### 3.3 API Layer



The API layer provides communication between the frontend and backend and exposes the required functionality through REST endpoints.



It is responsible for:



\- Receiving requests.

\- Validating input data.

\- Calling the appropriate backend services.

\- Returning structured responses.

\- Handling errors.

\- Maintaining consistent communication between modules.



\### 3.4 Data Layer



PostgreSQL with PostGIS is proposed as the primary database.



PostgreSQL will store operational information and relationships.



PostGIS will support geographical information and spatial queries involving building locations.



Redis may be introduced later if caching or background-processing requirements justify it.



\---



\## 4. System Modules and Responsibilities



The following table defines the main system modules and their responsibilities.



| Module | Responsibility | Owner |

|---|---|---|

| Building Management | Stores building attributes and locations | Developer B |

| Thermal Modelling | Estimates indoor thermal conditions | Developer B |

| Temperature Prediction | Predicts future temperature | Developer B |

| Intervention Windows | Identifies suitable intervention periods | Developer B |

| Risk Assessment | Calculates thermal risk | Developer B |

| Optimization Engine | Determines the best allocation | Developer A |

| Resource Allocation | Assigns intervention teams to buildings | Developer A |

| Disruption Management | Detects and records operational changes | Shared |

| Dynamic Reallocation | Reassigns teams after disruptions | Developer A |

| Simulation Engine | Runs alternative operational scenarios | Developer A |

| Performance Evaluation | Measures and compares outcomes | Developer A |

| Incident Management | Tracks operational incidents | Shared |



Developer A and Developer B must coordinate through clearly defined interfaces.



\---



\## 5. Data Flow Architecture



The system transforms building-level thermal information into operational resource allocation decisions.



The general workflow is:



1\. \*\*Building Registration:\*\* A building is registered with its attributes and geographical location.

2\. \*\*Thermal Modelling:\*\* The thermal modelling module estimates indoor thermal conditions.

3\. \*\*Temperature Prediction:\*\* The prediction module estimates future thermal conditions.

4\. \*\*Intervention Windows:\*\* Suitable intervention periods are identified.

5\. \*\*Risk Assessment:\*\* The risk module calculates the building's thermal risk.

6\. \*\*Optimization:\*\* The optimization engine receives validated operational requirements, risk information, intervention windows and available team resources.

7\. \*\*Resource Allocation:\*\* The allocation module assigns intervention teams across buildings and operational periods.

8\. \*\*Disruption Management:\*\* Operational disruptions are recorded when unexpected changes occur.

9\. \*\*Dynamic Reallocation:\*\* The reallocation module evaluates existing assignments and generates a revised allocation plan.

10\. \*\*Simulation:\*\* Alternative operational scenarios are evaluated.

11\. \*\*Performance Evaluation:\*\* The system measures and compares operational outcomes.



\### 5.1 Developer Responsibility Boundary



Developer B is responsible for producing building-level thermal information, temperature predictions, intervention windows and risk assessments.



Developer A is responsible for using these validated outputs to make resource allocation and scheduling decisions.



The optimization engine must not independently calculate thermal predictions or risk scores.



Similarly, the thermal modelling module must not determine which intervention teams should be assigned to buildings.



This separation ensures that each module has a clearly defined responsibility.



\---



\## 6. Backend Module Structure



The backend will follow a modular monolithic structure.



The proposed folder organization is:



```text

backend/

│

├── app/

│   ├── main.py

│   │

│   ├── core/

│   │   ├── config.py

│   │   ├── security.py

│   │   └── exceptions.py

│   │

│   ├── api/

│   │   └── router.py

│   │

│   ├── modules/

│   │   ├── buildings/

│   │   ├── thermal/

│   │   ├── predictions/

│   │   ├── intervention\_windows/

│   │   ├── risk/

│   │   ├── resources/

│   │   ├── optimization/

│   │   ├── allocation/

│   │   ├── disruptions/

│   │   ├── reallocation/

│   │   ├── simulation/

│   │   ├── evaluation/

│   │   └── incidents/

│   │

│   ├── database/

│   └── integrations/

│

├── tests/

├── migrations/

├── requirements.txt

└── README.md

```



Each module should contain the relevant business logic, validation, service functions, API routes where applicable and tests.



Modules should communicate through clearly defined service interfaces rather than directly depending on one another's internal implementation.



This folder structure is a proposed organization and can be refined during implementation.



\---



\## 7. Multi-Period Optimization Architecture



The optimization engine is one of the central components of HeatWindow.



It must determine which intervention team should perform which intervention, at which building and during which operational period.



\### 7.1 Optimization Inputs



The optimization engine may receive:



\- Building information.

\- Validated thermal risk information.

\- Intervention requirements.

\- Eligible intervention windows.

\- Team availability.

\- Team skills.

\- Team capacity.

\- Team schedules.

\- Intervention duration.

\- Operational constraints.



\### 7.2 Optimization Outputs



The optimization engine should produce:



\- Allocation plan.

\- Team-to-building assignments.

\- Assignment start and end times.

\- Assigned operational periods.

\- Unassigned interventions, where applicable.

\- Solver status.

\- Relevant optimization metrics.



\### 7.3 Scheduling Constraints



The scheduling model should consider:



1\. Team availability.

2\. Team working hours and shifts.

3\. Team skills and intervention requirements.

4\. Team capacity.

5\. Building intervention windows.

6\. Intervention duration.

7\. Conflicting or overlapping assignments.

8\. Operational scheduling periods.

9\. Travel-time feasibility, if included in the agreed scope.



\### 7.4 Multi-Period Scheduling Example



The following is an illustrative example, not actual project data.



| Team | Period 1 | Period 2 | Period 3 |

|---|---|---|---|

| Team A | Building 01 | Building 04 | Building 06 |

| Team B | Building 02 | Building 03 | Available |

| Team C | Building 05 | Available | Building 02 |



This demonstrates how the system can schedule the same team across multiple operational periods while respecting its availability and other constraints.



\---



\## 8. Data Architecture



PostgreSQL with PostGIS is proposed as the primary database.



The database will be organized into six logical domains.



\### 8.1 Building and Geographical Data



Contains:



\- Buildings.

\- Building locations.

\- Building attributes.



Owner: Developer B.



\### 8.2 Thermal Intelligence and Risk



Contains:



\- Thermal observations.

\- Temperature predictions.

\- Intervention windows.

\- Risk assessments.



Owner: Developer B.



\### 8.3 Teams and Operational Resources



Contains:



\- Teams.

\- Team skills.

\- Team availability.

\- Team shifts.



Owner: Shared, with Developer A defining optimization requirements.



\### 8.4 Optimization and Allocation



Contains:



\- Optimization runs.

\- Allocation plans.

\- Assignments.

\- Assignment events.



Owner: Developer A.



\### 8.5 Disruptions and Simulation



Contains:



\- Disruptions.

\- Reallocation runs.

\- Scenarios.

\- Simulation runs.

\- Simulation results.



Owner: Developer A.



\### 8.6 Evaluation and Operational Tracking



Contains:



\- Evaluation results.

\- Incidents.

\- Incident events.



Owner: Shared.



The detailed database entities, attributes, relationships and constraints will be defined separately in `database-schema.md`.



\---



\## 9. API Architecture



HeatWindow will use REST APIs for communication between the frontend and backend.



The main API groups will include:



| API Group | Responsibility |

|---|---|

| Buildings API | Retrieve building information and locations |

| Thermal API | Retrieve thermal observations and predictions |

| Risk API | Retrieve building risk assessments |

| Intervention Windows API | Retrieve eligible intervention periods |

| Teams API | Manage teams, skills and availability |

| Optimization API | Submit optimization requests |

| Allocation API | Retrieve allocation plans and assignments |

| Disruption API | Report operational disruptions |

| Reallocation API | Generate revised allocation plans |

| Simulation API | Create and execute scenarios |

| Evaluation API | Retrieve performance metrics |

| Incident API | Track operational incidents |



The detailed API endpoints, request formats, response formats, data types and validation rules will be defined separately in `api-contracts.md`.



The API contracts must ensure that Developer B's thermal and risk modules provide stable, validated inputs to Developer A's optimization module.



\---



\## 10. Disruption Management and Dynamic Reallocation



HeatWindow must support changes in operational conditions after an allocation plan has been generated.



A disruption may affect an existing team assignment or an intervention requirement.



The system should:



1\. Record the disruption.

2\. Identify the affected building, team or assignment.

3\. Retrieve the existing allocation plan.

4\. Determine which assignments are affected.

5\. Evaluate available teams and remaining operational periods.

6\. Generate a revised allocation plan.

7\. Preserve the relationship between the original and revised plans.

8\. Record the reallocation outcome.



Historical assignments should not be silently overwritten.



This ensures that the system can explain how and why an allocation changed.



\---



\## 11. Simulation and Performance Evaluation



The Simulation Engine will support the evaluation of alternative operational scenarios.



It may be used to compare different allocation decisions, disruption conditions or operational assumptions.



The Performance Evaluation module will measure and compare the outcomes of allocation plans and simulations.



The exact evaluation metrics and simulation assumptions will be defined in the optimization and simulation specifications.



\---



\## 12. System Design Principles and Constraints



The following principles will guide the implementation of HeatWindow.



\### 12.1 Separation of Responsibilities



Each module must have a clearly defined responsibility.



\### 12.2 Modular Backend



The backend will remain a single deployable application with independently organized internal modules.



\### 12.3 Multi-Period Scheduling



Team assignments must account for multiple operational periods.



\### 12.4 Resource Feasibility



Assignments must respect team capacity, skills, availability and shift schedules.



\### 12.5 Intervention Feasibility



Assignments must fit within eligible intervention windows.



\### 12.6 Traceability



Every allocation plan must be traceable to its optimization run.



\### 12.7 Historical Preservation



Previous allocation plans and assignments must remain available for operational history and comparison.



\### 12.8 Consistent Units



Temperature, distance, duration, workload and capacity values must have explicitly documented units.



\### 12.9 Timezone Handling



Timestamps should use timezone-aware storage, preferably UTC.



\### 12.10 Interface Consistency



Modules must communicate using agreed data formats and service interfaces.



\---



\## 13. Technology Stack



The following technologies are proposed for the initial implementation.



| Layer | Technology |

|---|---|

| Frontend | React + TypeScript |

| Frontend Build Tool | Vite |

| API Data Fetching | SWR |

| Backend | Python + FastAPI |

| Database | PostgreSQL |

| Geospatial Database | PostGIS |

| Optimization | Google OR-Tools |

| Numerical Processing | NumPy, Pandas |

| Simulation | Python-based scenario orchestration |

| Optional Simulation Library | SimPy |

| Mapping | MapLibre GL JS |

| 3D Visualization | Three.js / React Three Fiber |

| Version Control | Git + GitHub |



These are proposed technologies, not all finalized dependencies.



Redis and SimPy will remain optional unless specific project requirements justify their adoption.



\---



\## 14. Developer Responsibilities



\### 14.1 Developer A



Responsible for:



\- Frontend development.

\- Optimization Engine.

\- Priority Preparation.

\- Multi-period Optimization.

\- Resource Allocation.

\- Team Scheduling.

\- Dynamic Reallocation.

\- Simulation Engine.

\- Performance Evaluation.



\### 14.2 Developer B



Responsible for:



\- Building Management.

\- Thermal Modelling.

\- Temperature Prediction.

\- Intervention Windows.

\- Risk Assessment.



\### 14.3 Shared Responsibilities



Both developers will coordinate on:



\- Disruption Management.

\- Incident Management.

\- Database integration.

\- API contracts.

\- System integration.

\- Testing and validation.



The ownership boundaries must be maintained through agreed interfaces and shared specifications.



\---



\## 15. Pending Technical Decisions



The following details require further agreement before their corresponding implementation is finalized:



\- Exact API request and response schemas.

\- Detailed database column definitions.

\- Temperature units.

\- Risk score scale and interpretation.

\- Team capacity measurement.

\- Intervention duration representation.

\- Planning horizon and period length.

\- Optimization objectives and priorities.

\- Travel-time calculation requirements.

\- Authentication and authorization.

\- Deployment topology.

\- Logging and monitoring.



These details will be documented in the relevant technical specifications.



\---



\## 16. Related Technical Documents



The following documents will provide more detailed specifications for the project.



| Document | Purpose |

|---|---|

| `architecture.md` | Overall system architecture and module responsibilities |

| `database-schema.md` | Database entities, attributes, relationships and constraints |

| `api-contracts.md` | API endpoints, request and response formats |

| `optimization-specification.md` | Optimization objectives, variables and constraints |

| `implementation-plan.md` | Development phases and implementation tasks |



\---



\## 17. Document Status



\*\*Architecture Status:\*\* Initial architecture established.



\*\*Confirmed Decisions:\*\*



\- Modular monolithic backend.

\- Multi-period resource allocation.

\- Intervention teams as primary assignable resources.

\- Separation between OBSERVE, DECIDE and ACT responsibilities.



\*\*Pending Work:\*\*



\- Final API contracts.

\- Detailed database schema.

\- Optimization specification.

\- Final dependency selection.

\- Deployment and implementation details.



This document establishes the logical architecture and technical direction of HeatWindow. Detailed implementation decisions will be finalized through the related technical specifications and coordination between both developers.
