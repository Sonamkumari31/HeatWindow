from app.data.synthetic_scenario import generate_scenario
from app.engines.optimization.priority import rank_buildings


def test_priority_ranking_returns_all_buildings():
    scenario = generate_scenario()

    results = rank_buildings(scenario.buildings)

    assert len(results) == len(scenario.buildings)
    assert len({item.building_id for item in results}) == len(results)


def test_priority_scores_are_between_zero_and_one_hundred():
    scenario = generate_scenario()

    results = rank_buildings(scenario.buildings)

    for item in results:
        assert 0 <= item.score <= 100


def test_priority_ranking_is_descending():
    scenario = generate_scenario()

    results = rank_buildings(scenario.buildings)

    scores = [item.score for item in results]

    assert scores == sorted(scores, reverse=True)


def test_building_below_safe_temperature_has_deficit_score():
    scenario = generate_scenario()

    results = rank_buildings(scenario.buildings)

    residential_b = next(
        item for item in results
        if item.building_id == "B006"
    )

    assert residential_b.temperature_deficit_score > 0