MAX_BUILDINGS = 100
MAX_RESOURCES = 200
MAX_WEATHER_POINTS = 673
MAX_FORECAST_HOURS = 168


def validate_scenario_limits(scenario) -> None:
    if len(scenario.buildings) > MAX_BUILDINGS:
        raise ValueError(
            f"Scenario cannot exceed {MAX_BUILDINGS} buildings"
        )

    if len(scenario.resources) > MAX_RESOURCES:
        raise ValueError(
            f"Scenario cannot exceed {MAX_RESOURCES} resources"
        )

    if len(scenario.weather) > MAX_WEATHER_POINTS:
        raise ValueError(
            f"Scenario cannot exceed {MAX_WEATHER_POINTS} weather points"
        )

    if len(scenario.weather) >= 2:
        horizon_hours = (
            scenario.weather[-1].timestamp
            - scenario.weather[0].timestamp
        ).total_seconds() / 3600

        if horizon_hours > MAX_FORECAST_HOURS:
            raise ValueError(
                f"Forecast horizon cannot exceed "
                f"{MAX_FORECAST_HOURS} hours"
            )
