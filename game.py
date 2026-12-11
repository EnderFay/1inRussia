"""Reconstruct a fictional life from its seed and the player's choices."""

import json
import random
from datetime import date
from pathlib import Path

from birth import (
    CITIES, CITY_TERRAIN, CITY_VERSION, CONNECTIONS_VERSION, EXPANDED_STORY_VERSION, FAMILY_VERSION, FINANCIAL_CHOICES_VERSION,
    JOURNEYS_VERSION, LIFE_PATHS_VERSION, LIFE_SITUATIONS_VERSION, LINKED_CHOICES_VERSION, PARENT_VERSION,
    RANDOM_CHOICES_VERSION, REGION_VERSION,
    SCENARIO_VERSION, SIMULATION_VERSION, STORY_VERSION, TURNING_POINTS_VERSION, VARIED_SITUATIONS_VERSION,
    YEAR_CHOICES_VERSION, birth_record,
)
from life_choices import (
    CHILD_CHOICES, EXPANDED_AGES, FAMILY_DECISION_AGES, LATE_CHAPTERS, RELATIONSHIP_DECISION_AGES, STORY_AGES,
    WORK_DECISION_AGES, YEAR_CHAPTERS, another_child_chapter, chapter, option, relationship_chapter, story_chapter,
    work_schedule_chapter,
)
from life_connections import LifeConnections
from life_finance import (
    BUSINESS_AGES, HOUSING_DECISION_AGES, RESOURCE_AGES, SIMULATION_BUSINESS_AGES, TEEN_JOB, business_chapter,
    decision_impact, housing_chapter, market_size, money_text, resource_chapter, treatment_chapter,
)
from life_health import MAX_AGE, LifeHealth
from life_options import (
    JOURNEY_CHAPTERS, JOURNEY_TRACKS, LINKED_CHAPTERS, SCENARIO_CHAPTERS, draw_linked_chapter, draw_scenario_chapter,
    draw_year_chapter, name_destination, scenario_ages,
)
from life_story import DECISION_AGES, LOCAL_JOBS, simulation_effects, updated_caps, yearly_scenes
from life_turning_points import (
    CORE_LINKED_AGES, CORE_SCENARIO_AGES, CORE_STORY_AGES, SITUATION_AGES, TEEN_CONVERSATION_AGE, TRANSFER_KEYS,
    TURNING_AGES, alcohol_conversation, damaged_appliance, difficult_commute, flatshare, graduation_chapter,
    help_parent, home_alone, injury_recovery, job_loss_chapter, neighbours_help, profile_job, recovery_chapter,
    safer_home, savings_at_risk, school_opportunity, situational_plan, study_transfer, teen_party,
)

DATA = json.loads((Path(__file__).parent / "data" / "regions.json").read_text("utf-8"))
LEGACY_VERSION = 1
RELOCATION_CITIES = tuple(city for city in CITIES if city["name"] in {
    "Екатеринбург", "Казань", "Красноярск", "Нижний Новгород", "Петрозаводск", "Сочи",
})
JOURNEY_DESTINATIONS = {
    "fieldwork": ("Мурманск", "Томск"),
    "stagecraft": ("Томск", "Ярославль"),
    "routes": ("Волгоград", "Ярославль"),
}
JOURNEY_CITIES = {city["name"]: {**city, "terrain": CITY_TERRAIN.get(city["id"])}
                  for city in CITIES if any(city["name"] in names for names in JOURNEY_DESTINATIONS.values())}
TOTAL_BIRTHS = sum(region["births"] for region in DATA["regions"])
YEAR_STEPS = tuple((age, slot) for age in EXPANDED_AGES for slot in range(1 + len(YEAR_CHAPTERS.get(age, ()))))
STAT_LABELS = ("Здоровье", "Настроение", "Знания", "Отношения")


def draw_region(seed):
    ticket = random.Random(seed).randrange(TOTAL_BIRTHS)
    for region in DATA["regions"]:
        if ticket < region["births"]:
            return region
        ticket -= region["births"]
    raise AssertionError("Birth weights do not cover the draw")


def relocation_city(seed, birthplace):
    rng = random.Random(f"1inRussia:relocation:{seed}")
    city = rng.choice([city for city in RELOCATION_CITIES if city["region"] != birthplace["region"]])
    return {**city, "terrain": CITY_TERRAIN.get(city["id"])}


def next_chapter(choices):
    if not choices:
        return chapter(DECISION_AGES[0], "Что взять на прогулку?",
                       "Дома нашлись старый фотоаппарат и блокнот в клетку. За окном кончился дождь. До ужина ещё целый час.",
                       option("camera", "Взять фотоаппарат", "На первом снимке — отражение дома в луже. Этот кадр остался в семейном альбоме."),
                       option("notebook", "Взять блокнот", "В блокноте появилась карта двора. Соседи добавили свои названия тропинок."))
    if len(choices) == 1:
        keepsake = ("Снимки со двора попали на школьную выставку." if choices[0] == "camera"
                    else "Карта двора висит в школьном кабинете географии.")
        return chapter(DECISION_AGES[1], "Куда после девятого?",
                       keepsake + " Учитель зовёт в десятый класс, а в колледже рядом с домом проходит день открытых дверей.",
                       option("college", "Поступить в колледж", "В колледже началась практика. За первой работой пришли собственные заказы."),
                       option("school", "Остаться в школе", "Ещё два школьных года дали время собрать портфолио и выбрать вуз."))
    if len(choices) == 2:
        opening = ("С товарищем по практике вы снова за одним столом." if choices[1] == "college"
                   else "Выпускники вашего факультета собираются за одним столом.")
        return chapter(DECISION_AGES[2], "Дело на двоих",
                       opening + " Есть свободная комната и идея открыть мастерскую. Можно вложиться в своё дело или взять один вечер в неделю для занятий с подростками.",
                       option("workshop", "Открыть мастерскую", "У мастерской появились своя вывеска, постоянные клиенты и ключи на двоих."),
                       option("teach", "Вести вечерний кружок", "Четверг стал днём кружка. К лету ученики сами предложили провести выставку."))
    return chapter(DECISION_AGES[3], "Кому передать опыт?",
                   ("У двери мастерской стоит первый ученик." if choices[2] == "workshop"
                    else "Бывшие ученики вернулись в кружок уже со своими детьми.")
                   + " За эти годы накопилось столько историй, что хватит на целую книгу.",
                   option("mentor", "Стать наставником", "В расписании освободилось утро для занятий. Теперь следующую встречу готовят ученики."),
                   option("album", "Собрать семейный альбом", "Письма и фотографии сложились в альбом. Родные дописали на полях то, чего вы не помнили."))


def public_chapter(turn, *, financial, caps=None):
    shown = []
    for item in turn["options"]:
        public = {"key": item["key"], "label": item["label"]}
        impact = decision_impact(item) if financial else ""
        if caps is not None:
            effects = [f"{label} {value:+}" for label, value in zip(STAT_LABELS, simulation_effects(item)) if value]
            new_caps = updated_caps(caps, item["caps"]) if "caps" in item else caps
            limits = [f"Предел «{label.lower()}» {new - old:+}" for label, old, new in zip(STAT_LABELS, caps, new_caps) if old != new]
            cost = ["Из накоплений −" + money_text(item["cost"])] if "cost" in item else []
            impact = " · ".join([part for part in (impact, *cost, *effects, *limits) if part])
        if impact:
            public["impact"] = impact
        shown.append(public)
    return {**turn, "options": shown}


def local_job_chapter(seed, history, city):
    base = LINKED_CHAPTERS[24]
    markets = LOCAL_JOBS[market_size(city)]
    rng = random.Random(f"1inRussia:job-offers:{seed}:{city['id']}")
    offers = dict(zip(("path_job_service", "path_job_team"), (rng.choice(markets[:2]), rng.choice(markets[2:]))))
    options = []
    for item in base["options"]:
        if item["key"] in offers:
            job, salary = offers[item["key"]]
            item = {**item, "work": (job, salary), "label": f"Выбрать вакансию «{job.lower()}»",
                    "memory": f"Вы выбрали вакансию «{job.lower()}» и договорились о ставке."}
        options.append(item)
    return draw_linked_chapter(seed, {**base, "options": options}, history)


def play(save):
    if (not isinstance(save, dict) or type(save.get("version")) is not int
            or save["version"] not in (
                LEGACY_VERSION, REGION_VERSION, CITY_VERSION, STORY_VERSION, PARENT_VERSION,
                EXPANDED_STORY_VERSION, YEAR_CHOICES_VERSION, RANDOM_CHOICES_VERSION, LINKED_CHOICES_VERSION,
                FINANCIAL_CHOICES_VERSION,
                SCENARIO_VERSION,
                FAMILY_VERSION, SIMULATION_VERSION, LIFE_PATHS_VERSION, JOURNEYS_VERSION, TURNING_POINTS_VERSION,
                LIFE_SITUATIONS_VERSION, VARIED_SITUATIONS_VERSION, CONNECTIONS_VERSION,
            )):
        raise ValueError("Неизвестная версия сохранения.")
    seed, choices = save.get("seed"), save.get("choices")
    if type(seed) is not int or not 0 <= seed < 2**32:
        raise ValueError("Некорректный номер истории.")
    if not isinstance(choices, list):
        raise ValueError("Некорректная последовательность решений.")
    version = save["version"]
    if version == YEAR_CHOICES_VERSION:
        # Replay decisions already made, then skip any remaining turns in that year.
        version = RANDOM_CHOICES_VERSION
        save = {**save, "version": version, "legacy_choice_count": len(choices)}
    extended = version >= STORY_VERSION
    detailed_family = version >= FAMILY_VERSION
    simulation = version >= SIMULATION_VERSION
    scenario_choices = version >= SCENARIO_VERSION
    financial_choices = version >= FINANCIAL_CHOICES_VERSION
    linked_choices = version >= LINKED_CHOICES_VERSION
    random_choices = version >= RANDOM_CHOICES_VERSION
    if version >= TURNING_POINTS_VERSION:
        milestones = () if version >= VARIED_SITUATIONS_VERSION else (
            SITUATION_AGES if version >= LIFE_SITUATIONS_VERSION else TURNING_AGES)
        decision_ages = (*CORE_STORY_AGES, *CORE_LINKED_AGES, *CORE_SCENARIO_AGES, *milestones)
    elif linked_choices:
        ages = (*EXPANDED_AGES, *LINKED_CHAPTERS)
        if financial_choices:
            ages += BUSINESS_AGES
        if scenario_choices:
            ages += scenario_ages(seed)
        decision_ages = tuple(sorted(ages))
    elif version >= EXPANDED_STORY_VERSION:
        decision_ages = EXPANDED_AGES
    else:
        decision_ages = STORY_AGES if extended else DECISION_AGES
    legacy_count = save.get("legacy_choice_count", 0) if version == RANDOM_CHOICES_VERSION else 0
    if type(legacy_count) is not int or not 0 <= legacy_count <= min(len(choices), len(YEAR_STEPS)):
        raise ValueError("Некорректная последовательность прежних решений.")
    last_legacy_age = YEAR_STEPS[legacy_count - 1][0] if legacy_count else 0
    steps = (*YEAR_STEPS[:legacy_count], *((age, 0) for age in decision_ages if age > last_legacy_age))
    if not simulation and len(choices) > len(steps):
        raise ValueError("Некорректная последовательность решений.")

    birth_date = None
    if version >= CITY_VERSION:
        raw_date = save.get("birth_date")
        if not isinstance(raw_date, str):
            raise ValueError("Некорректная дата рождения.")
        birth_date = date.fromisoformat(raw_date)
        if birth_date.isoformat() != raw_date:
            raise ValueError("Некорректная дата рождения.")
    record = None
    if version != LEGACY_VERSION:
        record = birth_record(seed, birth_date, updated_parent_model=version >= PARENT_VERSION,
                              detailed_family=detailed_family)
    city = record.get("city") if record else None
    destination = relocation_city(seed, city) if scenario_choices else None
    region = {"name": city["region"]} if city else record["region"] if record else draw_region(seed)
    birthplace = city["name"] if city else region["name"]
    journal = [{"age": 0, "text": "Здесь началась ваша история. Место рождения — " + birthplace + "."}]
    if simulation:
        return play_simulation(save, record, region, destination, journal, decision_ages)
    memories = {}
    health = LifeHealth(seed, record) if random_choices else None

    def simulate_years(end_age):
        return yearly_scenes(seed, memories, end_age, record, extended=extended,
                             health_years=health.years if health else None, financial=financial_choices,
                             destination=destination)

    scene = None
    previous_options = set()
    for index, (age, slot) in enumerate(steps):
        if health:
            health.advance_to(age)
            if health.death_age is not None:
                if index < len(choices):
                    raise ValueError("История завершилась до этого решения.")
                break
        history = choices[:index]
        family_turn = None
        if detailed_family and age in FAMILY_DECISION_AGES:
            child_ages = [year for year, picks in memories.items() for key, _, _ in picks if key in CHILD_CHOICES]
            family_turn = another_child_chapter(
                seed, age, child_ages, health.years[age]["partner"], "no_more_children" in history)
        if family_turn is not None:
            turn = family_turn
        elif scenario_choices and age in SCENARIO_CHAPTERS:
            checks_salary = any(item.get("requires_salary") for item in SCENARIO_CHAPTERS[age]["options"])
            earns_salary = checks_salary and simulate_years(age - 1)[-1]["finance"]["salary"] > 0
            turn = draw_scenario_chapter(seed, age, history, destination, earns_salary=earns_salary)
        elif financial_choices and age in BUSINESS_AGES:
            turn = business_chapter(age, simulate_years(age - 1)[-1])
        elif financial_choices and age == TEEN_JOB["age"]:
            turn = TEEN_JOB
        elif linked_choices and age in LINKED_CHAPTERS:
            turn = draw_linked_chapter(seed, LINKED_CHAPTERS[age], history)
        elif slot:
            turn = YEAR_CHAPTERS[age][slot - 1]
        elif extended:
            turn = story_chapter(age, history, health=health.years[age] if health else None)
            if random_choices and index >= legacy_count:
                turn = draw_year_chapter(seed, turn, history, previous_options)
        else:
            turn = next_chapter(history)
        if index == len(choices):
            scene = public_chapter(turn, financial=financial_choices)
            break
        key = choices[index]
        picked = next((item for item in turn["options"] if item["key"] == key), None)
        if picked is None:
            raise ValueError("Такого решения в этой главе нет.")
        previous_options = {item["key"] for item in turn["options"]}
        journal.append({"age": age, "text": picked["memory"]})
        memories.setdefault(age, []).append((key, picked["memory"], picked["effects"]))
        if health:
            health.apply_choice(key, age)
    last_age = random.Random(f"1inRussia:life-span:{seed}").randint(88, 96) if extended else decision_ages[-1]
    end_age = scene["age"] if scene else last_age
    death = None
    if health:
        health.advance_to(end_age)
        if health.death_age is not None:
            end_age = health.death_age
            death = {"age": end_age, "cause": "illness"}
    years = simulate_years(end_age)
    return {
        "save": save, "region": region, "birth": record, "journal": journal, "chapter": scene,
        "decision_ages": [age for age, _ in steps], "years": years, "death": death,
    }


def play_simulation(save, record, region, destination, journal, decision_ages):
    seed, choices = save["seed"], save["choices"]
    curated = save["version"] >= TURNING_POINTS_VERSION
    separate_risks = save["version"] == LIFE_SITUATIONS_VERSION
    varied = save["version"] >= VARIED_SITUATIONS_VERSION
    scheduled = {*decision_ages, *RESOURCE_AGES, *SIMULATION_BUSINESS_AGES}
    if not curated:
        scheduled.update(LATE_CHAPTERS)
    additional_ages = (set(WORK_DECISION_AGES + RELATIONSHIP_DECISION_AGES + HOUSING_DECISION_AGES)
                       if save["version"] >= LIFE_PATHS_VERSION else set())
    journey = None
    if save["version"] >= JOURNEYS_VERSION:
        journey = random.Random(f"1inRussia:journey:{seed}").choice(tuple(JOURNEY_TRACKS))
    journey_ages = set(JOURNEY_TRACKS[journey]) if journey else set()
    situations = situational_plan(seed, scheduled | additional_ages | journey_ages) if varied else {}
    connections = None
    if save["version"] >= CONNECTIONS_VERSION:
        career_break = {year for age, event in situations.items() if event == "job_loss" for year in range(age, age + 3)}
        connections = LifeConnections(seed, record, destination, scheduled | additional_ages | journey_ages | situations.keys(), career_break)
    connection_ages = connections.plan.keys() if connections else set()
    followups = {}
    history = []
    previous_options = set()
    seen_ages = []
    scene = None

    def take_turn(turn, previous):
        nonlocal scene
        age = turn["age"]
        if not seen_ages or seen_ages[-1] != age:
            seen_ages.append(age)
        if len(history) == len(choices):
            scene = public_chapter(turn, financial=True, caps=previous["stat_caps"])
            return None
        key = choices[len(history)]
        picked = next((item for item in turn["options"] if item["key"] == key), None)
        if picked is None:
            raise ValueError("Такого решения в этой главе нет.")
        history.append(key)
        journal.append({"age": age, "text": picked["memory"]})
        return picked

    def after_pick(previous, picked):
        available = {**previous, "savings": previous["savings"] - picked.get("cost", 0)}
        if "caps" in picked:
            available["stat_caps"] = updated_caps(previous["stat_caps"], picked["caps"])
        return available

    def choose(age, health, previous, city):
        nonlocal previous_options
        picks = []
        if age >= 18:
            patients = sorted(health["treatable"], key=lambda person: person[0] != "hero")
            for patient in patients:
                picked = take_turn(treatment_chapter(age, patient, previous["savings"]), previous)
                if picked is None:
                    return picks, True
                picks.append(picked)
                previous = after_pick(previous, picked)
        if age in scheduled:
            turn = simulation_chapter(seed, age, history, health, previous, city, destination, previous_options,
                                      curated=curated, separate_risks=separate_risks)
            if turn is not None:
                picked = take_turn(turn, previous)
                if picked is None:
                    return picks, True
                picks.append(picked)
                previous_options = {item["key"] for item in turn["options"]}
                if (age in additional_ages or age in journey_ages or age in situations or age in followups or age in connection_ages
                        or (separate_risks and age == TEEN_CONVERSATION_AGE)):
                    previous = after_pick(previous, picked)
        turn = None
        if age in additional_ages:
            turn = additional_chapter(age, history, health, previous, city)
        elif age in journey_ages:
            turn = journey_chapter(seed, journey, age, history, previous, city)
        elif separate_risks and age == TEEN_CONVERSATION_AGE and "turn_try_alcohol" in history:
            turn = alcohol_conversation(age)
        if turn is not None:
            picked = take_turn(turn, previous)
            if picked is None:
                return picks, True
            picks.append(picked)
            if age in situations or age in followups or age in connection_ages:
                previous = after_pick(previous, picked)
        for event in (followups.get(age), situations.get(age)):
            if event is None:
                continue
            turn = draw_life_situation(event, seed, age, history, health, previous, city)
            if turn is None:
                continue
            picked = take_turn(turn, previous)
            if picked is None:
                return picks, True
            picks.append(picked)
            previous = after_pick(previous, picked)
            if picked["key"] == "turn_try_alcohol":
                followups[age + 1] = "conversation"
            if picked.get("career_break"):
                followups[age + picked["career_break"]] = "graduation"
        if age in connection_ages:
            connection_city = city
            for item in picks:
                if item.get("location") == "destination":
                    connection_city = item.get("residence", destination)
                elif item.get("location") == "birth":
                    connection_city = record["city"]
            turn = connections.turn(age, previous, connection_city)
            if turn is not None:
                picked = take_turn(turn, previous)
                if picked is None:
                    return picks, True
                picks.append(picked)
                connections.choices[connections.plan[age]] = picked["key"]
        return picks, False

    years = yearly_scenes(seed, {}, MAX_AGE, record, extended=True, financial=True, destination=destination, choose=choose)
    if len(history) < len(choices):
        raise ValueError("История завершилась до этого решения.")
    if connections:
        connections.decorate(years)
    death = None
    if scene is None:
        final = years[-1]
        event = next(event for event in final["health_events"] if event["role"] == "hero" and event["kind"] == "death")
        death = {"age": final["age"], "cause": event["cause"], "cause_label": event["cause_label"], "text": event["text"]}
    future_ages = sorted(age for age in scheduled | additional_ages | journey_ages | situations.keys() | followups.keys() | connection_ages
                         if age > years[-1]["age"])
    display_ages = seen_ages if death else [*seen_ages, *future_ages]
    return {"save": save, "region": region, "birth": record, "journal": journal, "chapter": scene,
            "decision_ages": display_ages, "years": years, "death": death}


def journey_chapter(seed, journey, age, history, previous, city):
    base = JOURNEY_CHAPTERS[age]
    turn = draw_linked_chapter(seed, base, history, earns_salary=previous["finance"]["salary"] > 0,
                               savings=previous["savings"])
    if "{destination}" not in base["text"]:
        return turn
    rng = random.Random(f"1inRussia:journey-destination:{seed}:{journey}")
    name = rng.choice([name for name in JOURNEY_DESTINATIONS[journey] if JOURNEY_CITIES[name]["id"] != city["id"]])
    turn = name_destination(turn, name)
    options = [{**item, "residence": JOURNEY_CITIES[name]} if item.get("location") == "destination" else item
               for item in turn["options"]]
    return {**turn, "options": options}


def additional_chapter(age, history, health, previous, city):
    if age in WORK_DECISION_AGES:
        return work_schedule_chapter(age, history, employed=previous["finance"]["salary"] > 0)
    if age in HOUSING_DECISION_AGES:
        return housing_chapter(age, previous, city)
    if any(event["role"] == "partner" and event["kind"] == "death" for event in health["events"]):
        return None
    return relationship_chapter(age, partnered=health["partner"], has_children=bool(health["living_children"]),
                                savings=previous["savings"])


def draw_life_situation(event, seed, age, history, health, previous, city):
    if event == "home":
        return home_alone(health, separate_risks=True, age=age)
    if event == "appliance":
        return damaged_appliance(age)
    if event == "school":
        if "turn_electrical_injury" in history:
            return injury_recovery(age)
        return school_opportunity(history, separate_risks=True, age=age)
    if event == "party":
        return teen_party(age)
    if event == "conversation":
        return alcohol_conversation(age)
    if event == "job_loss":
        return job_loss_chapter(previous, relocation_city(seed, city), age)
    if event == "graduation":
        return graduation_chapter(history, age)
    if event == "scam":
        return savings_at_risk(previous["savings"], age)
    if event == "parent":
        return help_parent(health, previous, age)
    if event == "senior_home":
        return safer_home(previous["savings"], age)
    if event == "flatshare":
        return flatshare(age, previous)
    if event == "commute":
        return difficult_commute(age, previous)
    if event == "neighbours":
        return neighbours_help(age, previous)
    raise ValueError(f"Unknown life situation: {event}")


def simulation_chapter(seed, age, history, health, previous, city, destination, previous_options, *, curated, separate_risks):
    if separate_risks:
        if age == 11:
            return damaged_appliance()
        if age == 15:
            return teen_party()
        if age == 41:
            return savings_at_risk(previous["savings"])
        if age == 57:
            return help_parent(health, previous)
        if age == 74:
            return safer_home(previous["savings"])
    if curated:
        if age == 8:
            return home_alone(health, separate_risks=separate_risks)
        if age == 9:
            return recovery_chapter(history)
        if age == 12:
            if separate_risks and "turn_electrical_injury" in history:
                return injury_recovery(age)
            return school_opportunity(history, separate_risks=separate_risks)
        if age == 19 and not TRANSFER_KEYS.isdisjoint(history):
            return None
        if age == 53:
            return job_loss_chapter(previous, relocation_city(seed, city))
        if age == 55:
            return graduation_chapter(history)
    if age in LATE_CHAPTERS:
        return LATE_CHAPTERS[age]
    if age in SIMULATION_BUSINESS_AGES:
        return business_chapter(age, previous, city)
    children = health["living_children"]
    if age in FAMILY_DECISION_AGES:
        turn = another_child_chapter(seed, age, children, health["partner"], "no_more_children" in history)
        if turn is not None or curated:
            return turn
    if age in RESOURCE_AGES:
        turn = resource_chapter(age, previous["savings"], has_children=bool(children), history=history)
        if turn is not None or curated or age not in EXPANDED_AGES:
            return turn
    if age in SCENARIO_CHAPTERS:
        return draw_scenario_chapter(seed, age, history, destination, earns_salary=previous["finance"]["salary"] > 0)
    if age == TEEN_JOB["age"]:
        return TEEN_JOB
    if age == 24:
        turn = local_job_chapter(seed, history, city)
        opportunity = profile_job(history) if curated else None
        return {**turn, "options": [*turn["options"][:2], opportunity]} if opportunity else turn
    if age in LINKED_CHAPTERS:
        turn = draw_linked_chapter(seed, LINKED_CHAPTERS[age], history)
        opportunity = study_transfer(history, destination) if curated and age == 18 else None
        return {**turn, "options": [*turn["options"][:2], opportunity]} if opportunity else turn
    base = story_chapter(age, history, health=health)
    if curated and age != 16:
        if age == 36 and base["options"][0]["key"] not in CHILD_CHOICES:
            return None
        return base
    return draw_year_chapter(seed, base, history, previous_options)
