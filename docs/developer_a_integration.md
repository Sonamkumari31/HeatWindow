# HeatWindow – Developer Integration Guide

## 1. Integration Status

**Developer A:** Frontend implementation
**Developer B:** Kunjana Panthy – Backend implementation

**Final integration baseline:** `5d2f51ae1ba092b94c40ec2415ec38c480170813`

The final integration baseline includes the backend S3 assessment report storage implementation from commit `44fa0e4dc8a0fa94756275755e66ab361015a9e2`.

The backend and frontend feature implementations have been integrated. No additional merge between the two feature branches is required.

## 2. Backend Setup

From the repository root:

```cmd
cd backend
conda activate heatwindow
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Swagger documentation:

`http://127.0.0.1:8000/docs`

OpenAPI specification:

`http://127.0.0.1:8000/openapi.json`

## 3. Backend API

Core endpoints include:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health |
| GET | `/api/scenario` | Retrieve synthetic scenario |
| POST | `/api/thermal/predict` | Thermal prediction |
| POST | `/api/heat-window/calculate` | Heat Window calculation |
| POST | `/api/risk/calculate` | Building risk calculation |
| POST | `/api/reports/assessment` | Generate and store an assessment report |

The application also includes incident, scheduling, optimization and disruption-related API functionality. Consult the current OpenAPI specification for exact request and response schemas.

### Assessment Report Storage

`POST /api/reports/assessment` accepts a validated thermal request containing:

- A scenario snapshot.
- Optional `heating_allocations_kw`.

The endpoint:

1. Validates the request.
2. Runs scenario analysis.
3. Generates a JSON assessment report.
4. Uploads the report to the configured S3-compatible object storage.
5. Returns HTTP 201 with the report ID, scenario ID, bucket and object key.

Stored report objects use the key format:

`assessments/{report_id}.json`

The endpoint currently supports report upload, not report retrieval through an API endpoint.

## 4. S3-Compatible Storage Configuration

The backend uses Boto3 for assessment report storage.

Configuration is managed through environment variables:

| Variable | Default |
|---|---|
| `HEATWINDOW_S3_ENABLED` | `false` |
| `HEATWINDOW_S3_ENDPOINT_URL` | Unset |
| `HEATWINDOW_S3_BUCKET` | Unset |
| `HEATWINDOW_S3_REGION` | `us-east-1` |
| `AWS_ACCESS_KEY_ID` | Unset |
| `AWS_SECRET_ACCESS_KEY` | Unset |

### LocalStack configuration

The verified local setup uses:

- LocalStack S3 endpoint: `http://localhost:4566`
- Bucket: `heatwindow-reports`
- Region: `us-east-1`
- Local test credentials: `test`

For a backend running inside Docker, use:

`http://host.docker.internal:4566`

Enable the storage integration using the environment variables above.

**Implementation limitation:** The current storage configuration explicitly restricts endpoint hostnames to local endpoints, including LocalStack. Direct connection to an actual Amazon S3 endpoint is not implemented in this release.

### End-to-end verification

The assessment report workflow was independently tested using the integrated backend commit.

Verified operations:

- Backend Docker container startup and health check.
- Scenario retrieval.
- Assessment report generation through the API.
- HTTP 201 response.
- Upload to the LocalStack `heatwindow-reports` bucket.
- Object listing and download.
- Successful parsing and inspection of the downloaded JSON report.

The downloaded report contained six thermal predictions, six Heat Window results, six ranked building risks and summary metrics.

This demonstrates successful local S3-compatible storage integration. It does not constitute an actual AWS cloud deployment.

## 5. Frontend Integration

Frontend development server:

`http://localhost:5173`

The frontend API base URL is configured through:

`VITE_API_BASE_URL`

For local development, the frontend can use:

`http://127.0.0.1:8000`

When using a different backend port, configure the corresponding local URL in the frontend environment file.

The backend must allow the frontend origin through `HEATWINDOW_CORS_ORIGINS`.

The frontend consumes backend APIs for scenario data, thermal intelligence, risk assessment and other supported workflows.

The frontend does not currently provide a dedicated assessment-report storage interface. The report endpoint can be demonstrated separately through Swagger or an API request.

## 6. Scenario Analysis

The reusable scenario analysis service is located at:

`backend/app/services/scenario_analysis.py`

Example:

```python
from app.data.synthetic_scenario import generate_scenario
from app.services.scenario_analysis import analyze_scenario

scenario = generate_scenario()

baseline = analyze_scenario(scenario)

heated = analyze_scenario(
    scenario,
    {"B001": 20.0},
)
```

The analysis returns:

- Thermal predictions.
- Heat Window results.
- Ranked building risks.
- Scenario summary metrics.

## 7. Resource Allocation and Optimization

Resource allocation and feasibility-aware optimization are distinct from scenario analysis and risk ranking.

The project contains optimization-related workflows and interfaces, but a fully validated automated resource-allocation optimizer should not be claimed as implemented.

The following remain important engineering requirements for future development:

1. Receive a validated scenario snapshot.
2. Calculate baseline thermal conditions and risks.
3. Determine feasible resource allocations.
4. Convert electrical resource capacity into delivered thermal power using a defined conversion model.
5. Recalculate thermal forecasts and Heat Windows.
6. Recalculate risk scores.
7. Evaluate intervention benefits.
8. Return allocation decisions with explanations.

These steps describe the intended optimization workflow, not a claim that every step is currently implemented.

## 8. Important Engineering Constraints

- Generator capacity represents electrical power.
- Heater capacity represents delivered thermal power.
- Electrical and thermal capacities must not be added without a defined conversion model.
- Building heating power must not exceed applicable capacity.
- Resource availability must be respected.
- Resource energy budgets must be enforced by any future feasibility-aware optimizer.
- Heat Window `null` means no threshold crossing within the forecast horizon.
- Heat Window zero means the building is initially at or below the threshold.
- Risk ranking is not itself an allocation decision.
- Results must be matched using `building_id`.

## 9. Risk Model Considerations

The weighted risk model is a proposed MVP heuristic, not a clinically or operationally validated safety standard.

Current model considerations include:

- Thermal urgency reaches zero beyond six hours.
- An initially below-threshold building retains its immediate-action flag under the current model.
- Risk scores should be interpreted alongside predicted recovery, temperature deficits and Heat Window results.

All emergency scenarios and safety thresholds are synthetic prototype assumptions.

## 10. Testing and Validation

Frontend validation:

```cmd
cd frontend
npm run lint
npm run build
```

Both commands have passed on the final integration baseline.

Backend validation commands:

```cmd
cd backend
python -m pip check
python -m compileall -q app
python -m pytest tests/ -q
```

The backend owner reported 262 automated tests passing, including 10 S3-specific tests, with zero failures.

Docker validation and LocalStack S3 end-to-end verification were also completed.

The reported backend test count should be reconfirmed by running the commands above against the final release checkout before publishing the final release.

## 11. Deployment Status

The application has been tested locally using Docker and LocalStack.

The following are not claimed as completed:

- Actual AWS cloud deployment.
- Production Amazon S3 report storage.
- Production frontend hosting through S3 and CloudFront.
- Production load testing.
- Comprehensive authentication and rate limiting.
- Persistent production database deployment.

The proposed frontend hosting architecture remains React + Vite hosted through Amazon S3 and CloudFront.

## 12. Known Limitations

- Synthetic emergency scenario data.
- Simplified first-order RC thermal model.
- Constant heating power within each forecast.
- Proposed weighted risk model.
- No persistent production database.
- No production load testing.
- No comprehensive authentication or rate limiting.
- Fully validated automated resource allocation remains future work.
- Actual AWS cloud deployment remains pending.

HeatWindow is a decision-support prototype, not a validated emergency safety or medical system.
