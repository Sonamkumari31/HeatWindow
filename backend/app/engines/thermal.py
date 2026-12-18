from math import exp, isfinite

from app.schemas.building import Building
from app.schemas.weather import WeatherPoint


def calculate_next_temperature(
    indoor_temp_c: float,
    outdoor_temp_c: float,
    resistance: float,
    capacitance: float,
    heating_power_kw: float,
    duration_hours: float,
) -> float:

    values = (
        indoor_temp_c,
        outdoor_temp_c,
        resistance,
        capacitance,
        heating_power_kw,
        duration_hours,
    )

    if not all(isfinite(value) for value in values):
        raise ValueError("All thermal inputs must be finite")

    if resistance <= 0:
        raise ValueError("Thermal resistance must be positive")

    if capacitance <= 0:
        raise ValueError("Thermal capacitance must be positive")

    if duration_hours <= 0:
        raise ValueError("Duration must be positive")

    if heating_power_kw < 0:
        raise ValueError("Heating power cannot be negative")

    equilibrium_temp = (
        outdoor_temp_c
        + resistance * heating_power_kw
    )

    decay = exp(
        -duration_hours / (resistance * capacitance)
    )

    return (
        equilibrium_temp
        + (indoor_temp_c - equilibrium_temp) * decay
    )


def calculate_heating_demand(
    building: Building,
    outdoor_temp_c: float,
) -> float:

    demand = (
        building.min_safe_temp_c - outdoor_temp_c
    ) / building.thermal_resistance_k_per_kw

    return max(0.0, demand)


def predict_temperature(
    building: Building,
    weather: list[WeatherPoint],
    heating_power_kw: float = 0.0,
) -> list[dict]:

    if len(weather) < 2:
        raise ValueError("At least two weather points are required")

    if not isfinite(heating_power_kw):
        raise ValueError("Heating power must be finite")

    if heating_power_kw < 0:
        raise ValueError("Heating power cannot be negative")

    if heating_power_kw > building.max_heating_power_kw:
        raise ValueError(
            "Heating power exceeds building capacity"
        )

    current_temp = building.indoor_temp_c

    forecast = [
        {
            "timestamp": weather[0].timestamp,
            "elapsed_hours": 0.0,
            "indoor_temp_c": round(current_temp, 4),
            "outdoor_temp_c": weather[0].outdoor_temp_c,
        }
    ]

    start_time = weather[0].timestamp

    for current, following in zip(
        weather, weather[1:]
    ):

        duration_hours = (
            following.timestamp - current.timestamp
        ).total_seconds() / 3600

        current_temp = calculate_next_temperature(
            indoor_temp_c=current_temp,
            outdoor_temp_c=current.outdoor_temp_c,
            resistance=building.thermal_resistance_k_per_kw,
            capacitance=building.thermal_capacitance_kwh_per_k,
            heating_power_kw=heating_power_kw,
            duration_hours=duration_hours,
        )

        elapsed_hours = (
            following.timestamp - start_time
        ).total_seconds() / 3600

        forecast.append(
            {
                "timestamp": following.timestamp,
                "elapsed_hours": elapsed_hours,
                "indoor_temp_c": round(current_temp, 4),
                "outdoor_temp_c": following.outdoor_temp_c,
            }
        )

    return forecast
