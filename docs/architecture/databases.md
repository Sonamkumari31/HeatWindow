\# HeatWindow — Database Architecture and Schema Design



\*\*Document:\*\* Database Architecture and Schema Specification

\*\*Project:\*\* HeatWindow

\*\*Architecture:\*\* Modular Monolith

\*\*Database:\*\* PostgreSQL with PostGIS

\*\*Database Access:\*\* SQLAlchemy (proposed)

\*\*Migration Management:\*\* Alembic (proposed)

\*\*API Version:\*\* `/api/v1`

\*\*Schema Ownership:\*\* Shared project responsibility

\*\*Developer A:\*\* Team Management, Optimization, Resource Allocation, Disruption Management, Simulation and Performance Evaluation

\*\*Developer B:\*\* Building Management, Thermal Modelling, Temperature Prediction, Intervention Windows and Risk Assessment

\*\*Status:\*\* Proposed — Pending Cross-Team Review and Approval



\---



\# 1. Introduction



\## 1.1 Purpose



This document defines the proposed database architecture and logical schema for the HeatWindow platform.



It describes how the database will store, organize, relate and manage the information required by HeatWindow's building intelligence, thermal assessment, optimization, resource allocation, disruption management, simulation and performance evaluation modules.



The database design aims to provide:



\- Consistent data storage across system modules.

\- Clear database ownership and responsibility.

\- Referential integrity between related records.

\- Support for multi-period intervention scheduling.

\- Historical tracking of optimization and allocation decisions.

\- Reproducible optimization and simulation executions.

\- Reliable disruption and reallocation workflows.

\- Geospatial data management.

\- Consistent integration between Developer A and Developer B modules.

\- A foundation for future expansion without major structural changes.



\## 1.2 Database Technology



The proposed database technology stack is:



| Component | Proposed technology | Purpose |

|---|---|---|

| Primary database | PostgreSQL | Relational data storage |

| Spatial extension | PostGIS | Geographic and spatial operations |

| Structured flexible data | JSONB | Configuration and input snapshots |

| Primary identifiers | UUID | Entity identification |

| Timestamp standard | TIMESTAMPTZ | Timezone-aware timestamps |

| Database access | SQLAlchemy / SQL | Backend database interaction |

| Migration management | Alembic | Version-controlled schema changes |

| API integration | REST / JSON | Communication between modules |



The final PostgreSQL version, extension configuration and database tooling must be agreed upon by both developers.



\## 1.3 Scope



This document defines the logical database architecture for the complete HeatWindow platform, with detailed table ownership assigned to the respective developers.



Developer A's detailed schema includes five domains:



1\. Team and Resource Management.

2\. Optimization and Allocation.

3\. Disruption and Dynamic Reallocation.

4\. Simulation and Scenario Management.

5\. Performance Evaluation and Operational Records.



Developer B owns the internal database implementation for:



1\. Building and Geographical Management.

2\. Thermal Observations and Temperature Predictions.

3\. Intervention Window Management.

4\. Risk Assessment.

5\. Intervention Task Generation and associated thermal intelligence data.



The document also defines the shared integration boundaries between these domains.



\## 1.4 Document Status



This document represents a proposed logical database design.



It does not mean that the tables, constraints, relationships or migrations have already been implemented.



Final implementation requires:



\- Cross-team review.

\- Agreement on shared identifiers.

\- Agreement on the intervention-task data contract.

\- Validation of the optimization formulation.

\- Finalization of database relationships.

\- Coordinated migration planning.

\- SQL validation and integration testing.



\---



\# 2. Database Design Principles



The database follows these principles.



\### 2.1 Modular ownership



Each developer owns the database entities and business logic associated with their assigned modules.



\### 2.2 Shared data consistency



Common identifiers, timestamps, units and data formats must remain consistent across modules.



\### 2.3 Referential integrity



Primary keys, foreign keys, unique constraints and validation rules should prevent invalid relationships wherever practical.



\### 2.4 Historical preservation



Previous optimization runs, allocation plans, reallocation decisions, simulation executions and evaluation results must remain available for auditing and comparison.



\### 2.5 Reproducibility



Important computational operations must preserve their input snapshots, configurations, source data versions and engine versions.



\### 2.6 Geospatial support



Geographical information should use PostGIS where spatial operations are required.



\### 2.7 Data integrity



Invalid assignments, conflicting reservations, inconsistent statuses and invalid time intervals must be prevented.



\### 2.8 Separation of responsibilities



Developer A must not duplicate Developer B's authoritative building, thermal, risk or intervention-task records.



\### 2.9 Scalability



The database should support additional buildings, teams, tasks, scenarios and operational periods without requiring fundamental architectural changes.



\---



\# 3. Database Architecture



\## 3.1 Logical Database Domains



The complete HeatWindow database is organized into seven logical domains.



| Domain | Main responsibility | Ownership |

|---|---|---|

| Building and Geographical Management | Building records and spatial attributes | Developer B |

| Thermal Intelligence and Risk | Thermal observations, predictions, intervention windows and risk assessments | Developer B |

| Team and Resource Management | Teams, skills, availability and shifts | Developer A |

| Optimization and Allocation | Optimization runs, plans and assignments | Developer A |

| Disruption and Reallocation | Disruption tracking, impact analysis and revised allocations | Developer A |

| Simulation and Scenarios | Hypothetical conditions, scenario versions and simulation results | Developer A |

| Performance Evaluation and Operations | Execution records, metrics and operational evaluation | Developer A / Shared |



These are logical ownership boundaries. They do not require separate physical databases.



The proposed implementation uses one coordinated PostgreSQL database unless the project architecture is changed through joint agreement.



\## 3.2 Logical Workflow



The database supports HeatWindow's main operational workflow:



\*\*OBSERVE → DECIDE → ACT\*\*



\### OBSERVE — Developer B



Developer B manages:



\- Building information.

\- Building geographical attributes.

\- Thermal observations.

\- Temperature predictions.

\- Intervention windows.

\- Risk assessments.

\- Intervention task generation.



\### DECIDE — Developer A



Developer A manages:



\- Team information.

\- Team skills and availability.

\- Team shifts.

\- Optimization inputs and execution.

\- Allocation plans.

\- Team scheduling.

\- Scenario creation.

\- Simulation execution.

\- Performance evaluation.



\### ACT — Shared operational workflow



Both developers coordinate:



\- Disruption handling.

\- Updated operational information.

\- Assignment execution tracking.

\- Reallocation workflows.

\- Historical event recording.

\- Operational performance measurement.



\## 3.3 Logical Data Flow



The main data flow is:



1\. Building records provide geographical and structural context.

2\. Thermal observations and temperature predictions provide thermal intelligence.

3\. Risk assessment identifies buildings or conditions requiring intervention.

4\. Intervention windows define when intervention work can be performed.

5\. Intervention tasks describe the work that needs to be completed.

6\. Developer A combines intervention tasks with team skills, availability and shifts.

7\. The optimization engine generates multi-period allocation plans.

8\. Allocation plans contain individual team-to-task assignments.

9\. Disruptions may trigger impact analysis and dynamic reallocation.

10\. Simulation evaluates hypothetical operational conditions.

11\. Performance evaluation measures planned and actual operational outcomes.



\## 3.4 Logical Architecture Diagram



```mermaid

flowchart TD

&#x20;   A\["Building and Geographical Data"] --> B\["Thermal Intelligence"]

&#x20;   B --> C\["Risk Assessment and Intervention Windows"]

&#x20;   C --> D\["Intervention Tasks"]



&#x20;   E\["Team and Resource Management"] --> F\["Optimization and Allocation"]

&#x20;   D --> F



&#x20;   F --> G\["Allocation Plans and Assignments"]

&#x20;   G --> H\["Disruption Management"]

&#x20;   H --> I\["Dynamic Reallocation"]



&#x20;   G --> J\["Simulation and Scenarios"]

&#x20;   I --> J



&#x20;   G --> K\["Performance Evaluation"]

&#x20;   I --> K

&#x20;   J --> K



&#x20;   K --> L\["Operational Analytics and Reporting"]

```



This diagram describes logical dependencies. It does not require modules to access one another's internal database tables directly.



\---



\# 4. Database Ownership and Responsibilities



\## 4.1 Developer A — Database Ownership



Developer A owns the design and implementation of the following five domains:



1\. Team and Resource Management.

2\. Optimization and Allocation.

3\. Disruption and Dynamic Reallocation.

4\. Simulation and Scenario Management.

5\. Performance Evaluation and Operational Records.



Developer A is responsible for:



\- Team and resource database models.

\- Optimization input persistence.

\- Allocation plan persistence.

\- Assignment scheduling records.

\- Disruption impact records.

\- Reallocation history.

\- Scenario and simulation persistence.

\- Evaluation metrics and results.

\- Database operations required by Developer A's backend modules.



\## 4.2 Developer B — Database Ownership



Developer B owns:



1\. Building Management.

2\. Building Geographical Attributes.

3\. Thermal Observations.

4\. Temperature Predictions.

5\. Intervention Windows.

6\. Risk Assessments.

7\. Intervention Task Generation.

8\. Associated thermal intelligence and historical records.



Developer A consumes these records through agreed APIs or shared database interfaces.



Developer A must not independently create duplicate building, thermal, risk or intervention-task tables.



\## 4.3 Shared Responsibilities



Both developers must agree on:



\- Organization identifiers.

\- Operational scope identifiers.

\- User identifiers.

\- Building identifiers.

\- Intervention-task identifiers.

\- Common UUID conventions.

\- Timestamp and unit conventions.

\- Foreign-key relationships.

\- Database migration ownership.

\- Transaction boundaries.

\- Database access policies.

\- API-to-database integration.

\- Integration testing.



No shared foreign-key relationship should be finalized using an unconfirmed table name or identifier.



\---



\# 5. Developer A — Database Schema Overview



The proposed Developer A schema contains \*\*28 tables across five logical domains\*\*.



| Domain | Tables | Count |

|---|---|---:|

| Team and Resource Management | teams, skills, team\_skills, team\_availability, team\_shifts | 5 |

| Optimization and Allocation | optimization\_runs, optimization\_input\_snapshots, allocation\_plans, assignments, unassigned\_tasks, optimization\_metrics | 6 |

| Disruption and Dynamic Reallocation | disruptions, disruption\_impacts, reallocation\_runs, reallocation\_changes, assignment\_events | 5 |

| Simulation and Scenario Management | scenarios, scenario\_versions, scenario\_changes, simulation\_runs, simulation\_results, simulation\_metrics, simulation\_comparisons | 7 |

| Performance Evaluation | evaluation\_runs, evaluation\_metrics, evaluation\_results, evaluation\_comparisons, assignment\_execution\_records | 5 |

| \*\*Total\*\* | | \*\*28\*\* |



\---



\# 6. Domain 1 — Team and Resource Management



\## 6.1 Purpose



This domain stores information about operational teams, their skills, availability and working schedules.



The optimization engine uses these records to determine which teams are eligible for intervention tasks and when they can perform the work.



Teams are the primary assignable resources in the initial HeatWindow optimization model.



Equipment and materials may be recorded as task requirements supplied by the intervention-task contract. They are not independently optimized resources in the initial design.



\## 6.2 Table: `teams`



\*\*Purpose:\*\* Stores operational team information.



| Column | Data type | Constraints / description |

|---|---|---|

| team\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| team\_code | VARCHAR(50) | Unique team code within organization |

| team\_name | VARCHAR(150) | Team name |

| team\_size | INTEGER | Number of team members; positive |

| daily\_capacity | NUMERIC(10,2) | Optional daily team-hour capacity |

| base\_location | GEOMETRY(Point,4326) | Optional team base location |

| status | VARCHAR(30) | ACTIVE, INACTIVE or UNAVAILABLE |

| created\_at | TIMESTAMPTZ | Creation timestamp |

| updated\_at | TIMESTAMPTZ | Last update timestamp |



\### Business rules



1\. Every team belongs to an organization.

2\. Team codes must be unique within an organization.

3\. Only active and eligible teams may receive new assignments.

4\. Team size must be greater than zero.

5\. Team capacity must use team-hours.

6\. A team may have multiple shifts and availability records.

7\. Changes to team information should update `updated\_at`.



The final capacity model must avoid maintaining conflicting capacity values at both team and shift levels.



\## 6.3 Table: `skills`



\*\*Purpose:\*\* Stores the intervention skills recognized by the platform.



| Column | Data type | Constraints / description |

|---|---|---|

| skill\_id | UUID | Primary key |

| skill\_code | VARCHAR(80) | Unique skill identifier |

| skill\_name | VARCHAR(150) | Human-readable skill name |

| description | TEXT | Optional skill description |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Initial skill categories



\- `COOLING\_INSTALLATION`

\- `ELECTRICAL\_SAFETY`

\- `INSULATION`

\- `ROOFING`

\- `SHADING\_INSTALLATION`

\- `THERMAL\_INSPECTION`

\- `THERMAL\_MEASUREMENT`



These are initial proposed skill identifiers. Additional skills can be introduced as intervention categories expand.



\## 6.4 Table: `team\_skills`



\*\*Purpose:\*\* Defines the skills possessed by each operational team.



This table implements a many-to-many relationship between teams and skills.



| Column | Data type | Constraints / description |

|---|---|---|

| team\_id | UUID | Foreign key to teams |

| skill\_id | UUID | Foreign key to skills |

| proficiency\_level | INTEGER | Optional proficiency level |

| verified\_at | TIMESTAMPTZ | Optional verification timestamp |



\*\*Primary key:\*\* `(team\_id, skill\_id)`



\### Business rules



1\. A team may possess multiple skills.

2\. A skill may belong to multiple teams.

3\. A team-skill combination must be unique.

4\. Proficiency level must follow an agreed scale if used.

5\. Only verified or otherwise eligible skills should satisfy tasks that require verification.



\## 6.5 Table: `team\_availability`



\*\*Purpose:\*\* Stores periods during which a team is available, unavailable or has reserved capacity.



| Column | Data type | Constraints / description |

|---|---|---|

| availability\_id | UUID | Primary key |

| team\_id | UUID | Foreign key to teams |

| start\_time | TIMESTAMPTZ | Availability period start |

| end\_time | TIMESTAMPTZ | Availability period end |

| availability\_status | VARCHAR(30) | AVAILABLE, UNAVAILABLE or RESERVED |

| reason | TEXT | Optional explanation |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. `start\_time` must be earlier than `end\_time`.

2\. Every availability record belongs to one team.

3\. Availability periods must be evaluated against shifts and existing reservations.

4\. Overlapping records with conflicting meanings must be prevented or resolved by an agreed precedence rule.

5\. Temporary unavailability must not be interpreted as available working time.



\## 6.6 Table: `team\_shifts`



\*\*Purpose:\*\* Stores team working schedules.



| Column | Data type | Constraints / description |

|---|---|---|

| shift\_id | UUID | Primary key |

| team\_id | UUID | Foreign key to teams |

| shift\_start | TIMESTAMPTZ | Shift start |

| shift\_end | TIMESTAMPTZ | Shift end |

| max\_working\_hours | NUMERIC(10,2) | Maximum working hours |

| break\_duration\_minutes | INTEGER | Break duration |

| status | VARCHAR(30) | ACTIVE or CANCELLED |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Shift start must be earlier than shift end.

2\. Maximum working hours must be positive.

3\. Break duration cannot be negative.

4\. Assignments must fit within valid working periods.

5\. Daily workload must respect applicable capacity limits.

6\. Cancelled shifts cannot be used for new assignments.



\## 6.7 Domain 1 Relationships



\- One team can possess multiple skills.

\- One skill can belong to multiple teams.

\- One team can have multiple availability records.

\- One team can have multiple shifts.

\- One team can receive multiple assignments across different planning periods.



\---



\# 7. Domain 2 — Optimization and Allocation



\## 7.1 Purpose



This domain stores optimization executions, their input data, generated allocation plans, individual assignments, unassigned tasks and solver metrics.



The optimization engine combines:



\- Intervention tasks supplied by Developer B.

\- Team information maintained by Developer A.

\- Team skills.

\- Team availability.

\- Team shifts.

\- Planning periods.

\- Objective configuration.

\- Scheduling constraints.



The primary optimization unit is an \*\*intervention task\*\*, not simply a building.



A task represents a specific piece of intervention work associated with a building.



\## 7.2 Table: `optimization\_runs`



\*\*Purpose:\*\* Stores individual optimization executions.



| Column | Data type | Constraints / description |

|---|---|---|

| run\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| run\_name | VARCHAR(150) | Optional run name |

| run\_status | VARCHAR(30) | QUEUED, RUNNING, COMPLETED, FAILED or CANCELLED |

| solver\_status | VARCHAR(30) | OPTIMAL, FEASIBLE, INFEASIBLE, UNKNOWN or TIME\_LIMIT |

| planning\_start | TIMESTAMPTZ | Planning horizon start |

| planning\_end | TIMESTAMPTZ | Planning horizon end |

| period\_minutes | INTEGER | Scheduling period duration |

| objective\_config | JSONB | Objective configuration |

| constraint\_config | JSONB | Constraint configuration |

| requested\_by | UUID | Requesting user reference |

| started\_at | TIMESTAMPTZ | Execution start |

| completed\_at | TIMESTAMPTZ | Execution completion |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Planning start must be earlier than planning end.

2\. Period duration must be positive.

3\. The planning horizon must support the selected scheduling periods.

4\. Execution status and solver status must be stored separately.

5\. A solver result of `INFEASIBLE` is a valid optimization outcome, not automatically a software execution failure.

6\. A failed optimization must not create an active allocation plan.

7\. Optimization configuration must be preserved for reproducibility.



\## 7.3 Table: `optimization\_input\_snapshots`



\*\*Purpose:\*\* Preserves the exact input data used for an optimization run.



| Column | Data type | Constraints / description |

|---|---|---|

| snapshot\_id | UUID | Primary key |

| run\_id | UUID | Unique foreign key to optimization\_runs |

| task\_snapshot | JSONB | Intervention-task input snapshot |

| team\_snapshot | JSONB | Team input snapshot |

| availability\_snapshot | JSONB | Availability and shift snapshot |

| objective\_snapshot | JSONB | Objective configuration snapshot |

| constraint\_snapshot | JSONB | Constraint configuration snapshot |

| source\_data\_versions | JSONB | Source record and version information |

| engine\_version | VARCHAR(100) | Optimization engine version |

| input\_hash | VARCHAR(128) | Input integrity hash |

| created\_at | TIMESTAMPTZ | Snapshot creation timestamp |



\### Business rules



1\. Each optimization run has one input snapshot in the initial design.

2\. Snapshots preserve the exact inputs used by the solver.

3\. Snapshots must not be silently modified after the optimization run begins.

4\. Source versions must identify the relevant Developer B and Developer A input data.

5\. The input hash supports integrity verification.

6\. Snapshots must be retained according to the project's historical data policy.



\## 7.4 Table: `allocation\_plans`



\*\*Purpose:\*\* Stores generated allocation plans and their version history.



| Column | Data type | Constraints / description |

|---|---|---|

| plan\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| run\_id | UUID | Foreign key to optimization\_runs |

| parent\_plan\_id | UUID | Optional self-reference to an earlier plan |

| version\_number | INTEGER | Plan version number |

| plan\_status | VARCHAR(30) | DRAFT, IN\_REVIEW, APPROVED, ACTIVE, SUPERSEDED or CANCELLED |

| is\_active | BOOLEAN | Indicates whether the plan is active |

| created\_at | TIMESTAMPTZ | Creation timestamp |

| activated\_at | TIMESTAMPTZ | Activation timestamp |



\### Business rules



1\. Each optimization run produces at most one allocation plan in the initial design.

2\. A plan must reference a valid optimization run.

3\. A revised plan may reference its parent plan.

4\. Plan versions must be uniquely identifiable within their agreed versioning scope.

5\. Historical plans must not be overwritten.

6\. Only approved plans may be activated.

7\. Only one active capacity-reserving plan should exist per operational scope, subject to the agreed scope and concurrency model.

8\. Activation must be transactional and concurrency-safe.



\## 7.5 Table: `assignments`



\*\*Purpose:\*\* Stores individual team-to-task scheduling decisions.



An assignment represents a specific team's work session on an intervention task during a defined period.



| Column | Data type | Constraints / description |

|---|---|---|

| assignment\_id | UUID | Primary key |

| plan\_id | UUID | Foreign key to allocation\_plans |

| task\_id | UUID | External intervention-task reference |

| team\_id | UUID | Foreign key to teams |

| start\_time | TIMESTAMPTZ | Assignment start |

| end\_time | TIMESTAMPTZ | Assignment end |

| workload\_team\_hours | NUMERIC(10,2) | Assigned workload in team-hours |

| assignment\_status | VARCHAR(30) | PROPOSED, SCHEDULED, CONFIRMED, IN\_PROGRESS, COMPLETED, DISRUPTED or CANCELLED |

| reserves\_capacity | BOOLEAN | Indicates whether the assignment reserves team capacity |

| created\_at | TIMESTAMPTZ | Creation timestamp |

| updated\_at | TIMESTAMPTZ | Last update timestamp |



\### Business rules



1\. Every assignment must reference a valid allocation plan and team.

2\. `task\_id` references Developer B's authoritative intervention-task identifier.

3\. Assignment start must be earlier than assignment end.

4\. Workload must be positive.

5\. Assignments must satisfy task skill requirements.

6\. Assignments must fit within team availability and shift constraints.

7\. Capacity-reserving assignments must not create prohibited team scheduling conflicts.

8\. Completed and cancelled assignments must not reserve future capacity.

9\. Assignment workload must not exceed the task's remaining required effort.

10\. Every assignment change must be validated against the relevant plan and operational rules.



\### Multi-team and split-task support



The schema allows multiple assignments to reference the same task.



This provides a structural path for tasks that require multiple teams or multiple work sessions.



However, the initial implementation must follow the agreed intervention-task contract. Unless a task explicitly supports splitting, the optimizer should treat it as a single-team work requirement.



The optimizer must prevent double-counting task effort and ensure that the required work is completed.



\## 7.6 Table: `unassigned\_tasks`



\*\*Purpose:\*\* Stores intervention tasks that could not be allocated.



| Column | Data type | Constraints / description |

|---|---|---|

| unassigned\_id | UUID | Primary key |

| plan\_id | UUID | Foreign key to allocation\_plans |

| task\_id | UUID | External intervention-task reference |

| reason\_code | VARCHAR(80) | Standardized non-allocation reason |

| explanation | TEXT | Detailed explanation |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Proposed reason codes



\- `NO\_ELIGIBLE\_TEAM`

\- `SKILL\_MISMATCH`

\- `INSUFFICIENT\_CAPACITY`

\- `NO\_AVAILABLE\_TIME\_WINDOW`

\- `TEAM\_UNAVAILABLE`

\- `SCHEDULING\_CONFLICT`

\- `INFEASIBLE\_CONSTRAINTS`



\### Business rules



1\. Every unassigned task must belong to an allocation plan.

2\. Every unassigned task must have a reason code.

3\. The explanation should provide useful information for operators.

4\. A task must not be recorded as both fully assigned and unassigned without an explicit partial-allocation rule.



\## 7.7 Table: `optimization\_metrics`



\*\*Purpose:\*\* Stores metrics generated during optimization.



| Column | Data type | Constraints / description |

|---|---|---|

| metric\_id | UUID | Primary key |

| run\_id | UUID | Foreign key to optimization\_runs |

| metric\_name | VARCHAR(100) | Metric name |

| metric\_value | NUMERIC(20,6) | Numerical metric value |

| unit | VARCHAR(40) | Metric unit |

| dimensions | JSONB | Additional metric dimensions |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Proposed metrics



\- Objective value.

\- Solver runtime.

\- Optimality gap.

\- Task coverage.

\- Priority-weighted coverage.

\- Critical task coverage.

\- Unassigned task count.

\- Team utilization.

\- Workload balance.

\- Constraint violation count.



Metric definitions and calculation formulas must be documented separately.



\## 7.8 Domain 2 Relationships



\- One optimization run has one input snapshot.

\- One optimization run produces at most one allocation plan in the initial design.

\- One allocation plan contains multiple assignments.

\- One allocation plan contains multiple unassigned-task records.

\- One optimization run can generate multiple optimization metrics.

\- One team can receive multiple assignments across different periods.

\- A plan may reference an earlier plan through `parent\_plan\_id`.



\---



\# 8. Domain 3 — Disruption and Dynamic Reallocation



\## 8.1 Purpose



This domain records operational disruptions, identifies their impact on existing allocation plans and preserves the history of reallocation decisions.



A disruption may affect:



\- Team availability.

\- Team capacity.

\- Building risk.

\- Thermal conditions.

\- Intervention windows.

\- Building access.

\- Intervention demand.

\- Existing task requirements.



Developer B owns the authoritative recalculation of thermal and risk information.



Developer A owns the resulting allocation impact analysis, re-optimization and dynamic reallocation.



\## 8.2 Table: `disruptions`



\*\*Purpose:\*\* Stores reported operational disruptions.



| Column | Data type | Constraints / description |

|---|---|---|

| disruption\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| disruption\_type | VARCHAR(80) | Disruption category |

| source | VARCHAR(80) | Source of disruption |

| severity | VARCHAR(30) | LOW, MEDIUM, HIGH or CRITICAL |

| disruption\_status | VARCHAR(30) | REPORTED, CONFIRMED, PROCESSING, RESOLVED or DISMISSED |

| occurred\_at | TIMESTAMPTZ | Occurrence timestamp |

| reported\_at | TIMESTAMPTZ | Reporting timestamp |

| effective\_from | TIMESTAMPTZ | Effective start |

| description | TEXT | Disruption description |

| affected\_team\_id | UUID | Optional affected team |

| affected\_building\_id | UUID | External building reference |

| affected\_task\_id | UUID | External intervention-task reference |

| external\_reference | VARCHAR(150) | Optional external reference |



\### Proposed disruption types



\- `RESOURCE\_UNAVAILABLE`

\- `RESOURCE\_CAPACITY\_REDUCED`

\- `BUILDING\_RISK\_CHANGED`

\- `THERMAL\_CONDITION\_CHANGED`

\- `INTERVENTION\_WINDOW\_CHANGED`

\- `BUILDING\_ACCESS\_RESTRICTED`

\- `NEW\_INTERVENTION\_DEMAND`

\- `INTERVENTION\_CANCELLED`



\### Business rules



1\. Every disruption must have a type and reporting timestamp.

2\. Severity and status must use agreed values.

3\. Affected team, building and task references are optional.

4\. Building and task identifiers refer to Developer B's domain.

5\. Disruption changes must be recorded in operational history.

6\. Duplicate disruption submissions should be controlled through an agreed idempotency mechanism where appropriate.



\## 8.3 Table: `disruption\_impacts`



\*\*Purpose:\*\* Stores the effects of disruptions on existing allocation plans.



| Column | Data type | Constraints / description |

|---|---|---|

| impact\_id | UUID | Primary key |

| disruption\_id | UUID | Foreign key to disruptions |

| plan\_id | UUID | Foreign key to allocation\_plans |

| assignment\_id | UUID | Optional affected assignment |

| task\_id | UUID | External task reference |

| team\_id | UUID | Optional affected team |

| impact\_type | VARCHAR(80) | Impact category |

| impact\_status | VARCHAR(40) | IDENTIFIED, REVIEWED, ACTION\_REQUIRED, RESOLVED or IGNORED |

| impact\_details | JSONB | Structured impact information |

| identified\_at | TIMESTAMPTZ | Identification timestamp |



\### Business rules



1\. Each impact belongs to a disruption.

2\. Each impact must identify the relevant allocation plan.

3\. Assignment and team references may be supplied when applicable.

4\. Impact details should explain the operational consequences.

5\. An impact must not automatically change an active assignment without an authorized workflow.



\## 8.4 Table: `reallocation\_runs`



\*\*Purpose:\*\* Stores individual reallocation executions triggered by disruptions.



| Column | Data type | Constraints / description |

|---|---|---|

| reallocation\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| disruption\_id | UUID | Foreign key to disruptions |

| source\_plan\_id | UUID | Foreign key to original allocation plan |

| revised\_plan\_id | UUID | Optional reference to generated allocation plan |

| strategy | VARCHAR(80) | Reallocation strategy |

| run\_status | VARCHAR(30) | QUEUED, RUNNING, COMPLETED, FAILED or CANCELLED |

| solver\_status | VARCHAR(30) | Solver outcome |

| objective\_value | NUMERIC(20,6) | Optional objective value |

| runtime\_seconds | NUMERIC(12,3) | Execution duration |

| requested\_by | UUID | Requesting user reference |

| idempotency\_key | VARCHAR(150) | Duplicate-request protection |

| started\_at | TIMESTAMPTZ | Execution start |

| completed\_at | TIMESTAMPTZ | Execution completion |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Proposed reallocation strategies



\- `MINIMIZE\_CHANGES`

\- `MAXIMIZE\_PRIORITY\_COVERAGE`

\- `MINIMIZE\_COST`

\- `BALANCED`



The mathematical definitions of these strategies will be established in the optimization formulation.



\### Business rules



1\. Every reallocation run must reference its source allocation plan.

2\. The revised plan is created only when a valid result is produced.

3\. Failed reallocation must not replace the active plan.

4\. Completed assignments must not be automatically reassigned.

5\. In-progress assignments should be preserved unless an explicitly authorized safety override applies.

6\. Unaffected assignments should remain unchanged wherever feasible.

7\. Concurrent reallocation attempts must not silently overwrite one another.

8\. The initial design supports one triggering disruption per reallocation run. Grouping multiple disruptions can be introduced later.



\## 8.5 Table: `reallocation\_changes`



\*\*Purpose:\*\* Stores differences between original and revised assignments.



| Column | Data type | Constraints / description |

|---|---|---|

| change\_id | UUID | Primary key |

| reallocation\_id | UUID | Foreign key to reallocation\_runs |

| task\_id | UUID | External task reference |

| old\_assignment\_id | UUID | Optional previous assignment |

| new\_assignment\_id | UUID | Optional revised assignment |

| change\_type | VARCHAR(40) | ADDED, REMOVED, REASSIGNED, RESCHEDULED or UNCHANGED |

| old\_team\_id | UUID | Optional previous team |

| new\_team\_id | UUID | Optional revised team |

| old\_start\_time | TIMESTAMPTZ | Previous start time |

| old\_end\_time | TIMESTAMPTZ | Previous end time |

| new\_start\_time | TIMESTAMPTZ | Revised start time |

| new\_end\_time | TIMESTAMPTZ | Revised end time |

| reason | TEXT | Explanation for the change |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Every change must reference a reallocation run.

2\. A change must have a valid change type.

3\. Old and new assignment references should be supplied according to the change type.

4\. Every actual change must have an explanation.

5\. Unchanged assignments do not need individual change records in the initial implementation unless required for audit reporting.



\## 8.6 Table: `assignment\_events`



\*\*Purpose:\*\* Stores assignment lifecycle and operational history.



| Column | Data type | Constraints / description |

|---|---|---|

| event\_id | UUID | Primary key |

| assignment\_id | UUID | Foreign key to assignments |

| event\_type | VARCHAR(80) | Assignment event type |

| previous\_status | VARCHAR(30) | Previous assignment status |

| new\_status | VARCHAR(30) | New assignment status |

| actor\_id | UUID | User responsible |

| related\_disruption\_id | UUID | Optional disruption reference |

| event\_details | JSONB | Additional event information |

| created\_at | TIMESTAMPTZ | Event timestamp |



\### Business rules



1\. Assignment events should be append-only.

2\. Events must reference a valid assignment.

3\. Status changes should record both previous and new statuses.

4\. The responsible user should be recorded when known.

5\. Disruption-related events should reference the relevant disruption.



\## 8.7 Domain 3 Relationships



\- One disruption can generate multiple impact records.

\- One disruption can trigger multiple reallocation runs.

\- One reallocation run references one source allocation plan.

\- One reallocation run may produce one revised allocation plan.

\- One reallocation run can generate multiple change records.

\- One assignment can have multiple historical events.



\---



\# 9. Domain 4 — Simulation and Scenario Management



\## 9.1 Purpose



This domain stores hypothetical operational scenarios, scenario versions, simulation executions and resulting measurements.



Simulation allows operators and analysts to evaluate possible operational conditions without modifying live allocation data.



The initial design supports two simulation modes.



\### Mode 1 — Evaluate an existing allocation



Evaluate an existing allocation plan under hypothetical conditions without necessarily executing optimization again.



\### Mode 2 — Re-optimize under scenario conditions



Apply hypothetical changes to the input data, execute optimization and compare the resulting plan against a baseline.



\## 9.2 Table: `scenarios`



\*\*Purpose:\*\* Stores scenario metadata.



| Column | Data type | Constraints / description |

|---|---|---|

| scenario\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| scenario\_name | VARCHAR(150) | Scenario name |

| description | TEXT | Optional description |

| scenario\_type | VARCHAR(80) | Scenario category |

| scenario\_status | VARCHAR(30) | DRAFT, READY or ARCHIVED |

| created\_by | UUID | Creator reference |

| created\_at | TIMESTAMPTZ | Creation timestamp |

| updated\_at | TIMESTAMPTZ | Last update timestamp |



\### Proposed scenario types



\- `RESOURCE\_AVAILABILITY`

\- `THERMAL\_CONDITION`

\- `RISK\_ESCALATION`

\- `OPERATIONAL\_DISRUPTION`

\- `INTERVENTION\_STRATEGY`

\- `OPTIMIZATION\_POLICY`



\## 9.3 Table: `scenario\_versions`



\*\*Purpose:\*\* Stores immutable versions of scenario configurations.



| Column | Data type | Constraints / description |

|---|---|---|

| scenario\_version\_id | UUID | Primary key |

| scenario\_id | UUID | Foreign key to scenarios |

| version\_number | INTEGER | Scenario version |

| configuration\_snapshot | JSONB | Complete scenario configuration |

| input\_hash | VARCHAR(128) | Integrity hash |

| created\_by | UUID | Creator reference |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Each version belongs to one scenario.

2\. Version numbers must be unique within a scenario.

3\. A scenario version must preserve its complete configuration.

4\. A version used by a simulation must not be silently modified.

5\. Changes after execution must create a new scenario version.

6\. Every simulation run must identify the exact scenario version it used.



\## 9.4 Table: `scenario\_changes`



\*\*Purpose:\*\* Stores individual modifications included in a scenario version.



| Column | Data type | Constraints / description |

|---|---|---|

| scenario\_change\_id | UUID | Primary key |

| scenario\_version\_id | UUID | Foreign key to scenario\_versions |

| entity\_type | VARCHAR(40) | TEAM, TASK, BUILDING or POLICY |

| entity\_id | UUID | Affected entity reference |

| change\_type | VARCHAR(40) | ADD, UPDATE, REMOVE or OVERRIDE |

| original\_value | JSONB | Original value |

| modified\_value | JSONB | Modified value |

| description | TEXT | Change explanation |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Each scenario change belongs to one scenario version.

2\. Changes must identify the affected entity type.

3\. Original and modified values should be preserved when applicable.

4\. Scenario changes must not directly modify live operational records.

5\. Entity identifiers may refer to Developer A or Developer B records according to the entity type.



\## 9.5 Table: `simulation\_runs`



\*\*Purpose:\*\* Stores individual simulation executions.



| Column | Data type | Constraints / description |

|---|---|---|

| simulation\_run\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| scenario\_id | UUID | Foreign key to scenarios |

| scenario\_version\_id | UUID | Foreign key to scenario\_versions |

| baseline\_plan\_id | UUID | Optional baseline allocation plan |

| generated\_plan\_id | UUID | Optional generated allocation plan |

| run\_name | VARCHAR(150) | Simulation name |

| recompute\_optimization | BOOLEAN | Indicates whether optimization is re-executed |

| run\_status | VARCHAR(30) | QUEUED, RUNNING, COMPLETED, FAILED or CANCELLED |

| solver\_status | VARCHAR(30) | Solver outcome, if applicable |

| input\_snapshot | JSONB | Simulation input snapshot |

| engine\_version | VARCHAR(100) | Simulation engine version |

| input\_hash | VARCHAR(128) | Input integrity hash |

| runtime\_seconds | NUMERIC(12,3) | Execution duration |

| started\_at | TIMESTAMPTZ | Start timestamp |

| completed\_at | TIMESTAMPTZ | Completion timestamp |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Every simulation run must reference an exact scenario version.

2\. The baseline plan is optional, depending on the simulation mode.

3\. A generated plan is optional when optimization is not recomputed.

4\. Simulation input snapshots must be preserved.

5\. Simulation must not modify live team availability or active allocation plans.

6\. Every execution must have a unique run identifier.

7\. Simulation results must be reproducible from stored inputs and engine versions.



\## 9.6 Table: `simulation\_results`



\*\*Purpose:\*\* Stores detailed simulation outputs.



| Column | Data type | Constraints / description |

|---|---|---|

| result\_id | UUID | Primary key |

| simulation\_run\_id | UUID | Foreign key to simulation\_runs |

| entity\_type | VARCHAR(40) | TEAM, TASK, BUILDING, PLAN or SYSTEM |

| entity\_id | UUID | Related entity reference |

| result\_type | VARCHAR(80) | Result category |

| result\_data | JSONB | Detailed result information |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\## 9.7 Table: `simulation\_metrics`



\*\*Purpose:\*\* Stores numerical simulation metrics.



| Column | Data type | Constraints / description |

|---|---|---|

| simulation\_metric\_id | UUID | Primary key |

| simulation\_run\_id | UUID | Foreign key to simulation\_runs |

| metric\_name | VARCHAR(100) | Metric name |

| metric\_value | NUMERIC(20,6) | Metric value |

| metric\_unit | VARCHAR(40) | Metric unit |

| dimensions | JSONB | Additional metric dimensions |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Proposed simulation metrics



\- Task coverage.

\- Priority-weighted task coverage.

\- Team utilization.

\- Workload balance.

\- Total estimated cost.

\- Unassigned task count.

\- Schedule stability.

\- Reassignment count.

\- Predicted thermal improvement, where supported by Developer B's model.



\## 9.8 Table: `simulation\_comparisons`



\*\*Purpose:\*\* Stores comparisons between simulation results and a baseline.



| Column | Data type | Constraints / description |

|---|---|---|

| comparison\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| baseline\_simulation\_run\_id | UUID | Optional baseline simulation |

| baseline\_plan\_id | UUID | Optional baseline allocation plan |

| comparison\_simulation\_run\_id | UUID | Comparison simulation |

| comparison\_metrics | JSONB | Comparison measurements |

| comparison\_summary | TEXT | Comparison summary |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



Exactly one baseline source must be selected:



\- `baseline\_simulation\_run\_id`, or

\- `baseline\_plan\_id`.



The database or application validation must reject records that select neither source or both sources.



\## 9.9 Domain 4 Relationships



\- One scenario can have multiple versions.

\- One scenario version can contain multiple changes.

\- One scenario version can be used in multiple simulation runs.

\- One simulation run can contain multiple results and metrics.

\- One simulation comparison references one comparison simulation and exactly one baseline source.



\---



\# 10. Domain 5 — Performance Evaluation and Operational Records



\## 10.1 Purpose



This domain measures allocation quality, operational performance, solver performance and actual execution outcomes.



It distinguishes planned performance from actual operational performance.



It also allows Developer A's evaluation module to consume thermal and risk measurements owned by Developer B.



\## 10.2 Table: `evaluation\_runs`



\*\*Purpose:\*\* Stores individual evaluation executions.



| Column | Data type | Constraints / description |

|---|---|---|

| evaluation\_run\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| plan\_id | UUID | Allocation plan reference |

| evaluation\_type | VARCHAR(40) | ALLOCATION, COMPARATIVE or OPERATIONAL |

| evaluation\_name | VARCHAR(150) | Evaluation name |

| evaluation\_status | VARCHAR(30) | QUEUED, RUNNING, COMPLETED, FAILED or CANCELLED |

| metric\_definition\_version | VARCHAR(80) | Metric definition version |

| evaluation\_config | JSONB | Evaluation configuration |

| created\_by | UUID | Creator reference |

| started\_at | TIMESTAMPTZ | Execution start |

| completed\_at | TIMESTAMPTZ | Execution completion |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Every evaluation must identify the allocation plan being evaluated.

2\. Metric definitions must be versioned.

3\. Evaluation inputs must be preserved.

4\. Failed evaluations must not be treated as completed evaluations.

5\. Historical evaluations must not be silently overwritten.



\## 10.3 Table: `evaluation\_metrics`



\*\*Purpose:\*\* Stores numerical performance measurements.



| Column | Data type | Constraints / description |

|---|---|---|

| evaluation\_metric\_id | UUID | Primary key |

| evaluation\_run\_id | UUID | Foreign key to evaluation\_runs |

| metric\_name | VARCHAR(100) | Metric name |

| metric\_value | NUMERIC(20,6) | Metric value |

| metric\_unit | VARCHAR(40) | Metric unit |

| dimensions | JSONB | Additional metric dimensions |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Proposed metric categories



\*\*Allocation metrics\*\*



\- Task coverage.

\- Priority-weighted task coverage.

\- Unassigned task rate.

\- Critical task coverage.



\*\*Resource utilization metrics\*\*



\- Team utilization.

\- Workload balance.

\- Idle capacity.

\- Team workload distribution.



\*\*Operational metrics\*\*



\- Estimated cost.

\- Actual cost.

\- Average completion time.

\- Task delay.

\- Reassignment count.

\- Schedule stability.



\*\*Optimization metrics\*\*



\- Solver status.

\- Solver runtime.

\- Objective value.

\- Optimality gap.

\- Constraint violation count.



\*\*Thermal and risk evaluation\*\*



\- Risk coverage.

\- Predicted thermal improvement.

\- Observed thermal improvement.



Thermal and risk measurements remain owned by Developer B. Developer A consumes the authoritative measurements through agreed interfaces.



\## 10.4 Table: `evaluation\_results`



\*\*Purpose:\*\* Stores detailed evaluation findings.



| Column | Data type | Constraints / description |

|---|---|---|

| evaluation\_result\_id | UUID | Primary key |

| evaluation\_run\_id | UUID | Foreign key to evaluation\_runs |

| result\_category | VARCHAR(80) | Result category |

| entity\_type | VARCHAR(40) | Related entity type |

| entity\_id | UUID | Related entity reference |

| description | TEXT | Finding description |

| result\_data | JSONB | Detailed result information |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\## 10.5 Table: `evaluation\_comparisons`



\*\*Purpose:\*\* Stores comparative performance evaluations.



| Column | Data type | Constraints / description |

|---|---|---|

| comparison\_id | UUID | Primary key |

| organization\_id | UUID | Shared organization reference |

| operational\_scope\_id | UUID | Shared operational scope reference |

| baseline\_evaluation\_id | UUID | Optional baseline evaluation |

| comparison\_evaluation\_id | UUID | Comparison evaluation |

| baseline\_plan\_id | UUID | Optional baseline allocation plan |

| comparison\_plan\_id | UUID | Optional comparison allocation plan |

| comparison\_metrics | JSONB | Comparison measurements |

| comparison\_summary | TEXT | Comparison summary |

| created\_at | TIMESTAMPTZ | Creation timestamp |



The final comparison rules must define whether the baseline is identified through an evaluation run, an allocation plan or both.



The comparison must not combine records from unrelated organizations or operational scopes.



\## 10.6 Table: `assignment\_execution\_records`



\*\*Purpose:\*\* Stores actual operational execution information for assignments.



| Column | Data type | Constraints / description |

|---|---|---|

| execution\_record\_id | UUID | Primary key |

| assignment\_id | UUID | Foreign key to assignments |

| actual\_start\_time | TIMESTAMPTZ | Actual start time |

| actual\_end\_time | TIMESTAMPTZ | Actual completion time |

| actual\_team\_hours | NUMERIC(10,2) | Actual workload |

| actual\_cost | NUMERIC(14,2) | Actual cost, if available |

| execution\_status | VARCHAR(40) | NOT\_STARTED, IN\_PROGRESS, COMPLETED, DELAYED, PARTIALLY\_COMPLETED, FAILED or CANCELLED |

| notes | TEXT | Execution notes |

| recorded\_by | UUID | Recording user |

| created\_at | TIMESTAMPTZ | Creation timestamp |



\### Business rules



1\. Every execution record must reference a valid assignment.

2\. Actual start and end times must be validated.

3\. Actual team-hours must be non-negative.

4\. Estimated cost and actual cost must remain separate.

5\. Multiple progress records may be associated with an assignment if the execution workflow requires them.

6\. Execution history must be preserved.



\## 10.7 Domain 5 Relationships



\- One allocation plan can have multiple evaluation runs.

\- One evaluation run can have multiple metrics and results.

\- Evaluation comparisons can compare different plans or evaluation runs.

\- One assignment can have multiple execution records.

\- Thermal observations and post-intervention measurements remain under Developer B's ownership.



Developer A does not create a duplicate thermal-observation table. The evaluation module consumes the authoritative thermal records through the agreed interface.



\---



\# 11. Entity Relationships



\## 11.1 Team and Resource Relationships



\- One team can have multiple skills.

\- One skill can belong to multiple teams.

\- One team can have multiple availability records.

\- One team can have multiple shifts.

\- One team can have multiple assignments.



\## 11.2 Optimization Relationships



\- One optimization run has one input snapshot.

\- One optimization run produces at most one allocation plan in the initial design.

\- One allocation plan can contain multiple assignments.

\- One allocation plan can contain multiple unassigned tasks.

\- One optimization run can generate multiple metrics.

\- One allocation plan can have a parent plan representing its revision history.



\## 11.3 Disruption Relationships



\- One disruption can have multiple impact records.

\- One disruption can trigger multiple reallocation runs.

\- One reallocation run references one source allocation plan.

\- One reallocation run may generate one revised allocation plan.

\- One reallocation run can contain multiple reallocation changes.

\- One assignment can have multiple lifecycle events.



\## 11.4 Simulation Relationships



\- One scenario can have multiple versions.

\- One scenario version can have multiple changes.

\- One scenario version can be used by multiple simulation runs.

\- One simulation run can contain multiple results and metrics.

\- One simulation comparison references one comparison simulation and one baseline source.



\## 11.5 Evaluation Relationships



\- One allocation plan can have multiple evaluation runs.

\- One evaluation run can have multiple metrics and results.

\- One evaluation comparison compares baseline and comparison outputs.

\- One assignment can have multiple execution records.



\## 11.6 Relationship Diagram



```mermaid

erDiagram

&#x20;   TEAMS ||--o{ TEAM\_SKILLS : possesses

&#x20;   SKILLS ||--o{ TEAM\_SKILLS : assigned\_to

&#x20;   TEAMS ||--o{ TEAM\_AVAILABILITY : has

&#x20;   TEAMS ||--o{ TEAM\_SHIFTS : works

&#x20;   TEAMS ||--o{ ASSIGNMENTS : receives



&#x20;   OPTIMIZATION\_RUNS ||--|| OPTIMIZATION\_INPUT\_SNAPSHOTS : captures

&#x20;   OPTIMIZATION\_RUNS ||--o| ALLOCATION\_PLANS : generates

&#x20;   OPTIMIZATION\_RUNS ||--o{ OPTIMIZATION\_METRICS : measures



&#x20;   ALLOCATION\_PLANS ||--o{ ASSIGNMENTS : contains

&#x20;   ALLOCATION\_PLANS ||--o{ UNASSIGNED\_TASKS : records

&#x20;   ALLOCATION\_PLANS ||--o{ ALLOCATION\_PLANS : revises



&#x20;   DISRUPTIONS ||--o{ DISRUPTION\_IMPACTS : causes

&#x20;   DISRUPTIONS ||--o{ REALLOCATION\_RUNS : triggers

&#x20;   REALLOCATION\_RUNS ||--o{ REALLOCATION\_CHANGES : produces

&#x20;   ASSIGNMENTS ||--o{ ASSIGNMENT\_EVENTS : records



&#x20;   SCENARIOS ||--o{ SCENARIO\_VERSIONS : versions

&#x20;   SCENARIO\_VERSIONS ||--o{ SCENARIO\_CHANGES : contains

&#x20;   SCENARIO\_VERSIONS ||--o{ SIMULATION\_RUNS : executes

&#x20;   SIMULATION\_RUNS ||--o{ SIMULATION\_RESULTS : produces

&#x20;   SIMULATION\_RUNS ||--o{ SIMULATION\_METRICS : measures



&#x20;   ALLOCATION\_PLANS ||--o{ EVALUATION\_RUNS : evaluated

&#x20;   EVALUATION\_RUNS ||--o{ EVALUATION\_METRICS : measures

&#x20;   EVALUATION\_RUNS ||--o{ EVALUATION\_RESULTS : produces

&#x20;   ASSIGNMENTS ||--o{ ASSIGNMENT\_EXECUTION\_RECORDS : executed

```



The diagram represents logical relationships. The final physical ER diagram will be generated after table definitions and foreign keys are validated.



\---



\# 12. Cross-Module Integration



\## 12.1 Developer B Data Consumed by Developer A



Developer A's database and backend modules consume information from Developer B's domains.



| Developer B data | Developer A usage |

|---|---|

| Buildings | Geographical references for intervention tasks |

| Thermal observations | Thermal context for optimization and evaluation |

| Temperature predictions | Forecast-based scheduling inputs |

| Intervention windows | Scheduling eligibility constraints |

| Risk assessments | Intervention prioritization |

| Intervention tasks | Primary units of resource allocation |



\## 12.2 Intervention-Task Integration Contract



The intervention-task API should provide the information required by the optimization engine.



Proposed fields include:



\- `task\_id`

\- `building\_id`

\- `intervention\_type`

\- `risk\_information`

\- `thermal\_information`

\- `eligible\_intervention\_windows`

\- `estimated\_effort`

\- `estimated\_duration`

\- `required\_skills`

\- `equipment\_requirements`

\- `task\_status`

\- `source\_data\_version`



The exact field names and data types must match the approved API contract.



\## 12.3 External Identifiers



The following identifiers belong to Developer B's domains:



\- `building\_id`

\- `task\_id`

\- Thermal assessment identifiers.

\- Risk assessment identifiers.

\- Intervention-window identifiers.



Developer A may store these identifiers as external references.



Foreign keys to Developer B's tables will be added only after both developers confirm the physical table names, identifier types and migration dependencies.



\## 12.4 Integration Boundary



Developer A must not depend on Developer B's internal database implementation.



The preferred integration boundary is the documented API contract.



If both modules use one physical PostgreSQL database, coordinated foreign keys may be added where appropriate. If the modules later use independent databases, references must be validated through application-level integration.



\---



\# 13. Database Constraints and Integrity Rules



\## 13.1 Primary Keys



All primary entity identifiers use UUID.



Examples include:



\- `team\_id`

\- `skill\_id`

\- `run\_id`

\- `plan\_id`

\- `assignment\_id`

\- `disruption\_id`

\- `reallocation\_id`

\- `scenario\_id`

\- `simulation\_run\_id`

\- `evaluation\_run\_id`



Composite primary keys may be used for mapping tables such as `team\_skills`.



\## 13.2 Foreign Keys



Foreign keys should enforce relationships within the agreed shared database schema.



Examples:



\- `team\_skills.team\_id` → `teams.team\_id`

\- `team\_skills.skill\_id` → `skills.skill\_id`

\- `team\_availability.team\_id` → `teams.team\_id`

\- `team\_shifts.team\_id` → `teams.team\_id`

\- `optimization\_input\_snapshots.run\_id` → `optimization\_runs.run\_id`

\- `allocation\_plans.run\_id` → `optimization\_runs.run\_id`

\- `assignments.plan\_id` → `allocation\_plans.plan\_id`

\- `assignments.team\_id` → `teams.team\_id`

\- `unassigned\_tasks.plan\_id` → `allocation\_plans.plan\_id`

\- `optimization\_metrics.run\_id` → `optimization\_runs.run\_id`

\- `disruption\_impacts.disruption\_id` → `disruptions.disruption\_id`

\- `reallocation\_runs.disruption\_id` → `disruptions.disruption\_id`

\- `reallocation\_changes.reallocation\_id` → `reallocation\_runs.reallocation\_id`

\- `assignment\_events.assignment\_id` → `assignments.assignment\_id`

\- `scenario\_versions.scenario\_id` → `scenarios.scenario\_id`

\- `scenario\_changes.scenario\_version\_id` → `scenario\_versions.scenario\_version\_id`

\- `simulation\_runs.scenario\_version\_id` → `scenario\_versions.scenario\_version\_id`

\- `simulation\_metrics.simulation\_run\_id` → `simulation\_runs.simulation\_run\_id`

\- `evaluation\_metrics.evaluation\_run\_id` → `evaluation\_runs.evaluation\_run\_id`

\- `assignment\_execution\_records.assignment\_id` → `assignments.assignment\_id`



External foreign keys to Developer B's tables remain pending confirmation.



\## 13.3 Organization and Operational Scope



Organization and operational scope are common concepts across the platform.



Records belonging to a specific organization and operational scope should maintain the relevant identifiers.



The database should enforce consistency so that:



\- Teams belong to the correct organization.

\- Allocation plans belong to the correct organization and scope.

\- Assignments reference teams belonging to the same organization.

\- Disruptions and reallocation runs belong to the same scope as their plans.

\- Simulations and evaluations do not mix unrelated operational scopes.



The exact foreign keys depend on the agreed organization and operational-scope tables.



Where necessary, composite foreign keys should be considered to enforce organization-aware relationships.



\## 13.4 Time and Numeric Constraints



The following rules should be enforced through database constraints:



\- Start timestamps must precede end timestamps.

\- Positive workloads must be enforced.

\- Capacity values must not be negative.

\- Shift durations must be valid.

\- Break durations must not be negative.

\- Version numbers must be positive.

\- Metric values must use appropriate numeric precision.

\- Required identifiers and timestamps must not be NULL.



\## 13.5 Assignment Scheduling Constraints



The system must enforce:



1\. Assignments must reference valid teams and plans.

2\. Assignment start time must be earlier than end time.

3\. Workload must be positive.

4\. Team skills must satisfy task requirements.

5\. Teams must be available during assigned periods.

6\. Assignments must respect shift limits and capacity.

7\. Teams must not have conflicting reserved assignments.

8\. Completed and cancelled assignments must not reserve future capacity.

9\. Assigned workload must not exceed the task's remaining effort.

10\. Assignments must respect the task's eligible intervention windows.



PostgreSQL exclusion constraints may be used to prevent overlapping capacity reservations for the same team.



However, aggregate workload, skill compatibility, task effort and other scheduling constraints must also be validated by the application and optimization engine.



\## 13.6 Plan Integrity



\- Historical allocation plans must be preserved.

\- Plan revisions must retain their parent-plan relationships.

\- Only approved plans may become active.

\- Only one active capacity-reserving plan should exist per operational scope.

\- Plan activation must be transactional.

\- Concurrent activation requests must be controlled using appropriate locking or equivalent concurrency mechanisms.



\## 13.7 Snapshot Integrity



Optimization and simulation snapshots must preserve:



\- Input records.

\- Configuration.

\- Constraints.

\- Source data versions.

\- Engine version.

\- Creation timestamp.

\- Input integrity hash.



Snapshots must be treated as immutable historical records after execution.



\## 13.8 Metric Integrity



Metric records should use a consistent structure:



\- Metric name.

\- Metric value.

\- Unit.

\- Dimensions.

\- Associated run or evaluation identifier.



Metric uniqueness should be enforced using the associated run identifier, metric name and normalized dimensions where appropriate.



The final database implementation must define how JSONB dimensions are normalized or compared for uniqueness.



\---



\# 14. Data Types, Units and Naming Conventions



\## 14.1 Common Data Standards



| Data | Standard |

|---|---|

| Identifiers | UUID |

| Date and time | TIMESTAMPTZ, UTC |

| Temperature | Degrees Celsius |

| Geographic coordinates | WGS84 / EPSG:4326 |

| Team workload | Team-hours |

| Scheduling duration | Minutes |

| Distance | Explicitly defined distance unit |

| Currency | INR initially, configurable |

| Flexible configuration | JSONB |

| Boolean values | BOOLEAN |

| Table and column naming | Lowercase snake\_case |



\## 14.2 Team-Hour Definition



Team-hours represent the time consumed by a team working collectively.



For example:



A team working together for two hours consumes two team-hours, regardless of the number of team members.



Team-hours must not be confused with person-hours.



\## 14.3 Timestamp Standards



All stored timestamps must use timezone-aware PostgreSQL `TIMESTAMPTZ`.



UTC must be used for storage and API exchange.



Local time conversion should occur at the application or presentation layer.



\## 14.4 Currency Standards



INR is the initial proposed currency.



If multiple currencies are supported in the future, monetary records must store an explicit currency code rather than assuming that every amount uses INR.



\## 14.5 JSONB Usage



JSONB should be used for flexible information such as:



\- Optimization configurations.

\- Constraint configurations.

\- Input snapshots.

\- Scenario modifications.

\- Simulation results.

\- Metric dimensions.



JSONB should not replace relational columns for frequently queried identifiers, timestamps, statuses or relationships.



\---



\# 15. Indexing Strategy



Indexes should be created according to expected query patterns.



\## 15.1 Team and Resource Management



Recommended indexes:



\- Teams by organization and status.

\- Team skills by skill identifier.

\- Availability by team and time period.

\- Shifts by team and shift start.

\- Spatial index on team base locations.



\## 15.2 Optimization and Allocation



Recommended indexes:



\- Optimization runs by organization, scope and status.

\- Allocation plans by organization, scope and status.

\- Assignments by plan.

\- Assignments by team and scheduling period.

\- Assignments by task identifier.

\- Unassigned tasks by plan.

\- Optimization metrics by run.



\## 15.3 Disruption and Reallocation



Recommended indexes:



\- Disruptions by organization, scope and reported time.

\- Disruptions by status and type.

\- Disruption impacts by disruption and plan.

\- Reallocation runs by disruption.

\- Reallocation runs by source plan.

\- Assignment events by assignment and timestamp.



\## 15.4 Simulation and Scenario Management



Recommended indexes:



\- Scenarios by organization and scope.

\- Scenario versions by scenario and version.

\- Simulation runs by scenario version and creation time.

\- Simulation metrics by simulation run.

\- Simulation results by simulation run.



\## 15.5 Performance Evaluation



Recommended indexes:



\- Evaluation runs by plan and creation time.

\- Evaluation runs by organization and scope.

\- Evaluation metrics by evaluation run.

\- Evaluation results by evaluation run.

\- Execution records by assignment.



\## 15.6 Spatial Indexing



PostGIS spatial indexes should be used for applicable geographical columns.



For example, a GiST index can support spatial queries on team base locations.



Developer B is responsible for spatial indexes on building-related geographical records.



\## 15.7 JSONB Indexing



JSONB indexes should be introduced only when actual query patterns require them.



Indexes should not be added indiscriminately because unnecessary indexes increase storage and write overhead.



\---



\# 16. Database Migration Strategy



\## 16.1 Migration Management



The project proposes Alembic for version-controlled database schema changes.



Both developers must maintain one coordinated migration history if the project uses a shared physical database.



Each schema change must be represented by a migration file.



\## 16.2 Proposed Developer A Migration Sequence



| Migration | Description | Ownership |

|---|---|---|

| 001 | Team and Resource Management | Developer A |

| 002 | Optimization and Allocation | Developer A |

| 003 | Disruption and Dynamic Reallocation | Developer A |

| 004 | Simulation and Scenario Management | Developer A |

| 005 | Performance Evaluation and Operational Records | Developer A |



Shared prerequisites and Developer B migrations must be coordinated with this sequence.



\## 16.3 Migration Dependencies



The proposed dependency order is:



1\. Confirm organization and operational-scope entities.

2\. Confirm user and access-control identifiers.

3\. Confirm Developer B's building and intervention-task identifiers.

4\. Establish PostgreSQL and required extensions.

5\. Establish the shared migration history.

6\. Implement team and resource tables.

7\. Implement optimization and allocation tables.

8\. Implement disruption and reallocation tables.

9\. Implement scenarios and simulation tables.

10\. Implement execution and evaluation tables.

11\. Add final indexes and integrity constraints.

12\. Execute cross-module database tests.



\## 16.4 Migration Rules



\- Every schema change must have a migration file.

\- Existing migrations must not be edited after being applied to shared environments.

\- Destructive changes require joint approval.

\- Migrations must be tested before merging.

\- Both developers must coordinate shared migration revisions.

\- Database changes must be backed up before production deployment.

\- Rollback procedures must be documented.

\- Migration conflicts must be resolved through coordinated review rather than independent revision changes.



\---



\# 17. Transaction and Concurrency Management



Certain database operations require transactional handling.



These include:



1\. Allocation plan creation.

2\. Allocation plan activation.

3\. Reallocation completion.

4\. Assignment status transitions and event recording.

5\. Simulation completion.

6\. Evaluation completion.



\## 17.1 Optimization Transaction Workflow



Optimization and simulation calculations may take significant time.



The application should not hold a database transaction open while the solver performs a long-running calculation.



The recommended process is:



1\. Retrieve the required input records.

2\. Create an immutable input snapshot.

3\. Execute optimization outside the database transaction.

4\. Validate the resulting allocation.

5\. Persist the allocation plan and assignments in a short transaction.

6\. Activate the plan through a separate controlled transaction.



\## 17.2 Allocation Plan Activation



Plan activation must use concurrency protection.



The system must prevent two competing plans from becoming active simultaneously within the same operational scope.



The implementation may use:



\- Database transactions.

\- Row-level locking.

\- Scope-level locking.

\- Appropriate unique or partial unique indexes.

\- Application-level validation.



The exact mechanism will be selected during implementation.



\## 17.3 Reallocation Concurrency



Concurrent reallocation processes must not silently overwrite one another.



The application must verify that the source plan is still the expected active plan before activating a revised plan.



If the active plan has changed during computation, the reallocation result must be revalidated or rejected.



\## 17.4 Assignment Event Transactions



When an assignment status changes, the corresponding assignment event should be recorded in the same transaction.



This prevents assignment state and historical event records from becoming inconsistent.



\---



\# 18. Data Lifecycle and Historical Versioning



\## 18.1 Optimization Lifecycle



An optimization run follows:



`QUEUED → RUNNING → COMPLETED / FAILED / CANCELLED`



Solver status is stored separately:



`OPTIMAL / FEASIBLE / INFEASIBLE / UNKNOWN / TIME\_LIMIT`



A completed optimization may generate an allocation plan.



\## 18.2 Allocation Plan Lifecycle



The proposed plan lifecycle is:



`DRAFT → IN\_REVIEW → APPROVED → ACTIVE → SUPERSEDED`



A plan may also be cancelled.



A new optimization or reallocation should create a new plan rather than silently overwrite an existing plan.



The `parent\_plan\_id` relationship should preserve the lineage of revised plans.



\## 18.3 Assignment Lifecycle



The proposed assignment lifecycle is:



`PROPOSED → SCHEDULED → CONFIRMED → IN\_PROGRESS → COMPLETED`



Assignments may also transition to:



\- `DISRUPTED`

\- `CANCELLED`



Transitions must follow the agreed operational rules and be recorded in `assignment\_events`.



\## 18.4 Disruption Lifecycle



The proposed disruption lifecycle is:



`REPORTED → CONFIRMED → PROCESSING → RESOLVED`



A disruption may also be dismissed when it is found to be invalid or no longer relevant.



\## 18.5 Simulation Lifecycle



The proposed simulation lifecycle is:



`DRAFT SCENARIO → READY SCENARIO → SIMULATION RUN → RESULTS GENERATED`



Scenario versions used by completed simulations must remain immutable.



Subsequent scenario changes must create a new version.



\## 18.6 Evaluation Lifecycle



An evaluation follows:



`QUEUED → RUNNING → COMPLETED / FAILED / CANCELLED`



Completed evaluation results must retain their original inputs and metric definitions.



\## 18.7 Historical Data Preservation



The database should preserve:



\- Optimization input snapshots.

\- Previous allocation plans.

\- Assignment history.

\- Reallocation history.

\- Scenario versions.

\- Simulation inputs and results.

\- Evaluation results.

\- Assignment execution records.



Historical records must not be silently overwritten merely because a newer plan or execution has been created.



\---



\# 19. Security and Access Control



\## 19.1 Proposed Application Roles



| Role | Responsibility |

|---|---|

| Administrator | Manage organizations, users, teams and system settings |

| Operations Manager | Manage plans, assignments, disruptions and approvals |

| Analyst | Run and view optimization, simulation and evaluation |

| Viewer | Read-only access to operational and analytical information |



\## 19.2 Security Rules



1\. Authorization must be enforced by the backend.

2\. Frontend restrictions must not be treated as the security boundary.

3\. Database credentials must be managed through environment variables or secure configuration.

4\. Credentials must never be committed to Git.

5\. Organization-level data isolation must be enforced.

6\. Sensitive operational records must have appropriate audit history.

7\. Database users should receive only the permissions required for their responsibilities.

8\. Production and development credentials should be separated.



\---



\# 20. Data Retention and Backup



\## 20.1 Data Retention



The system should preserve historical operational and analytical records, including:



\- Optimization runs.

\- Allocation plan versions.

\- Reallocation runs and changes.

\- Assignment events.

\- Scenario versions.

\- Simulation results.

\- Evaluation results.

\- Assignment execution records.



The final retention period will depend on project requirements and available storage.



\## 20.2 Backup Strategy



The production database should have an appropriate backup and recovery process.



The implementation should define:



\- Backup frequency.

\- Backup storage location.

\- Backup retention period.

\- Recovery procedures.

\- Restore testing.

\- Responsibilities for backup verification.



Backup and restore procedures must be documented before production deployment.



\---



\# 21. Testing and Validation Strategy



The database must be tested at multiple levels.



\## 21.1 Schema Tests



Validate:



\- Table creation.

\- Column data types.

\- Primary keys.

\- Foreign keys.

\- Unique constraints.

\- NOT NULL constraints.

\- CHECK constraints.

\- Index creation.



\## 21.2 Team and Resource Tests



Validate:



\- Team creation.

\- Skill assignment.

\- Availability records.

\- Shift creation.

\- Invalid overlapping reservations.

\- Team capacity restrictions.



\## 21.3 Optimization Tests



Validate:



\- Optimization run creation.

\- Input snapshot creation.

\- Allocation plan persistence.

\- Assignment persistence.

\- Unassigned-task persistence.

\- Solver status storage.

\- Historical plan preservation.



\## 21.4 Disruption Tests



Validate:



\- Disruption registration.

\- Impact identification.

\- Reallocation run creation.

\- Revised plan generation.

\- Reallocation change history.

\- Preservation of completed assignments.

\- Concurrency protection.



\## 21.5 Simulation Tests



Validate:



\- Scenario creation.

\- Scenario versioning.

\- Simulation input preservation.

\- Simulation isolation from live operational data.

\- Result and metric persistence.

\- Baseline comparison integrity.



\## 21.6 Evaluation Tests



Validate:



\- Evaluation run creation.

\- Metric persistence.

\- Comparison records.

\- Assignment execution records.

\- Separation of planned and actual measurements.

\- Separation of predicted and observed thermal outcomes.



\## 21.7 Integration Tests



Validate the exchange of data between Developer A and Developer B.



In particular:



\- Intervention-task identifiers are consistent.

\- Building identifiers are consistent.

\- Required task attributes are available to optimization.

\- Intervention windows are respected.

\- Risk and priority information are interpreted consistently.

\- External data versions are preserved in optimization snapshots.



\---



\# 22. Known Limitations and Pending Decisions



The following decisions remain open and must be reviewed before the schema is finalized.



| Decision | Responsible party | Status |

|---|---|---|

| Organization table and identifier definition | Both | Pending |

| Operational-scope table and identifier definition | Both | Pending |

| User and authentication identifier integration | Both | Pending |

| Building and intervention-task identifiers | Developer B / Both | Pending |

| Final intervention-task schema and API | Developer B / Both | Pending |

| Team capacity definition per shift | Developer A | Proposed |

| Multi-team task allocation rules | Developer A / Both | Pending |

| Task effort and workload-splitting rules | Developer A / Developer B | Pending |

| Final allocation-plan lineage constraints | Developer A | Pending |

| Active-plan scope and concurrency rules | Developer A | Pending |

| Grouping multiple disruptions in one reallocation run | Developer A | Deferred |

| Mathematical definitions of reallocation strategies | Developer A | Pending |

| Optimization objective weights | Developer A | Pending |

| Final metric definitions and formulas | Developer A | Pending |

| Risk-score scale | Developer B | Pending |

| Thermal-load scale and units | Developer B | Pending |

| Authoritative source of thermal observations | Developer B / Both | Pending |

| Scenario immutability enforcement | Developer A | Pending |

| Shared Alembic migration ownership | Both | Pending |

| PostgreSQL version and extensions | Both | Pending |

| Final consolidated ER diagram | Both | Pending |



\## 22.1 Important Design Limitations



1\. The current schema is a logical design and has not yet been validated through executable SQL migrations.

2\. External building and task references are not yet connected to confirmed Developer B tables.

3\. The final mathematical optimization model may require additional fields or constraints.

4\. The precise task-splitting policy remains to be finalized.

5\. The final capacity model must be validated against the scheduling formulation.

6\. Advanced equipment and material allocation is outside the initial resource optimization scope.

7\. The final implementation of organization-aware foreign keys depends on shared schema agreement.

8\. Metric definitions must be finalized before performance comparisons can be considered authoritative.



\---



\# 23. Implementation Roadmap



Database implementation should proceed in coordinated stages.



\## Stage 1 — Database Foundation



\- Confirm the PostgreSQL version.

\- Configure the development database.

\- Enable PostGIS if required.

\- Establish common UUID conventions.

\- Establish timestamp and unit conventions.

\- Configure SQLAlchemy.

\- Configure Alembic.

\- Establish the shared migration history.



\## Stage 2 — Team and Resource Management



Implement:



\- `teams`

\- `skills`

\- `team\_skills`

\- `team\_availability`

\- `team\_shifts`



Validate team eligibility, skill relationships, shifts and availability.



\## Stage 3 — Optimization and Allocation



Implement:



\- `optimization\_runs`

\- `optimization\_input\_snapshots`

\- `allocation\_plans`

\- `assignments`

\- `unassigned\_tasks`

\- `optimization\_metrics`



Validate optimization persistence, plan creation, assignment constraints and historical snapshots.



\## Stage 4 — Disruption and Reallocation



Implement:



\- `disruptions`

\- `disruption\_impacts`

\- `reallocation\_runs`

\- `reallocation\_changes`

\- `assignment\_events`



Validate impact analysis, reallocation history and concurrency handling.



\## Stage 5 — Simulation and Scenarios



Implement:



\- `scenarios`

\- `scenario\_versions`

\- `scenario\_changes`

\- `simulation\_runs`

\- `simulation\_results`

\- `simulation\_metrics`

\- `simulation\_comparisons`



Validate immutable scenario versions and simulation isolation.



\## Stage 6 — Performance Evaluation



Implement:



\- `evaluation\_runs`

\- `evaluation\_metrics`

\- `evaluation\_results`

\- `evaluation\_comparisons`

\- `assignment\_execution\_records`



Validate planned versus actual performance and evaluation history.



\## Stage 7 — Cross-Module Integration



\- Connect agreed building and task identifiers.

\- Validate Developer B's intervention-task API.

\- Integrate thermal and risk information.

\- Verify source data versioning.

\- Test cross-module workflows.

\- Validate foreign keys where appropriate.



\## Stage 8 — Final Validation



\- Run schema tests.

\- Run migration tests.

\- Validate constraints.

\- Validate indexes.

\- Test allocation and reallocation transactions.

\- Test simulation isolation.

\- Test historical data preservation.

\- Complete cross-team database review.



\---



\# 24. Final Database Structure



The proposed Developer A database contains the following 28 tables.



| Domain | Tables | Count |

|---|---|---:|

| Team and Resource Management | `teams`, `skills`, `team\_skills`, `team\_availability`, `team\_shifts` | 5 |

| Optimization and Allocation | `optimization\_runs`, `optimization\_input\_snapshots`, `allocation\_plans`, `assignments`, `unassigned\_tasks`, `optimization\_metrics` | 6 |

| Disruption and Dynamic Reallocation | `disruptions`, `disruption\_impacts`, `reallocation\_runs`, `reallocation\_changes`, `assignment\_events` | 5 |

| Simulation and Scenario Management | `scenarios`, `scenario\_versions`, `scenario\_changes`, `simulation\_runs`, `simulation\_results`, `simulation\_metrics`, `simulation\_comparisons` | 7 |

| Performance Evaluation | `evaluation\_runs`, `evaluation\_metrics`, `evaluation\_results`, `evaluation\_comparisons`, `assignment\_execution\_records` | 5 |

| \*\*Total\*\* | | \*\*28\*\* |



Developer B's building, thermal intelligence, intervention-window, risk and intervention-task tables are maintained separately under Developer B's ownership and are not included in this count.



\---



\# 25. Conclusion



The proposed HeatWindow database architecture provides a structured foundation for team management, multi-period optimization, resource allocation, disruption handling, dynamic reallocation, scenario simulation and performance evaluation.



The design separates Developer A and Developer B responsibilities while establishing consistent data standards and integration boundaries.



Developer A owns the database domains supporting:



\- Team and resource management.

\- Optimization and allocation.

\- Disruption and dynamic reallocation.

\- Simulation and scenario management.

\- Performance evaluation and operational records.



Developer B owns the database domains supporting:



\- Building and geographical management.

\- Thermal observations and temperature predictions.

\- Intervention windows.

\- Risk assessment.

\- Intervention task generation.



The proposed architecture uses a shared logical database with coordinated ownership and migration management.



The database design will be considered finalized only after:



1\. Cross-team review.

2\. Agreement on common identifiers.

3\. Approval of the intervention-task contract.

4\. Validation of entity relationships.

5\. Finalization of the physical schema.

6\. SQL migration testing.

7\. Integration testing.



\*\*Document Status:\*\* Proposed — Pending Cross-Team Review and Approval.



\*\*Important:\*\* This document is a database design specification. It does not indicate that PostgreSQL tables, SQLAlchemy models, Alembic migrations or database constraints have already been implemented.
