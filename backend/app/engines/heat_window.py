from datetime import timedelta
from math import isfinite

from app.schemas.building import Building
from app.schemas.weather import WeatherPoint
from app.engines.thermal import predict_temperature


def find_threshold_crossing(
    forecast: list[dict],
    min_safe_temp_c: float,
) -> float | None:
    """
    Estimate the first time indoor temperature reaches
    or falls below the configured temperature threshold.

    Returns:
        0.0 if already at or below the threshold.
        Estimated elapsed hours if a crossing occurs.
        None if no crossing occurs within the forecast.
    """

    if not forecast:
        raise ValueError("Forecast cannot be empty")

    if not isfinite(min_safe_temp_c):
        raise ValueError("Temperature threshold must be finite")

    previous_time = None

    for point in forecast:
        elapsed = point["elapsed_hours"]
        temperature = point["indoor_temp_c"]

        if not isfinite(elapsed) or not isfinite(temperature):
            raise ValueError("Forecast values must be finite")

        if elapsed < 0:
            raise ValueError("Elapsed time cannot be negative")

        if previous_time is not None and elapsed <= previous_time:
            raise ValueError(
                "Forecast times must be strictly increasing"
            )

        previous_time = elapsed

    if forecast[0]["elapsed_hours"] != 0:
        raise ValueError("Forecast must start at hour zero")

    if forecast[0]["indoor_temp_c"] <= min_safe_temp_c:
        return 0.0

    for current, following in zip(forecast, forecast[1:]):

        t1 = current["elapsed_hours"]
        t2 = following["elapsed_hours"]

        temp1 = current["indoor_temp_c"]
        temp2 = following["indoor_temp_c"]

        if temp1 > min_safe_temp_c and temp2 <= min_safe_temp_c:

            fraction = (
                (temp1 - min_safe_temp_c)
                / (temp1 - temp2)
            )

            crossing_time = t1 + fraction * (t2 - t1)

            return crossing_time

    return None


def calculate_heat_window(
    building: Building,
    weather: list[WeatherPoint],
    heating_power_kw: float = 0.0,
) -> dict:
    """
    Calculate Heat Window intelligence for one building
    using the existing RC thermal prediction engine.
    """

    forecast = predict_temperature(
        building=building,
        weather=weather,
        heating_power_kw=heating_power_kw,
    )

    heat_window_hours = find_threshold_crossing(
        forecast=forecast,
        min_safe_temp_c=building.min_safe_temp_c,
    )

    horizon_hours = forecast[-1]["elapsed_hours"]

    if heat_window_hours is None:
        status = "safe_within_horizon"
        crossing_timestamp = None

    elif heat_window_hours == 0:
        status = "already_unsafe"
        crossing_timestamp = weather[0].timestamp

    else:
        status = "threshold_crossed"
        crossing_timestamp = (
            weather[0].timestamp
            + timedelta(hours=heat_window_hours)
        )

    return {
        "building_id": building.building_id,
        "name": building.name,
        "initial_temp_c": building.indoor_temp_c,
        "min_safe_temp_c": building.min_safe_temp_c,
        "heating_power_kw": heating_power_kw,
        "heat_window_hours": heat_window_hours,
        "crossing_timestamp": crossing_timestamp,
        "horizon_hours": horizon_hours,
        "status": status,
    }
