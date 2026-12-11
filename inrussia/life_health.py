"""Seeded health events for the player and immediate family."""

import random
from dataclasses import dataclass
from typing import Optional

from .life_choices import PARTNER_CHOICES

# Fictional annual odds: minimum age, chance of illness, chance of death if ill.
HEALTH_ODDS = ((85, 0.033, 0.18), (70, 0.014, 0.12), (55, 0.006, 0.08), (0, 0.003, 0.07))
HEALTH_TEXT = {
    "hero": ("Вы перенесли тяжёлую болезнь и пошли на поправку.", "Ваша жизнь завершилась после тяжёлой болезни."),
    "mother": ("Мама перенесла тяжёлую болезнь и пошла на поправку.", "Мама умерла после тяжёлой болезни."),
    "father": ("Папа перенёс тяжёлую болезнь и пошёл на поправку.", "Папа умер после тяжёлой болезни."),
    "partner": ("Ваш близкий человек перенёс тяжёлую болезнь и пошёл на поправку.",
                "Вы потеряли любимого человека после тяжёлой болезни."),
}


def health_event(seed, role, year, person_age, partner_since=None):
    _, illness, fatality = next(band for band in HEALTH_ODDS if person_age >= band[0])
    rng = random.Random(f"1inRussia:health:{seed}:{role}:{year}:{partner_since}")
    if rng.random() >= illness:
        return None
    fatal = rng.random() < fatality
    return {"role": role, "kind": "death" if fatal else "illness", "text": HEALTH_TEXT[role][fatal]}


class LifeHealth:
    def __init__(self, seed, birth):
        self.seed = seed
        self.parents = {parent["role"]: parent["age"] for parent in birth["parents"]}
        self.partner_since = None
        self.death_age = None
        self.years = []

    def advance_to(self, age):
        while len(self.years) <= age and self.death_age is None:
            year = len(self.years)
            events = []
            if year:
                for role, birth_age in tuple(self.parents.items()):
                    event = health_event(self.seed, role, year, birth_age + year)
                    if event:
                        events.append(event)
                        if event["kind"] == "death":
                            del self.parents[role]
                if self.partner_since is not None:
                    event = health_event(self.seed, "partner", year, year, self.partner_since)
                    if event:
                        events.append(event)
                        if event["kind"] == "death":
                            self.partner_since = None
                event = health_event(self.seed, "hero", year, year)
                if event:
                    events.append(event)
                    if event["kind"] == "death":
                        self.death_age = year
            self.years.append({"living_parents": tuple(self.parents),
                               "partner": self.partner_since is not None, "events": events})

    def apply_choice(self, key, age):
        if key in PARTNER_CHOICES:
            self.partner_since = age
            self.years[age]["partner"] = True


MAX_AGE = 115
ILLNESSES = ("тяжёлая инфекция", "пневмония", "осложнение хронического заболевания")


def death_cause(illness, age, rng):
    if illness:
        return "illness", illness
    if age == 0:
        return "neonatal", "осложнения после рождения"
    if age >= MAX_AGE:
        return "age", "естественные причины"
    roll = rng.random()
    if age >= 18 and roll < 0.015:
        return "suicide", "самоубийство"
    if roll < (0.30 if age < 65 else 0.10):
        return "accident", "несчастный случай"
    if age >= 75 and roll > 0.40:
        return "age", "естественные причины"
    return "illness", "острое заболевание"


@dataclass
class PersonHealth:
    role: str
    born: int
    label: str
    score: int
    female: bool = False
    joined: int = 0
    illness: Optional[str] = None
    treated: bool = False
    alive: bool = True


class FamilyHealth:
    def __init__(self, seed, birth, hero_score):
        self.seed = seed
        self.people = {"hero": PersonHealth("hero", 0, "Вы", hero_score)}
        for parent in birth["parents"]:
            role = parent["role"]
            female = role == "mother"
            self.add(role, role, -parent["age"], "Мама" if female else "Папа", female=female)
        for sibling in birth["siblings"]:
            self.add_sibling(sibling)

    def add(self, key, role, born, label, *, female=False, joined=0):
        rng = random.Random(f"1inRussia:relative-health:{self.seed}:{key}:{born}:{joined}")
        score = rng.randrange(72, 91) - max(0, -born - 38) // 2
        self.people[key] = PersonHealth(role, born, label, score, female=female, joined=joined)

    def add_sibling(self, sibling, events=None):
        female = sibling["sex"] == "f"
        relative = "Сестра" if female else "Брат"
        born = -sibling["age_at_birth"]
        key = f"sibling:{born}"
        self.add(key, "sibling", born, f'{relative} {sibling["name"]}', female=female)
        if events is not None:
            self.record_birth_health(key, born, events)

    def add_child(self, age, sex, events):
        key = f"child:{age}"
        female = sex == "f"
        self.add(key, "child", age, "Дочь" if female else "Сын", female=female)
        self.record_birth_health(key, age, events)

    def record_birth_health(self, key, age, events):
        event = self.roll(key, self.people[key], age, 0)
        if event:
            events.append(event)

    def support(self, key, strength):
        person = self.people[key]
        person.score = min(100, person.score + strength)

    def treat(self, key, strength):
        self.support(key, strength)
        self.people[key].treated = strength >= 12

    def advance(self, age, hero_score):
        self.people["hero"].score = hero_score
        events = []
        treatable = []
        for key, person in self.people.items():
            if not person.alive:
                continue
            person_age = age - person.born
            if key != "hero" and age > max(0, person.born):
                wear = int(person_age >= 54) + int(person_age >= 80)
                person.score = max(0, person.score - wear)
            event = self.roll(key, person, age, person_age)
            if event:
                events.append(event)
            if person.illness and person.alive:
                treatable.append((key, person.label, person.illness, person_age))
        return {"events": events, "treatable": treatable, **self.household()}

    def household(self):
        return {
            "living_parents": tuple(key for key in ("mother", "father")
                                    if key in self.people and self.people[key].alive),
            "partner": "partner" in self.people and self.people["partner"].alive,
            "living_children": tuple(person.born for person in self.people.values()
                                     if person.role == "child" and person.alive),
            "living_siblings": tuple(person.born for person in self.people.values()
                                      if person.role == "sibling" and person.alive),
        }

    def roll(self, key, person, age, person_age):
        rng = random.Random(f"1inRussia:family-health:{self.seed}:{key}:{person.born}:{person.joined}:{age}")
        frailty = (100 - person.score) / 100
        death_risk = (0.0002 + max(0, person_age - 43) ** 3 / 1_650_000) * (0.4 + 2.4 * frailty)
        if person.illness:
            death_risk += (0.025 + 0.19 * frailty) * (0.22 if person.treated else 1)
        if person_age >= MAX_AGE or rng.random() < death_risk:
            person.alive = False
            cause, cause_label = death_cause(person.illness, person_age, rng)
            if key == "hero":
                text = "Ваша жизнь завершилась."
            else:
                verb = "умерла" if person.female else "умер"
                text = f"{person.label} {verb}."
            text += f" Причина смерти — {cause_label}."
            return {"role": person.role, "kind": "death", "text": text, "cause": cause, "cause_label": cause_label}
        if person.illness:
            person.score = min(100, person.score + (9 if person.treated else 5))
            person.illness = None
            person.treated = False
            return None
        illness_risk = 0.007 + 0.07 * frailty ** 2 + max(0, person_age - 45) * 0.0007
        if rng.random() < illness_risk:
            person.illness = rng.choice(ILLNESSES)
            person.score = max(0, person.score - 12)
            verb = "заболела" if person.female else "заболел"
            subject = "Вы заболели" if key == "hero" else f"{person.label} {verb}"
            text = f"{subject}. Диагноз — {person.illness}."
            return {"role": person.role, "kind": "illness", "text": text}
        return None
