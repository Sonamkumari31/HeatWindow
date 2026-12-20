# HeatWindow Backend Deployment Guide

## 1. Backend Stack

- Python 3.12
- FastAPI
- Pydantic
- Uvicorn
- NumPy
- Pytest
- Docker
- GitHub Actions

## 2. Local Development

From the repository root:

    conda activate heatwindow
    cd backend
    python -m pip install -r requirements.txt
    python -m uvicorn app.main:app --reload

Backend port: 8000
Frontend development port: 5173

## 3. Backend API Endpoints

| Method | Endpoint |
|--------|----------|
| GET | /api/health |
| GET | /api/scenario |
| POST | /api/thermal/predict |
| POST | /api/heat-window/calculate |
| POST | /api/risk/calculate |

Interactive API documentation: /docs
OpenAPI specification: /openapi.json

## 4. Environment Configuration

Configuration is managed through environment variables.

| Variable | Default |
|----------|---------|
| HEATWINDOW_APP_NAME | HeatWindow API |
| HEATWINDOW_APP_VERSION | 0.1.0 |
| HEATWINDOW_ENVIRONMENT | development |
| HEATWINDOW_DEBUG | false |
| HEATWINDOW_LOG_LEVEL | INFO |
| HEATWINDOW_MAX_REQUEST_SIZE_BYTES | 2097152 |

HEATWINDOW_CORS_ORIGINS accepts a JSON array of
allowed frontend origins.

See backend/.env.example for development configuration.

Production requirements:

- Set environment to production.
- Disable debug mode.
- Configure explicit HTTPS frontend origins.
- Never commit credentials or private environment files.

## 5. Docker Deployment

From the repository root:

    docker build -t heatwindow-backend:latest ./backend

Run the container:

    docker run --rm -p 8000:8000 \
      -e HEATWINDOW_ENVIRONMENT=production \
      -e HEATWINDOW_DEBUG=false \
      -e HEATWINDOW_CORS_ORIGINS='[]' \
      heatwindow-backend:latest

The empty CORS list is suitable for isolated backend
testing. Configure the deployed frontend origin before
connecting the production frontend.

The container runs as a non-root user and includes
an automated health check.

## 6. Continuous Integration

GitHub Actions workflows:

- Backend CI
- Backend Docker Validation

Validation includes:

- Dependency installation
- Dependency compatibility checks
- Python compilation
- Automated backend tests
- Docker image build
- Container health verification
- API smoke tests
- Non-root container verification

## 7. Monitoring

The backend generates structured JSON logs on stdout.

Request logs include:

- UTC timestamp
- Log level
- Request identifier
- HTTP method
- Request path
- Response status
- Execution duration

Requests receive a server-generated X-Request-ID
header on handled responses.

Request bodies, authorization headers and query
strings are intentionally excluded from custom logs.

Container stdout can be collected by AWS CloudWatch
after cloud infrastructure is configured.

## 8. Computational Safeguards

Current proposed MVP limits:

| Parameter | Maximum |
|-----------|---------|
| Buildings | 100 |
| Resources | 200 |
| Weather points | 673 |
| Forecast horizon | 168 hours |
| Default request body | 2 MiB |

These limits are engineering defaults and have not
been established through production load testing.

## 9. Backend Orchestration

The reusable internal service is located at:

    backend/app/services/scenario_analysis.py

Example usage:

    from app.data.synthetic_scenario import generate_scenario
    from app.services.scenario_analysis import analyze_scenario

    scenario = generate_scenario()

    baseline = analyze_scenario(scenario)

    heated = analyze_scenario(
        scenario,
        {"B001": 20.0},
    )

The service returns:

- Thermal predictions
- Heat Window results
- Ranked building risks
- Scenario summary metrics

The service does not perform resource allocation
or enforce generator and heater feasibility.

## 10. Testing

From the backend directory:

    python -m pip check
    python -m compileall -q app
    python -m pytest tests/ -q

Developer B local validation on December 18, 2026:

- 178 tests passed
- Zero failed tests
- One known Starlette TestClient deprecation warning

## 11. AWS Deployment Status

Docker packaging and automated container validation
have been implemented.

Actual AWS deployment remains pending account
verification, hosting service selection, permissions,
cost review and frontend configuration.

No cloud deployment is claimed at this stage.

## 12. Known Limitations

- Synthetic emergency scenario data.
- Simplified first-order RC thermal model.
- Constant heating power within each forecast.
- Proposed weighted risk model.
- No persistent database in the MVP.
- No production load testing.
- No comprehensive authentication or rate limiting.
- Resource feasibility belongs to the allocation engine.
- Final integration with decision intelligence is pending.

HeatWindow is a decision-support prototype, not a
validated emergency safety or medical system.
