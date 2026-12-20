
import json
import os
from datetime import date
from pathlib import Path
from threading import RLock

from fastapi import HTTPException

from app.data.synthetic_scenario import generate_scenario
from app.schemas.incident import Incident, IncidentCreate, IncidentStatus


DEFAULT_STORE = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "incidents.json"
)

STORE_PATH = Path(
    os.getenv("HEATWINDOW_INCIDENTS_FILE", str(DEFAULT_STORE))
)

_store_lock = RLock()


def _read_records():
    if not STORE_PATH.exists():
        return []

    try:
        with STORE_PATH.open("r", encoding="utf-8") as file:
            records = json.load(file)
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError(
            f"Unable to read incident store: {exc}"
        ) from exc

    if not isinstance(records, list):
        raise RuntimeError("Incident store must contain a JSON list")

    return records


def _write_records(records):
    STORE_PATH.parent.mkdir(parents=True, exist_ok=True)

    temporary_path = STORE_PATH.with_suffix(
        STORE_PATH.suffix + ".tmp"
    )

    try:
        with temporary_path.open("w", encoding="utf-8") as file:
            json.dump(records, file, indent=2, ensure_ascii=False)
            file.flush()
            os.fsync(file.fileno())

        temporary_path.replace(STORE_PATH)
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def _building_lookup():
    scenario = generate_scenario()
    return {
        building.building_id: building.name
        for building in scenario.buildings
    }


def list_incidents():
    with _store_lock:
        records = _read_records()

    return [
        Incident.model_validate(record)
        for record in sorted(
            records,
            key=lambda item: (item["date"], item["id"]),
            reverse=True,
        )
    ]


def create_incident(payload: IncidentCreate):
    buildings = _building_lookup()

    building_name = buildings.get(payload.building_id)
    if building_name is None:
        raise HTTPException(
            status_code=404,
            detail="Building not found in the active scenario",
        )

    with _store_lock:
        records = _read_records()

        next_number = max(
            (
                int(record["id"].rsplit("-", 1)[-1])
                for record in records
                if record.get("id", "").startswith("INC-")
                and record["id"].rsplit("-", 1)[-1].isdigit()
            ),
            default=0,
        ) + 1

        incident = Incident(
            id=f"INC-{date.today().year}-{next_number:03d}",
            title=payload.title,
            building_id=payload.building_id,
            building=building_name,
            severity=payload.severity,
            status="Open",
            category=payload.category,
            reported_by=payload.reported_by,
            date=date.today(),
            description=payload.description,
        )

        records.append(
            incident.model_dump(mode="json")
        )
        _write_records(records)

    return incident


def update_incident_status(
    incident_id: str,
    status: IncidentStatus,
):
    with _store_lock:
        records = _read_records()

        for record in records:
            if record.get("id") == incident_id:
                record["status"] = status
                _write_records(records)
                return Incident.model_validate(record)

    raise HTTPException(
        status_code=404,
        detail="Incident not found",
    )
