# HeatWindow



**Thermal Intelligence and Optimized Emergency Resource Allocation Platform**



HeatWindow is a thermal operations platform designed to support building thermal monitoring, heating intervention analysis, risk assessment, resource allocation, incident management, and disruption-aware planning during cold-weather emergencies.



## Problem



During extreme cold conditions, vulnerable occupants and buildings with inadequate indoor temperatures may require urgent heating interventions. Limited heating resources make it important to identify priorities, evaluate intervention feasibility, and understand the impact of disruptions.



HeatWindow provides an integrated interface and backend framework for exploring these operational decisions.



## Solution



HeatWindow combines a React-based operational dashboard with a FastAPI backend. It brings together thermal prediction, risk assessment, resource-constrained optimization, heating schedule evaluation, incident management, and scenario simulation.



## Key Features



- **Command Overview:** Scenario-level operational overview.

- **Thermal Intelligence:** Building thermal conditions and prediction.

- **Risk Assessment:** Building risk information and prioritization.

- **Intervention Windows:** Heating intervention analysis.

- **Optimization \& Allocation:** Resource-constrained allocation workflows.

- **24-Hour Heating Schedule:** Heating schedule evaluation and feasibility checks.

- **Disruption \& Reallocation:** Disruption simulation and reassessment.

- **Simulation Lab:** Scenario and disruption experiments.

- **Incident Center:** Incident creation, tracking, and status updates.

- **Performance \& Evaluation:** Simulation and performance metrics.



The interface displays empty states when backend records or endpoints are unavailable rather than inventing operational data.



## Technology Stack



| Component | Technologies |

|---|---|

| Frontend | React, Vite, React Router, Tailwind CSS, Recharts |

| Backend | Python, FastAPI, Pydantic |

| Testing | Pytest |

| Containerization | Docker |



**Planned hosting architecture:** Amazon S3 and CloudFront for the frontend, with AWS container hosting for the backend. Production deployment is subject to AWS account access and team coordination; these services are not represented as already deployed.



## System Architecture



The application follows a frontend-backend architecture:



1\. The React frontend provides the operational interface.

2\. A centralized frontend API service communicates with the backend.

3\. The FastAPI backend exposes endpoints for scenario data, thermal prediction, heat-window calculation, risk calculation, optimization, disruption simulation, scheduling, and incident management.

4\. Backend responses supply operational values displayed by the frontend.



See the `docs/` directory for architecture and API documentation.



## Repository Structure



```text

HeatWindow/

├── backend/

│   ├── app/

│   ├── tests/

│   ├── Dockerfile

│   ├── requirements.txt

│   └── .env.example

├── frontend/

│   ├── src/

│   ├── public/

│   ├── docs/

│   ├── package.json

│   └── .env.example

├── docs/

├── .github/

├── .gitignore

└── README.md

```



## Local Setup



### 1. Backend



Requirements: Python and pip.



From the repository root:



```cmd

cd backend

python -m venv .venv

.venv\Scripts\activate

pip install -r requirements.txt

copy .env.example .env

uvicorn app.main:app --reload

```



The backend runs at:



`http://127.0.0.1:8000`



API documentation:



`http://127.0.0.1:8000/docs`



Health endpoint:



`http://127.0.0.1:8000/api/health`



### 2. Frontend



Open another terminal from the repository root:



```cmd

cd frontend

npm install

```



Configure the API base URL using the frontend environment template. For local development, the backend URL is:



`http://127.0.0.1:8000`



Start the frontend:



```cmd

npm run dev

```



### 3. Production Build



From the frontend directory:



```cmd

npm run build

npm run preview

```



Vite generates the production build in `frontend/dist/`. The generated build output should not be committed to Git.



## Documentation



Additional documentation is available in:



- `docs/` — project architecture, API contracts, and backend design documentation.

- `frontend/README.md` — frontend setup, build, and hosting instructions.

- `frontend/docs/` — frontend architecture documentation.



Some detailed API and database documents describe proposed future capabilities. They should not be interpreted as proof that those capabilities or a production database have been implemented.



## Implementation Notes and Limitations



- The current demonstration scenario uses synthetic data, not real-world observations.

- Operational results depend on the implemented backend APIs.

- Some dashboard sections display empty states where corresponding backend records or APIs are unavailable.

- Settings currently provide frontend demonstration functionality and do not imply persistent configuration.

- The detailed database architecture is a proposed design, not confirmation of a deployed production database.

- Backend modelling, optimization logic, and persistence are separate from frontend responsibilities.



## Future Scope



- Production deployment of the frontend and backend on AWS.

- Persistent production database and operational data management.

- Expanded intervention and resource lifecycle management.

- Further validation of optimization and scheduling methods.

- Evaluation using realistic operational datasets.



## Project



**HeatWindow — Thermal Operations Platform**



Built for the Bharat Builds / AWS Builder Center hackathon initiative.
