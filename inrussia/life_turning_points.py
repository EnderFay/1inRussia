"""Consequential childhood, education, and career chapters for new stories."""

import random

from .life_choices import chapter, option
from .life_finance import CAREER_BREAK_EXPENSES, money_text

TURNING_AGES = (8, 9, 12, 53, 55)
SITUATION_AGES = (8, 11, 12, 15, 41, 53, 55, 57, 74)
TEEN_CONVERSATION_AGE = 16
CORE_STORY_AGES = (16, 17, 19, 23, 27, 31, 33, 36, 38, 42, 61)
CORE_LINKED_AGES = (14, 18, 24, 26, 32, 44)
CORE_SCENARIO_AGES = (37, 46, 51)
STUDY_OFFERS = {
    "turn_art_course": ("turn_transfer_art", "дизайну", "Дизайнер", 790_000),
    "turn_technical_course": ("turn_transfer_technical", "техническому проектированию", "Техник-проектировщик", 875_000),
}
TRANSFER_KEYS = frozenset(offer[0] for offer in STUDY_OFFERS.values())


def draw_yard():
    return {**option("turn_drawing", "Нарисовать свой двор",
                     "Вы нарисовали двор. Позже учитель увидел рисунок и предложил сохранить его для школьной выставки.",
                     (0, 8, 2, 0)), "impact": "Рисунок может открыть возможность заниматься искусством."}


def electrical_injury():
    return {**option("turn_electrical_injury", "Поиграть с неисправным электроприбором",
                     "Произошла бытовая травма. В больнице вам помогли, но после выписки ещё нужно восстанавливаться.",
                     (-37, -9, 0, -2)), "caps": (-14, 0, 0, 0),
            "health_news": "После бытовой травмы вам понадобилась помощь врачей.",
            "impact": "Тяжёлая травма может повлиять на здоровье и занятия в следующих годах."}


def home_alone(health, *, separate_risks=False, age=8):
    parents = health["living_parents"]
    who = "Родители ненадолго ушли" if len(parents) == 2 else "Взрослый ненадолго вышел"
    story = who + ". До возвращения взрослых ещё есть время. Чем заняться?"
    if separate_risks:
        repair = {**option("turn_repair_toy", "Попробовать починить игрушечную машинку",
                           "Машинка снова покатилась. Когда взрослые вернулись, вы показали им, что удалось сделать.", (0, 4, 6, 0)),
                  "impact": "Интерес к ремонту может открыть место в технической группе."}
        return chapter(age, "Вы остались дома одни", story, draw_yard(), repair)
    return chapter(8, "Вы остались дома одни", story, draw_yard(), electrical_injury(),
                   {**option("turn_try_alcohol", "Из любопытства попробовать алкоголь",
                             "Вам стало плохо. Когда взрослые вернулись, они заметили это и позаботились о вас.", (-14, -7, 0, -7)),
                    "health_news": "Из-за плохого самочувствия взрослым пришлось обратиться за помощью.",
                    "impact": "Плохое самочувствие и трудный разговор дома."})


def injury_recovery(age):
    return chapter(age, "Возвращение к обычной жизни",
                   "После травмы вы выбираете, как совместить восстановление и школу. Взрослые готовы помочь с обоими вариантами.",
                   {**option("turn_recover_first", "Временно облегчить учёбу и продолжить восстановление",
                             "В школе разрешили снизить нагрузку. Вы вернули часть сил, а пропущенное пришлось догонять позже.",
                             (16, 3, -5, 3)), "caps": (10, 0, 0, 0)},
                   option("turn_school_first", "Вернуться в класс с посильной нагрузкой",
                          "Вы вернулись к одноклассникам. К концу года удалось наверстать уроки, но сил всё ещё не хватало.",
                          (5, 1, 6, 2)))


def alcohol_conversation(age):
    return chapter(age, "Разговор дома",
                   "Когда самочувствие улучшилось, дома вернулись к разговору о том, что случилось.",
                   option("turn_tell_adult", "Честно рассказать, что произошло",
                          "Вы объяснили, почему так поступили. Дома стало проще просить помощи, когда вам тревожно.", (5, 3, 0, 11)),
                   option("turn_keep_quiet", "Сказать, что не хотите об этом говорить",
                          "Разговор отложили, и какое-то время вы избегали этой темы.", (2, -4, 0, -5)))


def recovery_chapter(history):
    if "turn_electrical_injury" in history:
        return injury_recovery(9)
    if "turn_try_alcohol" in history:
        return alcohol_conversation(9)
    return None


def damaged_appliance(age=11):
    return chapter(age, "Светильник перестал работать",
                   "После уроков вы заметили, что настольный светильник мигает. Можно дождаться помощи или из любопытства заняться им самостоятельно.",
                   option("turn_call_adult", "Отойти и позвать взрослого",
                          "Светильник убрали, а вашу осторожность дома заметили. Уроки вы доделали в другой комнате.", (0, 1, 1, 4)),
                   electrical_injury())


def teen_party(age=15):
    return chapter(age, "Вечер в компании",
                   "На встрече знакомых вам предлагают алкоголь. Несколько человек смотрят, как вы отреагируете.",
                   option("turn_decline_alcohol", "Отказаться и остаться с друзьями",
                          "Вы сказали, что не хотите. Один из друзей поддержал вас, и разговор перешёл на другое.", (0, 2, 0, 5)),
                   {**option("turn_try_alcohol", "Попробовать алкоголь",
                             "Вам стало плохо, и вечер закончился раньше. Кто-то из друзей позвал взрослого.", (-14, -7, 0, -7)),
                    "health_news": "После встречи вам стало плохо, и друзья обратились за помощью.",
                    "impact": "Плохое самочувствие и разговор с близкими позже."},
                   option("turn_leave_party", "Уйти и связаться с близкими",
                          "Вы ушли со встречи. По дороге удалось поговорить с близким человеком о том, что вас задело.", (2, -1, 0, 6)))


def school_opportunity(history, *, separate_risks=False, age=12):
    actions = [
        option("turn_technical_course", "Записаться в техническую группу",
               "Вы стали проводить два вечера в неделю в школьной мастерской. Получился проект, который можно показать при поступлении.", (-1, 1, 9, 1)),
        option("turn_school_general", "Остаться на обычной школьной программе",
               "Вы сохранили прежний график и оставили вечера для себя и близких.", (4, 2, 1, 4)),
    ]
    if "turn_drawing" in history:
        actions.insert(0, option("turn_art_course", "Подать рисунки на бесплатное место в художественной школе",
                                 "Работу с выставки приняли в портфолио. Вы получили место и стали учиться рисунку несколько раз в неделю.",
                                 (0, 6, 8, -2)))
        if separate_risks:
            actions = [item for item in actions if item["key"] != "turn_technical_course"]
    return chapter(age, "Учёба за пределами обычных уроков",
                   "Школа предлагает углублённые занятия по нескольким направлениям. Придётся выделять вечера, зато это даст больше возможностей после школы.",
                   *actions)


def savings_at_risk(savings, age=41):
    if savings < 15_000:
        return None
    amount = min(90_000, savings)
    return chapter(age, "Срочный звонок о сбережениях",
                   "Незнакомец представляется сотрудником банка и требует перевести часть накоплений. Он торопит вас с ответом.",
                   option("turn_verify_call", "Закончить разговор и самостоятельно связаться с банком",
                          "Когда вы связались с банком, стало ясно, что деньги находятся на месте. Звонок оказался обманом.", (0, 3, 3, 0)),
                   {**option("turn_trust_call", "Поверить звонящему и перевести деньги",
                             "После разговора выяснилось, что звонок был обманом. Переведённые деньги вернуть не удалось.", (0, -11, 0, -3)),
                    "cost": amount})


def help_parent(health, previous, age=57):
    recovering = {key for key, _, _, _ in health["treatable"]}
    parent = next((role for role in health["living_parents"] if role not in recovering), None)
    if parent is None:
        return None
    who = "маме" if parent == "mother" else "папе"
    employed = previous["finance"]["salary"] > 0
    personally = {**option("turn_parent_visit", "Сократить рабочую неделю и помогать лично" if employed else "Регулярно помогать лично",
                           f"В расписании появилось время, чтобы помогать {who} с делами и покупками.", (-3, 1, 0, 8)),
                  "parent_support": (parent, 16), "impact": "Регулярная помощь улучшит состояние родителя."}
    if employed:
        personally.update(salary_rate=-18, work_health=0,
                          impact=personally["impact"] + " Поправка к базовой ставке −18%.")
    actions = [personally, option("turn_parent_check_in", "Чаще созваниваться и сохранить свой график",
                                  "Вы договорились созваниваться по вечерам. С повседневными делами пока многое приходилось делать самостоятельно.",
                                  (1, -3, 0, 2))]
    if previous["savings"] >= 105_000:
        actions.insert(1, {**option("turn_parent_pay_help", "Оплатить помощь на дому",
                                    f"Вы выделили деньги на помощь {who}. Покупки и домашние дела стали занимать меньше сил.", (0, 4, 0, 7)),
                           "cost": 105_000, "parent_support": (parent, 22),
                           "impact": "Оплаченная помощь улучшит состояние родителя."})
    return chapter(age, "Близкому нужна помощь с бытом", f"Вы замечаете, что {who} стало тяжелее справляться с повседневными делами.", *actions)


def safer_home(savings, age=74):
    actions = [
        {**option("turn_arrange_visits", "Договориться о регулярных визитах и помощи",
                  "Часть дел теперь можно поручать помощнику. За эту помощь нужно регулярно платить.", (8, 1, 0, 4)),
         "caps": (3, 0, 0, 0), "spending_rate": 4},
        option("turn_keep_home_as_is", "Пока оставить дом и распорядок как есть",
               "Вы сохранили привычный быт и деньги. Домашние дела по-прежнему требуют больше сил.", (-8, 2, 0, -2)),
    ]
    if savings >= 120_000:
        actions.insert(0, {**option("turn_adapt_home_late", "Оплатить переделки в доме",
                                    "Вы сделали жильё удобнее и снова смогли справляться с привычными делами с меньшими усилиями.", (12, 5, 0, 0)),
                           "cost": 120_000, "caps": (8, 0, 0, 0)})
    return chapter(age, "Безопасность дома", "После неудачного падения стало сложнее справляться с обычными делами. Можно переделать жильё или найти помощь.",
                   *actions)


def study_transfer(history, destination):
    for preparation, (key, subject, job, salary) in STUDY_OFFERS.items():
        if preparation in history:
            city = destination["name"]
            return {**option(key, f"Перевестись на программу по {subject} с общежитием",
                             f"Ваши работы помогли пройти отбор. Вы переехали в город {city}, получили место в общежитии и продолжили учиться по профилю.",
                             (-2, 3, 11, -4)), "location": "destination", "work": (job, salary),
                    "impact": f"Вы переедете в город {city}. После выпуска можно работать по новой специальности."}
    return None


def profile_job(history):
    for key, _, job, salary in STUDY_OFFERS.values():
        if key in history:
            return {**option("turn_keep_profile", f"Продолжить работу по специальности «{job.lower()}»",
                             "Вы остались в профессии, которую освоили после переезда, и договорились о новой ставке.", (0, 4, 5, 0)),
                    "work": (job, salary * 11 // 10)}
    return None


def job_loss_chapter(previous, destination, age=53):
    finance = previous["finance"]
    business = finance["business"]
    if not finance["salary"] or (business and business["status"] == "active"):
        return None
    actions = [{**option("turn_take_local_job", "Устроиться в местную службу на обычный график",
                         "После закрытия прежнего места вы нашли работу поближе к дому и договорились о предсказуемом графике.",
                         (4, -2, 2, 3)), "work": ("Сотрудник местной службы", 545_000), "salary_rate": 0, "work_health": 0}]
    if previous["savings"] >= 90_000:
        city = destination["name"]
        actions.append({**option("turn_relocate_for_work", f"Принять предложение в городе {city}",
                                 f"Вы переехали в город {city} и стали руководить сменой. Переезд пришлось оплатить из накоплений.",
                                 (-6, 3, 3, -7)), "work": ("Руководитель смены", 990_000), "cost": 90_000,
                        "location": "destination", "residence": destination, "spending_rate": 5,
                        "salary_rate": 0, "work_health": -1})
    if previous["savings"] >= 2 * CAREER_BREAK_EXPENSES:
        actions.append({**option("turn_retrain", "Два года учиться на новую профессию",
                                 "Вы ушли на переобучение. Теперь обычные расходы придётся покрывать из накоплений.", (2, -5, 12, -2)),
                        "career_break": 2, "caps": (0, 0, 7, 0), "salary_rate": 0, "work_health": 0,
                        "impact": "Два года без зарплаты. На обычные расходы из накоплений уйдёт до "
                                  + money_text(CAREER_BREAK_EXPENSES) + " в год."})
    if len(actions) == 1:
        actions.append({**option("turn_take_demanding_job", "Пойти в ближайшую службу на длинные смены",
                                 "Вы нашли место с длинными сменами. Ставка выше, но к концу недели остаётся мало сил.", (-5, 0, 2, -4)),
                        "work": ("Координатор смены", 665_000), "salary_rate": 0, "work_health": -1})
    return chapter(age, "Привычная работа заканчивается", "Организация закрывает ваше подразделение. Нужно решить, чем зарабатывать дальше.", *actions)


def graduation_chapter(history, age=55):
    if "turn_retrain" not in history:
        return None
    return chapter(age, "Первая работа после переобучения",
                   "Учёба закончилась. Есть две вакансии, на которые вы раньше не могли претендовать.",
                   {**option("turn_new_analyst", "Стать аналитиком по организации работы",
                             "Учебный проект помог пройти собеседование. Теперь вы работаете с производственными графиками.", (-3, 5, 6, 0)),
                    "work": ("Аналитик производственных процессов", 990_000), "salary_rate": 0, "work_health": -1},
                   {**option("turn_new_mentor", "Обучать новых сотрудников в учебном центре",
                             "В учебном центре вы стали вести занятия и сохранили более спокойный график.", (4, 3, 4, 4)),
                    "work": ("Преподаватель в учебном центре", 770_000), "salary_rate": 0, "work_health": 1})


def situational_plan(seed, occupied):
    rng = random.Random(f"1inRussia:situations:{seed}")
    plan = {}
    unavailable = set(occupied)

    def place(event, ages, *, avoid_overlap=True):
        free = [age for age in ages if age not in plan]
        clear = [age for age in free if age not in unavailable] if avoid_overlap else free
        age = rng.choice(clear or free)
        plan[age] = event
        return age

    place("home", range(7, 10))
    appliance = place("appliance", range(10, 13))
    place("school", range(max(12, appliance + 1), appliance + 3))
    place("party", range(14, 18), avoid_overlap=False)

    # Reserve the two years before the new job so the old work contracts do not interrupt retraining.
    incompatible = {40, 43, 45, 46, 48, 51, 52, 61}
    closure = place("job_loss", [age for age in range(39, 60) if not {age, age + 1, age + 2} & incompatible])
    unavailable.update((closure + 1, closure + 2))
    place("scam", range(28, 57))
    place("parent", range(46, 68))
    place("senior_home", range(67, 87))

    optional = {"flatshare": range(20, 33), "commute": range(29, 54), "neighbours": range(58, 81)}
    for event in rng.sample(tuple(optional), 2):
        place(event, optional[event])
    return plan


def flatshare(age, previous):
    if previous["savings"] < 36_000 or previous["finance"].get("home"):
        return None
    room = {**option("turn_share_rent", "Внести залог и снять комнату вскладчину",
                     "Вы разделили аренду и коммунальные счета. В доме стало меньше личного пространства, зато расходы снизились.",
                     (0, -2, 0, 4)), "independent": True, "cost": 36_000, "spending_rate": -6}
    stay = option("turn_decline_rent", "Сохранить нынешнее жильё",
                  "Вы сохранили привычный быт и отложили переезд до более удобного случая.", (1, 3, 0, 0))
    return chapter(age, "Предложение о совместной аренде", "Знакомые ищут соседа. Общие счета будут ниже, но в квартиру придётся вложить залог.", room, stay)


def difficult_commute(age, previous):
    if not previous["finance"]["salary"] or previous["work"] == "Переобучение":
        return None
    remote = {**option("turn_partial_remote", "Согласиться на часть недели из дома",
                       "Вы приняли меньшую ставку и перестали ездить в офис каждый день.", (5, 2, 1, 0)),
              "salary_rate": -10, "work_health": 1, "spending_rate": -3,
              "impact": "Базовая ставка −10%. Здоровье +1 за год с зарплатой. Доля расходов −3 п. п."}
    regular = option("turn_keep_commute", "Сохранить работу в офисе",
                     "Вы сохранили привычную ставку. Для долгой дороги пришлось раньше вставать.", (-5, 1, 0, 1))
    return chapter(age, "Слишком долгая дорога на работу", "После изменения маршрута дорога стала заметно дольше. Руководитель предлагает часть недели работать из дома.", remote, regular)


def neighbours_help(age, previous):
    actions = [option("turn_share_time", "Помогать соседям по очереди",
                      "Вы внесли своё имя в расписание. Теперь соседям проще обратиться за покупками или небольшой помощью.",
                      (-2, 3, 0, 7)),
               option("turn_preserve_time", "Оставить время на свои дела",
                      "Вы сохранили привычный распорядок и договорились оставаться на связи.", (4, 1, 0, 1))]
    if previous["savings"] >= 48_000:
        actions.insert(0, {**option("turn_fund_neighbours", "Внести деньги в общий фонд помощи",
                                    "Вы помогли оплатить доставку и поездки. У соседей появились средства подхватить и ваши просьбы.",
                                    (1, 3, 0, 7)), "cost": 48_000, "caps": (0, 0, 0, 5)})
    return chapter(age, "Соседи собирают группу взаимопомощи", "Соседи хотят вместе организовать доставку продуктов и помогать тем, кому трудно выходить из дома.", *actions)
