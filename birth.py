"""Read the birth catalogs and draw reproducible fictional profiles."""

import json
import random
import sqlite3
from bisect import bisect_right
from contextlib import closing
from datetime import date, timedelta
from itertools import accumulate
from pathlib import Path

STORY_VERSION = 4
PARENT_VERSION = 5
EXPANDED_STORY_VERSION = 6
YEAR_CHOICES_VERSION = 7
RANDOM_CHOICES_VERSION = 8
LINKED_CHOICES_VERSION = 9
FINANCIAL_CHOICES_VERSION = 10
SCENARIO_VERSION = 11
FAMILY_VERSION = 12
SIMULATION_VERSION = 13
LIFE_PATHS_VERSION = 14
JOURNEYS_VERSION = 15
TURNING_POINTS_VERSION = 16
LIFE_SITUATIONS_VERSION = 17
VARIED_SITUATIONS_VERSION = 18
CONNECTIONS_VERSION = 19
VERSION = CONNECTIONS_VERSION
CITY_VERSION = 3
REGION_VERSION = 2
BIRTH_CONDITION_CHANCE = 0.02
BIRTH_CONDITIONS = ("Врождённая тугоухость", "Врождённая катаракта", "Врождённый порок сердца")
NAMED_COMPANIONS = {
    "Нижний Новгород": (("Максим", "m"), ("Кочнев", "m"), ("Андрей Вавилов", "m")),
    "Москва": (("Арина Сёмина", "f"),),
}
DATABASE = Path(__file__).resolve().parent / "data" / "births.sqlite3"


def load_catalog():
    with closing(sqlite3.connect(DATABASE.as_uri() + "?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        metadata = dict(db.execute("SELECT key, value FROM metadata"))
        regions = tuple(dict(row) for row in db.execute("SELECT * FROM region ORDER BY rowid"))
        cities = tuple(dict(row) for row in db.execute(
            "SELECT id, name, region, latitude, longitude, population FROM city ORDER BY id"
        ))
        names = {
            sex: tuple(name for (name,) in db.execute(
                "SELECT name FROM given_name WHERE sex = ? ORDER BY rowid", (sex,)
            )) for sex in ("f", "m")
        }
        surnames = tuple(db.execute("SELECT female, male FROM surname ORDER BY rowid"))
        households = tuple(db.execute("SELECT label, parents, older_children FROM household ORDER BY rowid"))
        jobs = tuple(job for (job,) in db.execute("SELECT label FROM job ORDER BY rowid"))
        parent_jobs = tuple(db.execute(
            "SELECT mother_title, father_title, mother_weight, father_weight FROM parent_job ORDER BY rowid"
        ))
        incomes = tuple(income for (income,) in db.execute("SELECT label FROM income ORDER BY rowid"))
    return metadata, regions, cities, names, surnames, households, jobs, parent_jobs, incomes


METADATA, REGIONS, CITIES, NAMES, SURNAMES, HOUSEHOLDS, JOBS, PARENT_JOBS, INCOMES = load_catalog()
MOTHER_TITLES, FATHER_TITLES, MOTHER_WEIGHTS, FATHER_WEIGHTS = zip(*PARENT_JOBS)
PARENT_PROFESSIONS = {
    "mother": (MOTHER_TITLES, MOTHER_WEIGHTS),
    "father": (FATHER_TITLES, FATHER_WEIGHTS),
}
WEIGHTS = tuple(region["births"] for region in REGIONS)
TOTAL_BIRTHS = sum(WEIGHTS)
CITY_CUTOFFS = tuple(accumulate(city["population"] for city in CITIES))
CITY_DATA = {"cities": CITIES, "total_population": CITY_CUTOFFS[-1]}
CITY_TERRAIN = json.loads(DATABASE.with_name("city-terrain.json").read_text("utf-8"))
YEAR = int(METADATA["year"])
PUBLIC_DATA = {
    **METADATA,
    "year": YEAR,
    "regions": REGIONS,
    "total_births": TOTAL_BIRTHS,
    "source": "Росстат, число родившихся в 2023 году",
    "url": METADATA["births_source"],
}


def draw_region(rng):
    ticket = rng.randrange(TOTAL_BIRTHS)
    for region, weight in zip(REGIONS, WEIGHTS):
        if ticket < weight:
            return region
        ticket -= weight
    raise AssertionError("Birth weights do not cover the draw")


def draw_city(rng):
    city = CITIES[bisect_right(CITY_CUTOFFS, rng.randrange(CITY_CUTOFFS[-1]))]
    return {**city, "terrain": CITY_TERRAIN.get(city["id"])}


def draw_profile(rng, location):
    sex = rng.choice(("f", "m"))
    surname = rng.choice(SURNAMES)[sex == "m"]
    full_name = f"{rng.choice(NAMES[sex])} {surname}"
    household, parents, older_children = rng.choice(HOUSEHOLDS)
    return {
        **location,
        "name": full_name,
        "sex": sex,
        "household": household,
        "older_children": older_children,
        "parents": [{"age": rng.randrange(22, 43), "job": rng.choice(JOBS)} for _ in range(parents)],
        "income": rng.choice(INCOMES),
    }


def parent_profiles(rng, parents, *, updated_parent_model):
    if len(parents) == 2:
        roles = ("mother", "father")
    else:
        roles = ("father" if rng.randrange(4) == 0 else "mother",)

    if not updated_parent_model:
        return [{**parent, "role": role} for parent, role in zip(parents, roles)]

    if len(roles) == 2:
        roll = rng.randrange(100)
        if roll < 90:
            gap = rng.choice((0, 1, 1, 2, 2, 2, 3, 3, 4, 5))
        elif roll < 98:
            gap = rng.randint(6, 9)
        else:
            gap = rng.randint(10, 18)
        older_father = rng.randrange(4) != 0
        limit = min(37, (58 if older_father else 45) - gap)
        younger = round(rng.triangular(20, limit, min(28, limit)))
        ages = (younger, younger + gap) if older_father else (younger + gap, younger)
    else:
        upper = 46 if roles[0] == "father" else 43
        ages = (round(rng.triangular(20, upper, 29)),)

    return [
        {"role": role, "age": age, "job": rng.choices(*PARENT_PROFESSIONS[role], k=1)[0]}
        for role, age in zip(roles, ages)
    ]


def sibling_profile(rng, age_at_birth, used_names):
    sex = rng.choice(("f", "m"))
    name = rng.choice([name for name in NAMES[sex] if name not in used_names])
    used_names.add(name)
    return {"name": name, "sex": sex, "age_at_birth": age_at_birth}


def birth_record(seed, birth_date=None, *, updated_parent_model=False, detailed_family=False):
    rng = random.Random(seed)
    if birth_date is None:
        profile = draw_profile(rng, {"region": draw_region(rng)})
        first_day = date(YEAR, 1, 1)
        days = (date(YEAR + 1, 1, 1) - first_day).days
        birth_date = first_day + timedelta(days=rng.randrange(days))
        companions = [draw_profile(rng, {"region": draw_region(rng)}) for _ in range(3)]
    else:
        city = draw_city(rng)
        profile = draw_profile(rng, {"city": city})
        named_companions = NAMED_COMPANIONS.get(city["name"], ())
        # Keep the usual draws so the remaining random peers stay reproducible.
        companions = [
            draw_profile(rng, {"city": draw_city(rng)})
            for _ in range(max(3, len(named_companions) + 1))
        ]
        for companion, (name, sex) in zip(companions, named_companions):
            companion.update(city=city, name=name, sex=sex)
    parent_rng = random.Random(f"1inRussia:parents:{seed}")
    for person in (profile, *companions):
        person["parents"] = parent_profiles(
            parent_rng, person["parents"], updated_parent_model=updated_parent_model
        )
    if detailed_family:
        sibling_rng = random.Random(f"1inRussia:birth-siblings:{seed}")
        count = sibling_rng.choices(range(4), weights=(42, 37, 17, 4), k=1)[0]
        youngest_parent = min(parent["age"] for parent in profile["parents"])
        max_gap = min(13, youngest_parent - 16)
        gaps = sorted(sibling_rng.sample(range(1, max_gap + 1), count), reverse=True)
        used_names = {profile["name"].split()[0]}
        profile["siblings"] = [sibling_profile(sibling_rng, gap, used_names) for gap in gaps]
        profile["older_children"] = count
        parents = "два родителя" if len(profile["parents"]) == 2 else "один родитель"
        if count:
            parents += " и " + ("старший ребёнок" if count == 1 else "старшие дети")
        profile["household"] = parents
    health_rng = random.Random(f"1inRussia:birth-health:{seed}")
    condition = health_rng.choice(BIRTH_CONDITIONS) if health_rng.random() < BIRTH_CONDITION_CHANCE else None
    return {
        **profile,
        "date": birth_date.isoformat(),
        "companions": companions,
        "condition": condition,
        "condition_chance": BIRTH_CONDITION_CHANCE,
    }
