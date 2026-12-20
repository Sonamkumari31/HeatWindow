from app.utils.logging import configure_logging
from app.middleware.request_logging import RequestLoggingMiddleware

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.middleware.request_size import RequestSizeLimitMiddleware

from app.api.scenario import router as scenario_router
from app.api.thermal import router as thermal_router
from app.api.heat_window import router as heat_window_router
from app.api.risk import router as risk_router
from app.api.optimization import router as optimization_router
from app.api.disruption import router as disruption_router
from app.api.scheduling import router as scheduling_router
from app.api.incidents import router as incidents_router
from app.api.reports import router as reports_router


settings = get_settings()

logger = configure_logging(settings.log_level)
logger.info(
    "backend_initialized",
    extra={"environment": settings.environment},
)

app = FastAPI(
    debug=settings.debug,
    title=settings.app_name,
    description="Emergency Thermal Intelligence & Resource Allocation System",
    version=settings.app_version,
)

app.add_middleware(
    RequestSizeLimitMiddleware,
    max_bytes=settings.max_request_size_bytes,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Welcome to HeatWindow API",
        "version": settings.app_version,
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "HeatWindow Backend",
        "version": settings.app_version,
    }


app.include_router(scenario_router)
app.include_router(thermal_router)
app.include_router(heat_window_router)
app.include_router(risk_router)
app.include_router(optimization_router)
app.include_router(disruption_router)
app.include_router(scheduling_router)
app.include_router(incidents_router)
app.include_router(reports_router)

app.add_middleware(RequestLoggingMiddleware)
