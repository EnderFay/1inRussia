"""Build annual scenes and fictional simulation values from a saved playthrough."""

import json
import random
from pathlib import Path

from birth import sibling_profile
from life_choices import CHILD_CHOICES, PARTNER_CHOICES
from life_finance import FAMILY_FUNDS, PAID_JOBS, Finances, market_size
from life_health import FamilyHealth
from life_options import CAREER_ROUTES, LINKED_OUTCOMES, SCENARIO_OUTCOMES

DECISION_AGES = (8, 16, 29, 54)

# Health, mood, learning, and relationships on a scale of 0 to 100.
MEMORIES = {
    "camera": (0, 3, 5, 0), "notebook": (0, 2, 3, 4),
    "college": (0, 2, 10, 2), "school": (0, 0, 13, 0),
    "workshop": (-4, 5, 5, 4), "teach": (1, 3, 3, 9),
    "mentor": (0, 4, 4, 7), "album": (0, 4, 1, 6),
}
EXTRA_INCOME = {
    "summer_job": 27_000, "take_overtime": 63_000,
    "bonus_reserve": 45_000, "bonus_training": 45_000, "bonus_visit": 45_000,
}
SPENDING_CHANGE = {
    "keep_buffer": -7, "take_course": 12, "ask_for_help": 4, "vacation": 12,
    "bonus_reserve": -6, "bonus_training": 8, "bonus_visit": 5, "repair_full": 10,
}
INITIAL_CAPS = (92, 81, 80, 84)
LOCAL_JOBS = {
    "small": (("Кассир", 390_000), ("Охранник", 445_000), ("Повар", 510_000), ("Фермер", 570_000)),
    "medium": (("Продавец-консультант", 460_000), ("Мастер по ремонту", 525_000),
               ("Логист", 640_000), ("Инженер", 760_000)),
    "large": (("Специалист поддержки", 620_000), ("Тестировщик", 790_000),
              ("Веб-разработчик", 1_060_000), ("Аналитик данных", 1_210_000)),
}


def simulation_effects(item):
    effects = item["effects"] if item["effects"] is not None else MEMORIES[item["key"]]
    if item["key"].startswith(("resource_", "care_", "turn_")):
        return effects
    changes = [value * 2 if value < 0 else (value * 3 + 1) // 2 for value in effects]
    strongest_effect = max(effects)
    for index in (2, 3):
        if 0 < effects[index] < strongest_effect:
            changes[index] = effects[index] // 2
    # Specialization requires time that would otherwise go to rest or relationships.
    if min(changes) == 0 and max(changes) >= 6:
        strongest = changes.index(max(changes))
        sacrificed = (3, 2, 1, 0)[strongest]
        changes[sacrificed] = min(changes[sacrificed] - 3, -1)
    return changes


def updated_caps(caps, changes):
    return [min(100, max(1, cap + delta)) for cap, delta in zip(caps, changes)]


def market_job(seed, city, education_route, learning):
    rng = random.Random(f"1inRussia:local-job:{seed}:{city['id']}")
    market = market_size(city)
    jobs = LOCAL_JOBS[market]
    if education_route == "college_food" and market != "large":
        return "Повар", 510_000
    return rng.choice(jobs[2:] if learning >= 49 else jobs[:2])

# The tone weights are part of save replay. Diary notes use a separate draw.
STAGES = (
    (0, "Первые годы", ("warm", "ordinary", "good")),
    (7, "Школьные годы", ("warm", "hard", "good", "ordinary")),
    (16, "Юность", ("warm", "ordinary", "good", "hard")),
    (23, "Взрослая жизнь", ("warm", "ordinary", "good", "hard", "warm")),
    (45, "Зрелые годы", ("good", "warm", "ordinary", "hard")),
    (61, "На новом ритме", ("warm", "ordinary", "good", "hard")),
    (78, "Поздние годы", ("warm", "ordinary", "good", "hard")),
)
AMBIENT_NOTES = json.loads((Path(__file__).resolve().parent / "data" / "life-atmosphere.json").read_text("utf-8"))


def work_status(age, decisions, career=None, *, financial=False):
    if age < 7:
        return "Дошкольный возраст", "Своего дохода пока нет", 0
    if age < 16 or {"college", "school"}.isdisjoint(decisions):
        return "Школа", "Учёба", 0
    if "college" in decisions:
        if age < 20:
            return "Колледж", "Учёба и практика", 0 if financial else 48_000
        education = "Среднее профессиональное"
    else:
        if age < 18:
            return "Старшая школа", "Учёба", 0
        if age < 22:
            return ("Вуз", "Учёба", 0) if financial else ("Вуз", "Учёба и подработка", 120_000)
        education = "Высшее"
    if "retirement" in decisions:
        return education, "На пенсии", 295_000
    if "part_time" in decisions:
        return education, "Неполная рабочая неделя", 440_000
    if "workshop" in decisions:
        return education, "Своя мастерская", 840_000
    if "teach" in decisions:
        return education, "Работа и вечерний кружок", 690_000
    if career is not None:
        job, salary = career
        return education, job, salary
    return education, "Работа по специальности", 575_000


def household_at(age, birth, decisions, child_births, relatives, extended, health):
    ever_partnered = not PARTNER_CHOICES.isdisjoint(decisions)
    partnered = health["partner"] if health is not None else ever_partnered
    at_family_home = (
        not ever_partnered and {"move_out", "lives_solo"}.isdisjoint(decisions) if extended else age < 18
    )
    people = []
    siblings = []
    for profile in relatives["siblings"]:
        gap = profile["age_at_birth"]
        if health is not None and "living_siblings" in health and -gap not in health["living_siblings"]:
            continue
        sibling_age = age + gap
        if sibling_age >= 0:
            sibling = {"role": "sibling", "age": sibling_age, "sex": profile["sex"]}
            if "name" in profile:
                sibling["name"] = profile["name"]
            siblings.append(sibling)
    with_parents = False
    with_guardian = False
    if at_family_home and birth:
        parents = [parent for parent in birth["parents"] if health is None or parent["role"] in health["living_parents"]]
        with_parents = bool(parents)
        with_guardian = not parents and age < 18
        people.extend({"role": "parent", "age": age + parent["age"], "sex": "f" if parent["role"] == "mother" else "m"}
                      for parent in parents)
        if with_guardian:
            people.append({"role": "guardian", "age": age + 35, "sex": relatives["guardian"]})
        people.extend(sibling for sibling in siblings if sibling["age"] < 20)
    if partnered:
        people.append({"role": "partner", "age": age, "sex": relatives["partner"]})
    if health is not None and "living_children" in health:
        child_births = [(year, sex) for year, sex in child_births if year in health["living_children"]]
    children = [age - year for year, _ in child_births]
    people.extend({"role": "child", "age": age - year, "sex": sex}
                  for year, sex in child_births if age - year < 18)
    family = {"with_parents": with_parents, "with_guardian": with_guardian, "partner": partnered,
              "children": children, "companions": people}
    if birth and "siblings" in birth:
        family["siblings"] = siblings
    return family


def family_news(seed, age, family, siblings, health_events, *, simulation=False):
    events = []
    for sibling in siblings:
        gap = sibling["age_at_birth"]
        female = sibling["sex"] == "f"
        if age and age + gap == 0:
            relative = "появилась младшая сестра" if female else "появился младший брат"
            events.append({"kind": "birth", "text": f'У вас {relative} {sibling["name"]}.'})
        if age and age + gap == 20 and (not simulation or any(
                sibling["name"] == profile["name"] for profile in family["siblings"])):
            if female:
                relative = "Младшая сестра" if gap < 0 else "Старшая сестра"
            else:
                relative = "Младший брат" if gap < 0 else "Старший брат"
            name = f' {sibling["name"]}' if "name" in sibling else ""
            verb = "съехала" if female else "съехал"
            events.append({"kind": "departure", "text": f"{relative}{name} {verb} из семейного дома."})
    rng = random.Random(f"1inRussia:family-news:{seed}:{age}")
    if not simulation and age and not health_events and rng.randrange(20) == 0:
        person = rng.choice([{"role": "hero"}, *family["companions"]])
        f = person.get("sex") == "f"
        text = {
            "hero": "Вы заболели простудой и через несколько дней поправились.",
            "parent": "Мама простудилась и через несколько дней поправилась." if f else "Папа простудился и через несколько дней поправился.",
            "guardian": "Ваш опекун заболел простудой и вскоре поправился.",
            "sibling": "Сестра простудилась и вскоре поправилась." if f else "Брат простудился и вскоре поправился.",
            "partner": "Ваш близкий человек простудился и вскоре поправился.",
            "child": "Ваш ребёнок простудился и через несколько дней поправился.",
        }[person["role"]]
        events.append({"kind": "illness", "text": text})
    return events


def yearly_scenes(seed, journal, end_age, birth, *, extended=False, health_years=None, financial=False,
                  destination=None, choose=None):
    simulation = choose is not None
    rng = random.Random(f"1inRussia:annual:{seed}")
    ambient_rng = random.Random(f"1inRussia:ambient:{seed}")
    appearance_rng = random.Random(f"1inRussia:family-appearance:{seed}")
    sexes = ("f", "m")
    older_children = birth["older_children"] if birth else 0
    relatives = {
        "guardian": appearance_rng.choice(sexes), "partner": appearance_rng.choice(sexes),
        "siblings": [{"age_at_birth": offset * 3, "sex": appearance_rng.choice(sexes)}
                     for offset in range(1, older_children + 1)],
    }
    detailed_family = bool(birth and "siblings" in birth)
    if detailed_family:
        relatives["siblings"] = list(birth["siblings"])
        younger_names = {birth["name"].split()[0], *(sibling["name"] for sibling in birth["siblings"])}
        mother = next((parent for parent in birth["parents"] if parent["role"] == "mother"), None)
        younger_rng = random.Random(f"1inRussia:younger-siblings:{seed}")
        next_sibling_birth = 2
        younger_count = 0
    metrics = [rng.randrange(73, 91), rng.randrange(57, 77),
               rng.randrange(19, 31), rng.randrange(51, 71)]
    if extended and birth.get("condition"):
        metrics[0] -= 8
    caps = list(INITIAL_CAPS)
    family_health = FamilyHealth(seed, birth, metrics[0]) if simulation else None
    initial_funds, adult_support = FAMILY_FUNDS[birth["income"]] if simulation else (0, 0)
    savings = 0
    finances = Finances(seed, simulation=simulation) if financial else None
    stage_index = 0
    decisions = []
    career = None
    education_route = None
    residence = None
    spending_adjustment = 0
    child_births = []
    years = []
    for age in range(end_age + 1):
        if stage_index + 1 < len(STAGES) and age >= STAGES[stage_index + 1][0]:
            stage_index += 1
        start, stage, tones = STAGES[stage_index]
        if age == start:
            notes = list(AMBIENT_NOTES[str(start)])
            ambient_rng.shuffle(notes)
            quiet_year = ambient_rng.randrange(3)
        tone = rng.choice(tones)
        event = notes.pop() if age and notes and (age - start) % 3 != quiet_year else None
        updates = [rng.randrange(-2, 3), 2 if tone == "good" else -2 if tone == "hard" else 0,
                   2 if age < 24 else rng.randrange(-1, 2), 2 if tone == "warm" else 0]
        health = family_health.advance(age, metrics[0]) if simulation else (
            health_years[age] if health_years is not None else None)
        health_events = health["events"] if health else []
        hero_died = any(event["kind"] == "death" and event["role"] == "hero" for event in health_events)
        choices = journal.get(age, ())
        city_before = (residence or birth["city"]) if simulation else None
        picks = []
        pending_choice = False
        if simulation:
            metrics[0] = family_health.people["hero"].score
            updates = [rng.randrange(-1, 2) - int(age >= 55), updates[1] - 1,
                       int(age < 14) - int(age >= 26), 1 if tone == "warm" else -1]
            if not hero_died:
                picks, pending_choice = choose(age, health, years[-1] if years else None, city_before)
            choices = [(picked["key"], picked["memory"], simulation_effects(picked)) for picked in picks]
        memories = []
        for index, (key, memory, effects) in enumerate(choices):
            picked = picks[index] if simulation else None
            if picked and "caps" in picked:
                caps = updated_caps(caps, picked["caps"])
            if picked and "treatment" in picked:
                family_health.treat(picked["treatment"], picked["care"])
            if picked and "parent_support" in picked:
                family_health.support(*picked["parent_support"])
            if picked and "health_news" in picked:
                health_events.append({"role": "hero", "kind": "injury", "text": picked["health_news"]})
            decision = CAREER_ROUTES.get(key, key)
            if simulation and age == 16 and decision in ("college", "school"):
                education_route = key
            decisions.append(decision)
            outcome = picked if simulation else LINKED_OUTCOMES.get(key) or SCENARIO_OUTCOMES.get(key)
            if outcome is not None:
                career = outcome.get("work", career)
                spending_adjustment += outcome.get("spending_rate", 0)
                if outcome.get("independent"):
                    decisions.append("move_out")
                location = outcome.get("location")
                if location == "destination":
                    residence = outcome.get("residence", destination)
                    decisions.append("move_out")
                elif location == "birth":
                    residence = None
            memories.append(memory)
            if key in CHILD_CHOICES:
                sex = appearance_rng.choice(sexes)
                child_births.append((age, sex))
                if simulation:
                    family_health.add_child(age, sex, health_events)
            if simulation and key in PARTNER_CHOICES:
                female = relatives["partner"] == "f"
                label = "Ваша партнёрша" if female else "Ваш партнёр"
                family_health.add("partner", "partner", 0, label, female=female, joined=age)
            if picked and picked.get("separate"):
                family_health.people.pop("partner", None)
            if effects is None:
                effects = MEMORIES[key]
            updates = [change + delta for change, delta in zip(updates, effects)]
        if (detailed_family and not hero_died and next_sibling_birth <= age <= 12 and younger_count < 2
                and mother is not None and mother["age"] + age <= 42
                and health is not None and len(health["living_parents"]) == len(birth["parents"])
                and younger_rng.randrange(100) < 6):
            sibling = sibling_profile(younger_rng, -age, younger_names)
            relatives["siblings"].append(sibling)
            if simulation:
                family_health.add_sibling(sibling, health_events)
            younger_count += 1
            next_sibling_birth = age + 2
        for health_event in health_events:
            fatal = health_event["kind"] == "death"
            if not simulation and health_event["role"] == "hero":
                updates[0] -= 12
            updates[1] -= 12 if fatal else 3 if simulation else 4
        if age or (simulation and health_events):
            ceilings = caps if simulation else (100,) * len(metrics)
            metrics = [min(cap, max(0, value + change)) for cap, value, change in zip(ceilings, metrics, updates)]
        city = (residence or birth["city"]) if simulation else None
        job = career
        if simulation and job is None:
            job = market_job(seed, city, education_route, metrics[2])
        education, work, salary = work_status(age, decisions, job, financial=financial)
        income = salary * rng.randrange(9, 12) // 10
        spending_rate = rng.randrange(67, 92) + spending_adjustment
        if simulation:
            health.update(family_health.household())
            if salary and work != "На пенсии":
                city_factor = {"small": 94, "medium": 100, "large": 116}[market_size(city)]
                family_advantage = adult_support // 10_000 * max(0, 35 - age) // 15
                income = salary * city_factor * (82 + metrics[2] // 3 + family_advantage) // 10_000
            else:
                income = salary
        family = household_at(age, birth, decisions, child_births, relatives, extended, health)
        family_events = family_news(seed, age, family, relatives["siblings"], health_events, simulation=simulation)
        if detailed_family and child_births and child_births[-1][0] == age:
            description = "родилась дочь" if child_births[-1][1] == "f" else "родился сын"
            family_events.append({"kind": "birth", "text": "У вас " + description + "."})
        if simulation:
            family["living_parents"] = health["living_parents"]
            family["children_born"] = len(child_births)
            if city_before != city:
                family_events.append({"kind": "departure", "text": f'Ваше новое место жизни — {city["name"]}.'})
            for born, sex in child_births:
                if age - born == 18 and born in health["living_children"]:
                    who = "Дочь съехала" if sex == "f" else "Сын съехал"
                    family_events.append({"kind": "departure", "text": who + " из семейного дома."})
        bonus = 0
        if extended:
            if not (family["with_parents"] or family["with_guardian"]):
                spending_rate += 3 + 3 * sum(child < 18 for child in family["children"])
            if "budget" in decisions:
                spending_rate -= 5
            for key, _, _ in choices:
                if financial:
                    if key not in PAID_JOBS:
                        bonus += EXTRA_INCOME.get(key, 0)
                else:
                    income += EXTRA_INCOME.get(key, 0)
                spending_rate += SPENDING_CHANGE.get(key, 0)
            if age >= 67 and not simulation:
                # A gradual change in this narrative, independent of the birth draw.
                metrics[0] = max(0, metrics[0] - 1)
        if finances is not None:
            keys = [key for key, _, _ in choices]
            income, spending, money, finance_events = finances.for_year(
                age, keys, savings, income, spending_rate, bonus, retired=work == "На пенсии", ended=hero_died,
                city=city, personal=sum(picked.get("cost", 0) for picked in picks),
                family_support={0: initial_funds, 18: adult_support}.get(age, 0), picks=picks)
            if simulation:
                if not hero_died and finances.on_career_break(age):
                    work = "Переобучение"
                if money["salary"]:
                    metrics[0] = min(caps[0], max(0, metrics[0] + finances.work_health))
                if any(event["kind"] == "business_closed" for event in finance_events):
                    metrics[1] = max(0, metrics[1] - 8)
                    if money["business"]["mode"] == "full" and not money["pension"]:
                        work = "Поиск работы"
                elif any(event["kind"] == "business_growth" for event in finance_events):
                    metrics[1] = min(caps[1], metrics[1] + 5)
                if money["salary"] and years:
                    previous_money = years[-1]["finance"]
                    previous_business = previous_money["business"]
                    if (not previous_money["salary"] and previous_business and previous_business["mode"] == "full"
                            and previous_business["status"] == "closed"):
                        finance_events.append({"kind": "employment_resumed", "text": "После закрытия бизнеса вы вернулись в найм."})
            if money["business"] and money["business"]["status"] == "active":
                if money["business"]["mode"] == "full":
                    work = "Своё дело" if not money["pension"] else "На пенсии, ведёт своё дело"
                elif money["salary"]:
                    work += " и своё дело"
            if money["part_time"] and not money["salary"] and not money["pension"] and age < 22:
                work = "Учёба и подработка"
        else:
            spending = income * max(0, min(spending_rate, 100)) // 100
        if hero_died:
            event = None
            metrics[0] = 0
            income = spending = 0
        savings += income - spending
        years.append({
            "age": age, "stage": stage, "event": event, "tone": "hard" if health_events else "ordinary",
            "memory": memories[-1] if memories else None, "memories": memories, "health_events": health_events,
            "family_events": family_events,
            "stats": metrics.copy(), "education": education, "work": work,
            "income": income, "spending": spending, "savings": savings,
            "family": family,
        })
        if finances is not None:
            years[-1].update(finance=money, finance_events=finance_events)
        if residence is not None:
            years[-1]["residence"] = residence
        if simulation:
            years[-1]["stat_caps"] = caps.copy()
            if pending_choice or hero_died:
                break
    return years
