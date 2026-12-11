"""Recurring people, hobbies and places in a life."""

import random

from .birth import NAMES
from .life_choices import chapter, option
from .life_finance import DACHA_RENT, DACHA_SALE, DACHA_UPKEEP, SIMULATION_BUSINESS_AGES, business_cost, market_size, money_text


def connection_schedule(seed, occupied, career_break):
    rng = random.Random(f"1inRussia:connections:ages:{seed}")
    plan = {}

    def place(event, ages, reserved=()):
        eligible = [age for age in ages if age not in plan and age not in reserved]
        age = rng.choice([age for age in eligible if age not in occupied] or eligible)
        plan[age] = event
        return age

    meeting = place("friend_meeting", range(8, 13))
    departure = place("friend_departure", range(meeting + 3, 18))
    career_reserved = {*SIMULATION_BUSINESS_AGES, *career_break}
    place("friend_return", range(max(24, departure + 8), 42), career_reserved)
    hobby = place("hobby_start", range(12, 17))
    practice = place("hobby_practice", range(max(16, hobby + 2), 24))
    place("hobby_work", range(max(25, practice + 2), 45), career_reserved)
    dacha = place("dacha_start", range(38, 57), SIMULATION_BUSINESS_AGES)
    place("dacha_later", range(dacha + 4, dacha + 11), SIMULATION_BUSINESS_AGES)
    return plan


class LifeConnections:
    def __init__(self, seed, birth, destination, occupied, career_break):
        self.seed = seed
        self.birthplace = birth["city"]
        self.destination = destination
        self.plan = connection_schedule(seed, occupied, career_break)
        self.ages = {event: age for age, event in self.plan.items()}
        self.choices = {}
        self.links = {}
        self.news = {}
        rng = random.Random(f"1inRussia:connections:friend:{seed}")
        local = [peer for peer in birth["companions"] if peer["city"]["id"] == self.birthplace["id"]]
        if local:
            peer = rng.choice(local)
            self.friend = {"name": peer["name"], "sex": peer["sex"]}
        else:
            used_names = {birth["name"].split()[0], *(sibling["name"] for sibling in birth["siblings"])}
            sex = rng.choice(("f", "m"))
            self.friend = {"name": rng.choice([name for name in NAMES[sex] if name not in used_names]), "sex": sex}

    def add_news(self, age, text, kind="good"):
        self.news.setdefault(age, []).append({"kind": kind, "text": text})

    def turn(self, age, previous, city):
        event = self.plan[age]
        writers = {
            "friend_meeting": self.friend_meeting,
            "friend_departure": self.friend_departure,
            "friend_return": self.friend_return,
            "hobby_start": self.hobby_start,
            "hobby_practice": self.hobby_practice,
            "hobby_work": self.hobby_work,
            "dacha_start": self.dacha_start,
            "dacha_later": self.dacha_later,
        }
        return writers[event](age, previous, city)

    def friend_meeting(self, age, previous, city):
        name = self.friend["name"]
        return chapter(age, "Общий проект после уроков", f"На перемене {name} предлагает вместе сделать карту двора для школьной выставки.",
                       option("turn_friend_meet", "Доделать карту вместе", f"Вы закончили карту вдвоём. С тех пор {name} часто зовёт вас гулять.", (0, 3, 2, 5)),
                       option("turn_friend_classmate", "Помочь в школе и пойти домой", "Вы помогли с картой в школе и продолжили видеться на уроках.", (2, 1, 2, 1)))

    def friend_departure(self, age, previous, city):
        name = self.friend["name"]
        destination = self.destination["name"]
        self.links[age] = self.ages["friend_meeting"]
        self.add_news(age, f"{name} переезжает с семьёй. Новый город — {destination}.", "departure")
        return chapter(age, "Знакомый из школы уезжает", f"Семья уже собирает вещи. {name} хочет увидеться с вами перед отъездом.",
                       option("turn_friend_keep", "Договориться регулярно общаться", "Вы завели привычку созваниваться и рассказывать друг другу, как прошла неделя.", (0, -2, 1, 6)),
                       option("turn_friend_visit", "Обсудить с родителями поездку на каникулах", "Взрослые помогли договориться о поездке. У вас появились общие планы на каникулы.", (0, 4, 0, 4)),
                       option("turn_friend_goodbye", "Попрощаться перед отъездом", "Вы встретились перед отъездом. Потом связь постепенно сошла на нет.", (1, -3, 0, -4)))

    def friend_return(self, age, previous, city):
        name = self.friend["name"]
        departure = self.choices["friend_departure"]
        self.links[age] = self.ages["friend_departure"]
        business = previous["finance"]["business"]
        can_switch = previous["work"] != "Переобучение" and not (business and business["status"] == "active" and business["mode"] == "full")
        if departure == "turn_friend_goodbye" or not can_switch:
            return chapter(age, "Сообщение спустя годы", f"{name} присылает фотографию школьной карты и спрашивает, как у вас дела.",
                           option("turn_friend_reconnect", "Договориться о встрече или звонке", "После разговора вы снова стали писать друг другу.", (0, 5, 0, 7)),
                           option("turn_friend_let_go", "Ответить и оставить прошлое в прошлом", "Вы обменялись новостями и сохранили фотографию на память.", (1, 2, 0, -2)))
        target = self.destination
        moving = city["id"] != target["id"]
        cost = (55_000 if market_size(target) == "large" else 32_000) if moving else 0
        career = {"small": ("Мастер сервисной службы", 630_000), "medium": ("Координатор сервисной команды", 870_000),
                  "large": ("Координатор проектов", 1_140_000)}[market_size(target)]
        actions = [option("turn_friend_stay", "Остаться на нынешнем месте", "Вы решили сохранить привычную жизнь и продолжили общаться.", (2, 2, 0, 3))]
        if previous["savings"] >= cost:
            offer = {**option("turn_friend_job", "Принять предложение и переехать" if moving else "Принять предложение о работе",
                              f"Знакомство со школьных лет привело к новой работе. Ваша должность — {career[0].lower()}.", (-2, 4, 3, 4)),
                     "work": career, "salary_rate": 0, "work_health": 0, "impact": "Базовая ставка — " + money_text(career[1]) + " в год."}
            if moving:
                offer.update(location="destination", residence=target, cost=cost)
            actions.insert(0, offer)
        elif moving:
            actions.insert(0, option("turn_friend_keep_job_contact", "Отказаться от переезда и попросить знакомить с вакансиями", "Вы отложили переезд и договорились делиться подходящими вакансиями.", (1, 0, 1, 4)))
        return chapter(age, "Предложение от школьного знакомого", f"{name} может порекомендовать вас в свою команду. Город работы — {target['name']}.", *actions)

    def hobby_start(self, age, previous, city):
        return chapter(age, "Велосипед с тугой цепью", "Велосипед плохо едет, а сосед показывает, как искать причину. Он даст инструменты и поможет с первыми попытками.",
                       option("turn_hobby_bike", "Попробовать починить велосипед вместе", "После ремонта вы стали замечать, как устроены тормоза, цепь и переключатели, и захотели разобраться дальше.", (0, 3, 5, 2)),
                       option("turn_hobby_ride", "Поехать кататься на исправном велосипеде", "Вы взяли на прогулку другой велосипед. Ремонт так и остался соседским увлечением.", (3, 4, 0, 1)))

    def hobby_practice(self, age, previous, city):
        if self.choices["hobby_start"] != "turn_hobby_bike":
            return None
        self.links[age] = self.ages["hobby_start"]
        return chapter(age, "Соседи просят помочь с велосипедами", "В доме узнали, что вы умеете чинить велосипеды. Несколько соседей готовы принести детали и помочь обустроить место для работы.",
                       option("turn_hobby_practice", "Устроить день ремонта во дворе", "Вы починили несколько велосипедов. Соседи помогли оборудовать верстак, а вы завели тетрадь с заметками о ремонте.", (-2, 2, 5, 6)),
                       option("turn_hobby_rest", "Оставить ремонт для себя и друзей", "Ремонт остался увлечением, к которому можно вернуться в спокойный выходной.", (2, 4, 1, 1)))

    def hobby_work(self, age, previous, city):
        if self.choices.get("hobby_practice") != "turn_hobby_practice":
            return None
        self.links[age] = self.ages["hobby_start"]
        business = previous["finance"]["business"]
        active = business and business["status"] == "active"
        training = previous["work"] == "Переобучение"
        actions = [option("turn_hobby_unpaid", "Чинить велосипеды в свободное время", "Вы сохранили привычный график и продолжили чинить велосипеды для знакомых.", (1, 4, 1, 3))]
        if not active and not training:
            salary = {"small": 510_000, "medium": 680_000, "large": 870_000}[market_size(city)]
            actions.insert(0, {**option("turn_hobby_job", "Устроиться мастером по ремонту велосипедов",
                                       "Тетрадь с записями о ремонте помогла на собеседовании. Вы стали работать мастером в сервисе.", (0, 3, 5, 2)),
                              "work": ("Мастер по ремонту велосипедов", salary), "salary_rate": 0, "work_health": 0,
                              "impact": "Базовая ставка — " + money_text(salary) + " в год."})
            cost = business_cost("finance_side", city)
            if previous["savings"] >= cost:
                actions.insert(1, {**option("finance_side", "Открыть веломастерскую параллельно с работой",
                                           "Первые клиенты вашей веломастерской пришли по рекомендации соседей. Дальше доход зависит от заказов.", (-2, 3, 4, -1)),
                                  "impact": "Вложения — " + money_text(cost) + ". Доход и риск убытков зависят от заказов."})
        if len(actions) == 1:
            self.add_news(age, "Соседи ещё помнят ваш день ремонта. Вас пригласили помочь с настройкой велосипедов перед общей поездкой.")
            return None
        return chapter(age, "Из увлечения в профессию", "В велосервисе ищут мастера. Можно выйти на посменную работу или продолжать чинить велосипеды в своём темпе.", *actions)

    def dacha_start(self, age, previous, city):
        actions = [
            {**option("turn_dacha_share", "Сохранить дачу вместе с родными", "Вы договорились делить расходы по даче с родными и составили график поездок.", (0, 3, 0, 5)),
             "dacha": "shared", "impact": "Уход за дачей — " + money_text(DACHA_UPKEEP["shared"]) + " в год."},
            self.sell_dacha(),
        ]
        if previous["savings"] >= 92_000:
            actions.insert(1, {**option("turn_dacha_restore", "Вложиться в ремонт дачи", "Вы отремонтировали крышу и сделали комнату, в которой могут остаться родные.", (-2, 5, 1, 5)),
                               "dacha": "restored", "cost": 92_000, "impact": "Уход после ремонта — " + money_text(DACHA_UPKEEP["restored"]) + " в год."})
        return chapter(age, "Что делать с бабушкиной дачей?", "В семье делят бабушкино наследство. Вам досталась доля в даче. Домом можно пользоваться вместе с родными или продать долю.", *actions)

    def sell_dacha(self):
        return {**option("turn_dacha_sell", "Продать свою долю", "Вы договорились о продаже доли. Полученные деньги пополнили накопления.", (1, 3, 0, -2)),
                "dacha": "sold", "impact": "Продажа принесёт " + money_text(DACHA_SALE) + "."}

    def dacha_later(self, age, previous, city):
        decision = self.choices["dacha_start"]
        if decision == "turn_dacha_sell":
            return None
        self.links[age] = self.ages["dacha_start"]
        upkeep = DACHA_UPKEEP["restored" if decision == "turn_dacha_restore" else "shared"]
        actions = [
            {**option("turn_dacha_reunion", "Устраивать на даче семейные встречи", "Появилась традиция собираться на даче. Родные делят дела по дому и приезжают по очереди.", (1, 4, 0, 7)),
             "impact": "Уход за дачей — " + money_text(upkeep) + " в год."},
            self.sell_dacha(),
        ]
        if decision == "turn_dacha_restore":
            actions.insert(1, {**option("turn_dacha_rent", "Сдавать дачу на часть лета", "Родные согласовали свободные недели, и дача стала приносить сезонный доход.", (-1, 2, 2, -2)),
                               "dacha": "rental", "impact": "Доход — " + money_text(DACHA_RENT) + " в год. Уход — " + money_text(DACHA_UPKEEP["rental"]) + " в год."})
        return chapter(age, "Как пользоваться дачей дальше?", "Прошло несколько лет. Родные хотят понять, какие у каждого планы на дом и летние поездки.", *actions)

    def decorate(self, years):
        friend = None
        neighbourhoods = {}
        observed_building = {}
        for year in years:
            age = year["age"]
            city = year.get("residence", self.birthplace)
            city_id = city["id"]
            if city_id not in neighbourhoods:
                rng = random.Random(f"1inRussia:neighbourhood:{self.seed}:{city_id}")
                start = age + rng.randint(10, 28)
                neighbourhoods[city_id] = (age, start, start + rng.randint(2, 3), rng.choice(("park", "housing")))
            first, start, finish, destination = neighbourhoods[city_id]
            phase = "yard" if age < start else "building" if age < finish else destination
            year["neighbourhood"] = phase
            origin = self.links.get(age)
            if not any(event["kind"] == "death" and event["role"] == "hero" for event in year["health_events"]):
                if phase == "building" and city_id not in observed_building:
                    observed_building[city_id] = age
                    self.add_news(age, "На месте площадки, где играли в футбол, поставили строительный забор.", "ordinary")
                    origin = first if origin is None else origin
                if phase == destination and city_id in observed_building:
                    text = "За строительным забором выросли дома. В первые квартиры уже въезжают соседи."
                    if phase == "park":
                        text = "На месте стройки открыли парк с дорожками и молодыми деревьями."
                    self.add_news(age, text)
                    construction_year = observed_building.pop(city_id)
                    origin = construction_year if origin is None else origin
            if origin is not None:
                year["memory_origin"] = origin
            if age in self.news:
                year["life_events"] = self.news[age]
            event = self.plan.get(age)
            decision = self.choices.get(event)
            if event == "friend_meeting" and decision:
                closely = "Подруга детства" if self.friend["sex"] == "f" else "Друг детства"
                casually = "Одноклассница" if self.friend["sex"] == "f" else "Одноклассник"
                friend = {**self.friend, "city": self.birthplace, "status": closely if decision == "turn_friend_meet" else casually}
            elif event == "friend_departure" and age in self.news:
                status = {"turn_friend_goodbye": "Связь прервалась", "turn_friend_visit": "Встречаетесь на каникулах",
                          "turn_friend_keep": "Продолжаете общаться"}.get(decision, "Переезд")
                friend = {**friend, "city": self.destination, "status": status}
            elif event == "friend_return" and decision in {"turn_friend_reconnect", "turn_friend_job"}:
                friend = {**friend, "status": "Снова на связи" if decision == "turn_friend_reconnect" else "Помог с поиском работы"}
            if friend:
                year["friend"] = friend
