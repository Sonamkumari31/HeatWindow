from datetime import datetime, timedelta, timezone
from math import cos, pi

from app.schemas.building import Building
from app.schemas.resource import Resource, ResourceType
from app.schemas.weather import WeatherPoint
from app.schemas.scenario import Scenario


def generate_buildings() -> list[Building]:
    return [
        Building(
            building_id="B001",
            name="Central Hospital",
            building_type="hospital",
            occupants=120,
            vulnerable_occupants=80,
            indoor_temp_c=20.0,
            min_safe_temp_c=18.0,
            thermal_resistance_k_per_kw=0.8,
            thermal_capacitance_kwh_per_k=50.0,
            max_heating_power_kw=60.0,
            criticality_weight=5.0,
        ),
        Building(
            building_id="B002",
            name="Elderly Care Center",
            building_type="elderly_care",
            occupants=65,
            vulnerable_occupants=60,
            indoor_temp_c=19.0,
            min_safe_temp_c=18.0,
            thermal_resistance_k_per_kw=0.6,
            thermal_capacitance_kwh_per_k=30.0,
            max_heating_power_kw=40.0,
            criticality_weight=5.0,
        ),
        Building(
            building_id="B003",
            name="Emergency Shelter",
            building_type="shelter",
            occupants=150,
            vulnerable_occupants=45,
            indoor_temp_c=17.0,
            min_safe_temp_c=16.0,
            thermal_resistance_k_per_kw=0.5,
            thermal_capacitance_kwh_per_k=40.0,
            max_heating_power_kw=50.0,
            criticality_weight=4.0,
        ),
        Building(
            building_id="B004",
            name="Residential Block A",
            building_type="residential",
            occupants=90,
            vulnerable_occupants=25,
            indoor_temp_c=18.0,
            min_safe_temp_c=16.0,
            thermal_resistance_k_per_kw=0.7,
            thermal_capacitance_kwh_per_k=35.0,
            max_heating_power_kw=35.0,
            criticality_weight=3.0,
        ),
        Building(
            building_id="B005",
            name="Community School",
            building_type="school",
            occupants=110,
            vulnerable_occupants=30,
            indoor_temp_c=16.0,
            min_safe_temp_c=15.0,
            thermal_resistance_k_per_kw=0.4,
            thermal_capacitance_kwh_per_k=45.0,
            max_heating_power_kw=45.0,
            criticality_weight=2.0,
        ),
        Building(
            building_id="B006",
            name="Residential Block B",
            building_type="residential",
            occupants=75,
            vulnerable_occupants=20,
            indoor_temp_c=15.0,
            min_safe_temp_c=16.0,
            thermal_resistance_k_per_kw=0.3,
            thermal_capacitance_kwh_per_k=25.0,
            max_heating_power_kw=30.0,
            criticality_weight=3.0,
        ),
    ]


def generate_resources() -> list[Resource]:
    return [
        Resource(
            resource_id="G001",
            resource_type=ResourceType.GENERATOR,
            capacity_kw=60.0,
            remaining_energy_kwh=480.0,
        ),
        Resource(
            resource_id="G002",
            resource_type=ResourceType.GENERATOR,
            capacity_kw=40.0,
            remaining_energy_kwh=320.0,
        ),
        Resource(
            resource_id="G003",
            resource_type=ResourceType.GENERATOR,
            capacity_kw=25.0,
            remaining_energy_kwh=200.0,
        ),
        Resource(
            resource_id="H001",
            resource_type=ResourceType.HEATER,
            capacity_kw=20.0,
        ),
        Resource(
            resource_id="H002",
            resource_type=ResourceType.HEATER,
            capacity_kw=15.0,
        ),
        Resource(
            resource_id="H003",
            resource_type=ResourceType.HEATER,
            capacity_kw=10.0,
        ),
        Resource(
            resource_id="H004",
            resource_type=ResourceType.HEATER,
            capacity_kw=8.0,
        ),
    ]


def generate_weather(
    start_time: datetime,
) -> list[WeatherPoint]:
    weather = []

    for step in range(97):
        elapsed_hours = step * 0.25

        outdoor_temp = (
            -5.0
            - 3.0 * cos(2 * pi * elapsed_hours / 24)
        )

        weather.append(
            WeatherPoint(
                timestamp=start_time + timedelta(
                    minutes=step * 15
                ),
                outdoor_temp_c=round(outdoor_temp, 2),
            )
        )

    return weather


def generate_scenario() -> Scenario:
    start_time = datetime(
        2026, 12, 17, 0, 0,
        tzinfo=timezone.utc
    )

    return Scenario(
        scenario_id="SYNTHETIC-WINTER-001",
        version=1,
        timestamp=start_time,
        buildings=generate_buildings(),
        resources=generate_resources(),
        weather=generate_weather(start_time),
    )
