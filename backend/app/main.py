
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.scenario import router as scenario_router
from app.api.thermal import router as thermal_router
from app.api.heat_window import router as heat_window_router
from app.api.risk import router as risk_router
from app.api.optimization import router as optimization_router


app = FastAPI(
    title="HeatWindow API",
    description="Emergency Thermal Intelligence & Resource Allocation System",
    version="0.1.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Welcome to HeatWindow API",
        "version": "0.1.0",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "HeatWindow Backend",
        "version": "0.1.0",
    }


app.include_router(scenario_router)
app.include_router(thermal_router)
app.include_router(heat_window_router)
app.include_router(risk_router)
app.include_router(optimization_router)
