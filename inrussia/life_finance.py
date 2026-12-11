"""Business decisions and annual cash movements in version 10 playthroughs."""

import random
from dataclasses import dataclass

from .life_choices import chapter, option

BUSINESS_AGES = (29, 35, 43, 52)
PAID_JOBS = {
    "finance_teen_job": 27_000, "summer_job": 27_000, "steady_shift": 36_000,
    "contract_written": 24_000, "contract_trial": 15_000, "path_summer_service": 38_000,
}
CAPITAL = {"finance_side": 120_000, "finance_full": 300_000, "finance_expand": 280_000}
START_SCALE = {"side": 290_000, "full": 880_000}
START_MODES = {"finance_side": "side", "finance_full": "full"}
MAX_BUSINESS_SCALE = 12_000_000
REGULAR_SCALE = {"side": 850_000, "full": 1_900_000}
SIMULATION_BUSINESS_AGES = (*BUSINESS_AGES, 40)
FAMILY_FUNDS = {"скромный": (0, 0), "средний": (12_000, 35_000), "выше среднего": (55_000, 125_000)}
HOUSING_DECISION_AGES = (32, 55)
HOME_EXPENSE_DISCOUNT = 9
CAREER_BREAK_EXPENSES = 110_000
DACHA_SALE = 180_000
DACHA_RENT = 30_000
DACHA_UPKEEP = {"shared": 9_000, "restored": 13_000, "rental": 17_000}


def market_size(city):
    population = city["population"]
    return "large" if population >= 1_000_000 else "small" if population < 250_000 else "medium"


def business_cost(key, city):
    if city is None:
        return CAPITAL[key]
    multiplier = {"large": 145, "medium": 110, "small": 80}[market_size(city)]
    return CAPITAL[key] * multiplier // 100


def money_text(value):
    return f"{value:,}".replace(",", "\u00a0") + "\u00a0₽"


def finance_option(key, label, memory, effects, impact=""):
    return {**option(key, label, memory, effects), "impact": impact}


TEEN_JOB = chapter(
    17, "Первая оплачиваемая работа",
    "На каникулах можно несколько недель помогать в местном магазине. Смены закончатся к началу занятий.",
    finance_option("finance_teen_job", "Взять оплачиваемые смены",
                   "За смены в магазине вам заплатили. Это был ваш первый самостоятельный заработок.",
                   (-2, 2, 3, 1), "Подработка принесёт " + money_text(PAID_JOBS["finance_teen_job"]) + " за этот год."),
    finance_option("finance_teen_study", "Подготовиться к занятиям",
                   "Вы посвятили каникулы учёбе и закончили задания, которые давно откладывали.",
                   (0, 1, 5, 0), "Дохода от подработки в этом году не будет."),
    finance_option("finance_teen_rest", "Оставить каникулы для отдыха",
                   "К началу занятий удалось выспаться и увидеться с друзьями.",
                   (3, 3, 0, 2), "Дохода от подработки в этом году не будет."),
)


def business_sale(scale):
    return scale * 3 // 4


def home_sale_price(home):
    return home["price"] * 5 // 4


def housing_chapter(age, previous, city):
    home = previous["finance"].get("home")
    if home:
        sale = {**option("life_sell_home", "Продать квартиру",
                         "Вы продали квартиру. Полученные деньги пополнили накопления.", (0, 3, 0, -2)),
                "home_sale": True, "impact": "Продажа принесёт " + money_text(home_sale_price(home)) + "."}
        keep = option("life_keep_home", "Оставить квартиру в собственности",
                      "Вы решили сохранить квартиру и отказаться от продажи.", (1, 1, 0, 2))
        return chapter(age, "Оставить квартиру или продать?", "Город, где у вас есть квартира — " + home["city"] + ".", sale, keep)

    market = market_size(city)
    price = {"small": 510_000, "medium": 760_000, "large": 1_150_000}[market]
    deposit = 60_000 if market == "large" else 35_000
    savings = previous["savings"]
    actions = [option("life_wait_for_home", "Пока сохранить нынешнее жильё",
                      "Вы пока остались на том же месте и сохранили накопления для будущих расходов.", (1, -1, 0, 2))]
    if savings >= deposit:
        actions.append({**option("life_rent_home", "Снять жильё с более удобной дорогой",
                                 "Вы внесли залог и переехали, чтобы меньше времени уходило на дорогу.", (2, 6, 0, -1)),
                        "cost": deposit, "independent": True})
    if savings >= price:
        actions.insert(0, {**option("life_buy_home", "Купить небольшую квартиру",
                                    "Вы купили квартиру и переехали в собственное жильё.", (-1, 8, 1, 4)),
                           "cost": price, "home_purchase": True, "independent": True,
                           "impact": f"Пока живёте в этом городе, доля обычных расходов будет ниже на {HOME_EXPENSE_DISCOUNT} п. п."})
    if len(actions) < 2:
        return None
    text = "Покупка квартиры обойдётся в " + money_text(price) + ". Доступно из накоплений — " + money_text(savings) + "."
    return chapter(age, "Решение о жилье", text, *actions)


def business_chapter(age, previous, city=None):
    savings = previous["savings"]
    business = previous["finance"]["business"]
    employed = city is None or previous["finance"]["salary"] > 0
    balance = ("Накопления к началу года — " if city is None else "Доступно из накоплений — ") + money_text(savings) + "."
    if city is not None and market_size(city) == "large":
        balance += " В крупном городе выше стартовые затраты и риск закрытия, но можно зарабатывать больше."
    if business and business["status"] == "active":
        sale = business_sale(business["scale"])
        sale_label = "Продать дело и вернуться к работе"
        sale_memory = "Вы передали дело покупателю и вернулись к привычному источнику дохода."
        if city is not None and business["mode"] == "side":
            sale_label = "Продать своё дело"
            sale_memory = "Вы передали дело покупателю и больше им не занимаетесь."
        actions = [
            finance_option("finance_keep", "Оставить дело в нынешнем масштабе",
                           "Вы сохранили привычный размер дела и оставили резерв в накоплениях.",
                           (1, 1, 0, 1), "Дополнительных вложений нет. Прибыль и риск убытка сохраняются."),
            finance_option("finance_sell", sale_label, sale_memory,
                           (2, 1, 1, 0), "Продажа принесёт " + money_text(sale) + ". Прибыль бизнеса прекратится."),
        ]
        cost = business_cost("finance_expand", city)
        if savings >= cost and business["can_expand"]:
            actions.append(finance_option(
                "finance_expand", "Вложиться в расширение",
                "Часть накоплений ушла на расширение. Теперь дело может выполнять более крупные заказы.",
                (-2, 2, 3, -1), money_text(cost) + " из накоплений. Выше возможная прибыль и риск потерь."))
        return chapter(age, "Что дальше со своим делом?",
                       "Вы выбираете, сохранить ли нынешний масштаб, расти или выйти из бизнеса. " + balance, *actions)

    actions = [
        finance_option("finance_employee", "Остаться в найме и договориться о прибавке" if employed
                       else "Устроиться на работу и договориться о ставке",
                       "Вы обсудили условия работы и договорились о более высокой ставке.",
                       (-1, 2, 2, 0), "Ставка по основной работе вырастет на 7% от базовой."),
        finance_option("finance_budget", "Сохранить работу и уменьшить регулярные траты" if employed
                       else "Устроиться на работу и сократить расходы",
                       "Вы пересмотрели счета и стали откладывать больше с прежнего дохода." if employed
                       else "Вы вышли на работу и пересмотрели регулярные расходы.",
                       (0, 2, 2, 0), "Доля обычных расходов снизится на 4 процентных пункта."),
    ]
    side_cost = business_cost("finance_side", city)
    full_cost = business_cost("finance_full", city)
    can_open = (age < 52 or city is not None) and savings >= side_cost
    if can_open:
        actions[1] = finance_option(
            "finance_side", "Запустить небольшое дело параллельно с работой" if employed
            else "Выйти на работу и запустить небольшое дело",
            "Вы вложили часть накоплений в небольшой проект и сохранили основную работу." if employed
            else "Вы вышли на работу и вложили часть накоплений в небольшой проект.",
            (-2, 2, 3, -1), money_text(side_cost) + " из накоплений. "
            + ("Зарплата сохранится, дело может принести прибыль или убыток." if employed
               else "Зарплата будет основным доходом. Дело может принести прибыль или убыток."))
        if savings >= full_cost:
            actions.append(finance_option(
                "finance_full", "Уйти из найма и открыть своё дело" if employed else "Открыть новое дело",
                "Вы ушли из найма и вложили накопления в бизнес, который теперь стал вашей основной работой."
                if employed else "Вы вложили накопления в новое дело, которое стало вашей основной работой.",
                (-3, 3, 4, -2), money_text(full_cost) + " из накоплений. Зарплаты не будет, доход зависит от бизнеса."))
    title = "Открывать ли своё дело?" if can_open else "На что опереться дальше?"
    if employed:
        text = "Можно вложить деньги в дело или сохранить работу." if can_open else "Вы решаете, как распорядиться рабочим доходом."
    else:
        text = "Можно начать новое дело или выйти на работу." if can_open else "Вы решаете, на каких условиях выйти на работу."
    return chapter(age, title, text + " " + balance, *actions)


def decision_impact(item):
    if "impact" in item:
        return item["impact"]
    if item["key"] in PAID_JOBS:
        return "Подработка принесёт " + money_text(PAID_JOBS[item["key"]]) + " за этот год."
    if "work" in item:
        text = "Базовая ставка — " + money_text(item["work"][1]) + " в год."
        if item.get("residence") and item.get("spending_rate"):
            text += f" Доля обычных расходов после переезда {item['spending_rate']:+} п. п."
        if item.get("work_health"):
            text += f" Здоровье {item['work_health']:+} за каждый год с зарплатой."
        return text
    if rate := item.get("spending_rate", 0):
        direction = "снизится" if rate < 0 else "вырастет"
        return f"Доля обычных расходов {direction} на {abs(rate)} п. п."
    return ""


RESOURCE_AGES = (22, 28, 47, 54)


def resource_chapter(age, savings, *, has_children, history):
    if age == 54:
        if not has_children:
            return None
        title = "Подарок ребёнку"
        text = "У ребёнка есть давнее желание. Можно купить подарок или провести день вместе."
        purchase = option("resource_gift", "Купить подарок ребёнку",
                          "Вы подарили ребёнку то, о чём он давно мечтал.", (0, 2, 0, 10))
        alternative = option("resource_child_time", "Провести день вместе",
                             "Вы отложили свои дела и провели с ребёнком весь день.", (-2, 2, 0, 5))
        cost, caps = 45_000, (0, 0, 0, 8)
    elif age == 28:
        title = "Покупка машины"
        text = "Можно купить подержанную машину и чаще ездить за город."
        purchase = option("resource_car", "Купить машину",
                          "Вы купили машину и стали чаще выбираться за город.", (-2, 11, 0, 1))
        alternative = option("resource_transit", "Пока ездить на транспорте",
                             "Вы сохранили деньги и нашли более удобный маршрут на транспорте.", (2, 0, 2, 0))
        cost, caps = 225_000, (0, 9, 0, 0)
    else:
        if "resource_course" in history:
            return None
        title = "Время на учёбу"
        text = "На практическом курсе можно освоить новый для работы навык."
        purchase = option("resource_course", "Оплатить практический курс",
                          "Вы прошли курс и применили новый навык в работе.", (-3, 1, 12, -2))
        alternative = option("resource_self_study", "Учиться самостоятельно",
                             "Вы нашли открытые материалы и начали разбирать их по вечерам.", (-2, 0, 5, 0))
        cost, caps = 62_000, (0, 0, 10, 0)
    if savings < cost:
        return None
    return chapter(age, title, text + " Доступно из накоплений — " + money_text(savings) + ".",
                   {**purchase, "cost": cost, "caps": caps}, alternative)


def treatment_chapter(age, person, savings):
    key, label, illness, person_age = person
    own = key == "hero"
    cost = 95_000 if key in ("mother", "father") else 70_000
    text = (f"Вы заболели. Диагноз — {illness}." if own else f"{label}, возраст {person_age} — {illness}.")
    text += " Доступно из накоплений — " + money_text(savings) + "."
    actions = [
        {**option("care_time", "Взять паузу для восстановления" if own else "Помочь с уходом",
                  "Вы выделили время на восстановление." if own else "Вы взяли на себя часть забот об уходе.",
                  (6, -3, -2, 0) if own else (-2, -2, 0, 5)), "treatment": key, "care": 8},
        option("care_wait", "Сохранить обычный распорядок",
               "Обычный распорядок сохранился, хотя переживания никуда не делись.",
               (-4, -4, 1, 0) if own else (0, -5, 1, -5)),
    ]
    if savings >= cost:
        label = "Оплатить операцию маме" if key == "mother" else "Оплатить лечение"
        paid = option("care_paid", label, "Вы оплатили лечение из накоплений.",
                      (13, 1, 0, 0) if own else (0, 4, 0, 7))
        actions.insert(0, {**paid, "treatment": key, "care": 24, "cost": cost,
                           "caps": (7, 0, 0, 0) if own else (0, 0, 0, 0),
                           "impact": "Лечение повысит шансы на восстановление."})
    else:
        text += " На оплату лечения требуется " + money_text(cost) + "."
    return chapter(age, "Нужно решить вопрос с лечением", text, *actions)


@dataclass
class Business:
    mode: str
    opened: int
    scale: int
    status: str = "active"
    expansions: int = 0
    reached_high_profit: bool = False

    def run_year(self, seed, age, reserve, scale_limit, city=None):
        rng = random.Random(f"1inRussia:business:{seed}:{self.opened}:{age}")
        roll = rng.randrange(100)
        if age - self.opened < 4:
            risk = 4 if self.mode == "side" else 7
        else:
            risk = 1 if self.mode == "side" else 2
        risk += min(3, self.expansions)
        if city is not None:
            risk += {"large": 8, "medium": 4, "small": 1}[market_size(city)]
            if age - self.opened < 3:
                risk += 5
        if (city is not None or age > self.opened) and roll < risk:
            self.status = "closed"
            loss = min(reserve, self.scale // 5)
            news = "Бизнес закрылся. Расходы при закрытии — " + money_text(loss) + "."
            return -loss, {"kind": "business_closed", "text": news}

        if roll < risk + 17:
            loss = self.scale * rng.randrange(10, 25) // 100
            if loss > reserve:
                self.status = "closed"
                return -reserve, {"kind": "business_closed",
                                  "text": "Не хватило накоплений, чтобы покрыть убыток. Бизнес пришлось закрыть."}
            return -loss, None

        profit = self.scale * rng.randrange(60, 112) // 100
        growth = rng.randrange(16, 31) if roll >= 52 else rng.randrange(2, 12)
        self.scale = min(scale_limit, self.scale * (100 + growth) // 100)
        if profit >= 3_000_000 and not self.reached_high_profit:
            self.reached_high_profit = True
            return profit, {"kind": "business_growth",
                            "text": "Бизнес вышел на крупные заказы. Прибыль за этот год — " + money_text(profit) + "."}
        return profit, None


class Finances:
    def __init__(self, seed, *, simulation=False):
        self.seed = seed
        self.business = None
        self.raises = 0
        self.salary_rate = 0
        self.work_health = 0
        self.career_break_until = 0
        self.home = None
        self.dacha = None
        self.expense_discount = 0
        self.high_growth_market = random.Random(f"1inRussia:business-market:{seed}").randrange(100) < (7 if simulation else 12)

    def scale_limit(self, city=None, *, expanded=False):
        limit = (MAX_BUSINESS_SCALE if self.high_growth_market and (expanded or self.business.expansions)
                 else REGULAR_SCALE[self.business.mode])
        if city is not None:
            limit = limit * {"large": 145, "medium": 90, "small": 62}[market_size(city)] // 100
        return limit

    def on_career_break(self, age):
        return age < self.career_break_until

    def for_year(self, age, choices, savings, base_income, spending_rate, bonus, *, retired, ended,
                 city=None, personal=0, family_support=0, picks=()):
        if ended:
            return 0, 0, self.summary(0, 0, 0, 0, 0, 0, 0, 0, city=city), []
        investment = sale = profit = home_sale = dacha_sale = 0
        news = []
        for picked in picks:
            if "salary_rate" in picked:
                self.salary_rate = picked["salary_rate"]
                self.work_health = picked["work_health"]
            if picked.get("career_break"):
                self.career_break_until = age + picked["career_break"]
            if picked.get("home_purchase"):
                self.home = {"city": city["name"], "city_id": city["id"], "price": picked["cost"]}
            if picked.get("home_sale"):
                home_sale = home_sale_price(self.home)
                self.home = None
            if "dacha" in picked:
                self.dacha = picked["dacha"]
                if self.dacha == "sold":
                    dacha_sale = DACHA_SALE
        for key in choices:
            if key in START_MODES:
                mode = START_MODES[key]
                cost = business_cost(key, city)
                scale = START_SCALE[mode] * cost // CAPITAL[key]
                self.business = Business(mode, age, scale)
                investment += cost
            elif key == "finance_expand":
                self.business.expansions += 1
                self.business.scale = min(self.scale_limit(city), self.business.scale * 165 // 100)
                investment += business_cost(key, city)
            elif key == "finance_sell":
                sale = business_sale(self.business.scale)
                self.business.status = "sold"
            elif key == "finance_employee":
                self.raises += 1
            elif key == "finance_budget":
                self.expense_discount += 4

        active = self.business is not None and self.business.status == "active"
        full_time = active and self.business.mode == "full"
        if active:
            reserve = savings - investment - personal
            profit, event = self.business.run_year(self.seed, age, reserve, self.scale_limit(city), city)
            if event:
                news.append(event)

        on_break = self.on_career_break(age)
        salary = (base_income * (100 + self.raises * 7 + self.salary_rate) // 100
                  if age >= 18 and not (full_time or retired or on_break) else 0)
        pension = base_income if retired else 0
        part_time = sum(PAID_JOBS.get(key, 0) for key in choices)
        bonus = bonus if salary else 0
        recurring_income = salary + pension + part_time + bonus + max(0, profit)
        home_discount = HOME_EXPENSE_DISCOUNT if self.home and self.home["city_id"] == city["id"] else 0
        ordinary = recurring_income * max(0, min(100, spending_rate - self.expense_discount - home_discount)) // 100
        if on_break:
            reserve = max(0, savings - investment - personal - max(0, -profit))
            ordinary += min(reserve, CAREER_BREAK_EXPENSES)
        dacha_rent = DACHA_RENT if self.dacha == "rental" else 0
        dacha_upkeep = DACHA_UPKEEP.get(self.dacha, 0)
        income = recurring_income + sale + home_sale + family_support + dacha_sale + dacha_rent
        spending = ordinary + investment + max(0, -profit) + personal + dacha_upkeep
        summary = self.summary(salary, part_time, pension, bonus, profit, investment, sale, ordinary,
                               city=city, personal=personal, family_support=family_support)
        if home_sale:
            summary["home_sale"] = home_sale
        if self.dacha:
            summary["dacha"] = self.dacha
            summary.update(dacha_sale=dacha_sale, dacha_rent=dacha_rent, dacha_upkeep=dacha_upkeep)
        return income, spending, summary, news

    def summary(self, salary, part_time, pension, bonus, profit, investment, sale, ordinary, *,
                city=None, personal=0, family_support=0):
        business = None
        if self.business is not None:
            expanded_limit = self.scale_limit(city, expanded=True)
            business = {**vars(self.business), "can_expand": self.business.scale < expanded_limit}
        result = {
            "salary": salary, "part_time": part_time, "pension": pension, "bonus": bonus,
            "business_profit": profit, "business_investment": investment, "business_sale": sale,
            "ordinary_spending": ordinary, "business": business,
        }
        if city is not None:
            result.update(personal_spending=personal, family_support=family_support)
        if self.home:
            result["home"] = self.home.copy()
        return result
