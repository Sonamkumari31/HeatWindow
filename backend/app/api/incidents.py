from fastapi import APIRouter

from app.schemas.incident import (
    Incident,
    IncidentCreate,
    IncidentStatusUpdate,
)
from app.services.incident_service import (
    create_incident,
    list_incidents,
    update_incident_status,
)

router = APIRouter(
    prefix="/api/incidents",
    tags=["Incidents"],
)


@router.get("", response_model=list[Incident])
def get_incidents():
    return list_incidents()


@router.post("", response_model=Incident, status_code=201)
def post_incident(payload: IncidentCreate):
    return create_incident(payload)


@router.patch("/{incident_id}", response_model=Incident)
def patch_incident(
    incident_id: str,
    payload: IncidentStatusUpdate,
):
    return update_incident_status(
        incident_id,
        payload.status,
    )