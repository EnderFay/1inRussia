"""Draw the actions offered for a year from age-appropriate story options."""

import json
import random
from pathlib import Path

from life_choices import CHILD_CHOICES, EXPANDED_AGES, PARTNER_CHOICES, YEAR_CHAPTERS, chapter, option
from life_finance import BUSINESS_AGES


def extra_options(*ages):
    return tuple(item for age in ages for turn in YEAR_CHAPTERS.get(age, ()) for item in turn["options"])


FINGER_PAINT = option("finger_paint", "Порисовать пальчиковыми красками",
                      "Отпечаток ладошки превратился в птицу, и рисунок оставили на холодильнике.", (0, 3, 2, 0))
PRESCHOOL = extra_options(2, 4) + (
    FINGER_PAINT,
    option("ball_play", "Покатать мяч друг другу", "Вы научились направлять мяч прямо к тому, кто сидел напротив.", (3, 2, 0, 2)),
    option("sock_puppet", "Устроить спектакль с игрушками", "Игрушечный заяц выступил голосом, которого никто от него не ожидал.", (0, 4, 2, 2)),
    option("paper_boat", "Запустить бумажный кораблик", "Кораблик проплыл от одной лужи до другой, пока его не остановил бордюр.", (1, 2, 3, 0)),
)
YEAR_POOLS = (
    (5, "Чем заняться сегодня?", PRESCHOOL),
    (15, "Что попробовать в этом году?", extra_options(7, 10, 13) + (
        option("school_relay", "Поучаствовать в эстафете", "На финише вы дождались последнего участника и вместе вернулись к команде.", (4, 2, 0, 2)),
        option("class_pet", "Сделать кормушку для птиц", "Первая синица прилетела утром, когда двор ещё был пустым.", (1, 2, 3, 0)),
        option("reading_swap", "Устроить обмен книгами в классе", "У каждой книги нашёлся новый читатель, а вы впервые дочитали детектив.", (0, 2, 3, 3)),
        option("school_choir", "Спеть в школьном хоре", "На репетиции вы научились держать свою партию, даже когда другие пели совсем другое.", (0, 3, 2, 2)),
        option("school_boardgames", "Собрать друзей на настольную игру", "Одну партию переиграли, потому что правила придумали уже на ходу.", (0, 3, 1, 4)),
    )),
    (25, "За какое дело взяться?", extra_options(16, 19, 23) + (
        option("first_aid_course", "Пройти курс первой помощи", "Вы несколько раз повторили порядок действий, пока не смогли его объяснить своими словами.", (2, 0, 4, 1)),
        option("student_radio", "Записать выпуск подкаста с друзьями", "Запись пришлось перезапустить трижды. В готовый выпуск вошло лучшее из всех дублей.", (0, 2, 3, 3)),
        option("local_volunteer", "Помочь на городском празднике", "К концу смены вы уже знали, кто за что отвечает, и провели знакомых за кулисы.", (0, 2, 1, 5)),
        option("youth_cycling", "Найти компанию для велопрогулок", "Вы договорились ездить по выходным и каждую неделю выбирали новую дорогу.", (4, 1, 0, 3)),
        option("portfolio_project", "Сделать свой проект для портфолио", "Последнюю правку вы внесли за день до того, как отправили проект на первый отклик.", (0, 1, 5, 0)),
    )),
    (38, "На что найти время в этом году?", extra_options(27, 36) + (
        option("swap_tools", "Устроить обмен инструментами с соседями", "Понадобилась всего одна общая дрель, а по пути вы познакомились с людьми из соседнего дома.", (0, 1, 2, 4)),
        option("long_walks", "Начать ходить часть дороги пешком", "По дороге вы нашли не только короткий путь, но и место, где приятно остановиться.", (4, 2, 0, 0)),
        option("night_class", "Выделить вечер на заочное обучение", "Первую работу вы доделали поздно, зато следующие уже планировали заранее.", (0, 1, 5, 0)),
        option("family_recipe", "Приготовить блюдо из детства", "У знакомого вкуса нашлось несколько семейных версий, и вы записали свою.", (0, 4, 1, 2)),
        option("adult_games", "Организовать встречу с друзьями без особого повода", "На вечер пришли люди, с которыми иначе вы бы продолжили только переписываться.", (0, 2, 0, 5)),
        option("rent_review", "Пересмотреть регулярные расходы", "В списке расходов нашлись подписки, которыми вы перестали пользоваться ещё прошлой зимой.", (0, 1, 3, 0)),
        option("week_without_phone", "Оставить один выходной без телефона", "К вечеру незавершённых дел оказалось столько же, а сил осталось больше.", (2, 3, 0, 0)),
        option("neighborhood_tour", "Сходить на экскурсию по своему городу", "Экскурсовод показал незнакомый двор за фасадом, мимо которого вы ходили годами.", (1, 2, 4, 0)),
    )),
    (60, "Что сделать для себя или близких?", extra_options(45, 50, 55) + (
        option("library_letter", "Обсудить любимую книгу в библиотеке", "Вы заметили, что один и тот же финал собеседники поняли совершенно по-разному.", (0, 2, 4, 2)),
        option("learn_tool", "Освоить новый инструмент для работы", "Сначала на задачу уходил целый вечер, а к концу месяца хватало получаса.", (0, 1, 5, 0)),
        option("weekend_breakfast", "Собрать близких на завтрак", "За завтраком оказалось легче найти время для разговора, чем в конце рабочего дня.", (0, 4, 0, 4)),
        option("renew_walk", "Возобновить прогулки после работы", "Вечерняя дорога стала спокойной границей между работой и домашними делами.", (4, 2, 0, 0)),
        option("sew_repair", "Научиться чинить любимую одежду", "Старая куртка пережила ещё один сезон, а к вам стали обращаться с другими мелкими починками.", (0, 2, 4, 1)),
        option("community_garden", "Помочь разбить клумбу у дома", "Цветы открылись в один день, и соседи по очереди присылали фотографии.", (2, 2, 0, 3)),
    )),
    (77, "Как распорядиться своим временем?", extra_options(61, 67) + (
        option("walk_park_group", "Присоединиться к прогулкам в парке", "Компания на скамейке подождала вас и показала более короткий путь домой.", (4, 1, 0, 3)),
        option("teach_recipe", "Научить знакомых готовить любимое блюдо", "За столом сразу предложили несколько вариантов, и один вы решили попробовать дома.", (0, 2, 1, 5)),
        option("online_service", "Разобраться с записью через интернет", "Теперь часть дел можно решить из дома, а время в очереди пригодилось для другого.", (1, 1, 4, 0)),
        option("local_concert", "Сходить на дневной концерт", "Начало было ранним, и домой вы вернулись засветло, всё ещё напевая последнюю мелодию.", (0, 4, 0, 2)),
        option("tree_care", "Посадить дерево во дворе", "Первые недели вы с соседями по очереди носили воду для саженца.", (2, 2, 1, 3)),
        option("address_book", "Восстановить старые контакты", "На первый звонок ответили незнакомым голосом и всё-таки передали трубку нужному человеку.", (0, 2, 0, 5)),
        option("chair_exercises", "Начать делать упражнения дома", "После нескольких недель стало легче вставать и браться за обычные дела.", (4, 1, 0, 0)),
        option("local_calendar", "Составить календарь встреч на месяц", "Близкие подстроились под общий календарь, и отмен стало меньше.", (1, 1, 2, 4)),
    )),
    (87, "Чем заняться в свободное время?", extra_options(80, 85, 87) + (
        option("ration_books", "Устроить обмен книгами у подъезда", "В коробке забрали почти все книги. Утром в ней лежало несколько совершенно новых для вас.", (0, 2, 2, 3)),
        option("bird_window", "Подмечать птиц из окна", "Вы запомнили, в какое время прилетает одна и та же пара птиц.", (1, 3, 2, 0)),
        option("voice_mail", "Посылать знакомым голосовые письма", "Одно письмо получило ответ уже к вечеру: знакомый дослушал его по дороге домой.", (0, 2, 0, 5)),
        option("soft_walk", "Выбрать удобный маршрут для прогулок", "Путь проходил мимо двух скамеек, и теперь для выхода из дома было проще собраться.", (4, 2, 0, 0)),
        option("mend_photo", "Подписать фотографии из старой коробки", "Теперь близкие знают, где были сняты кадры и кто на них улыбается.", (0, 2, 2, 4)),
    )),
)

ROUTE_OPTIONS = {
    "college": (
        option("college_technology", "Поступить в технический колледж", "На практике вы впервые собрали устройство по собственному чертежу.", (0, 1, 8, 1)),
        option("college_design", "Поступить в колледж на дизайн", "Первая правка к учебному проекту научила вас объяснять свои решения.", (0, 3, 7, 1)),
        option("college_food", "Поступить в колледж на поварское дело", "На кухне колледжа вы впервые приготовили обед на целую группу.", (1, 2, 6, 3)),
        option("college_business", "Поступить в колледж на экономику", "Во время практики вы увидели, как разбирают расходы небольшого предприятия.", (0, 1, 8, 2)),
    ),
    "school": (
        option("school_science", "Выбрать естественно-научный класс", "В старшей школе у вас появился собственный журнал лабораторных работ.", (0, 1, 9, 1)),
        option("school_humanities", "Остаться в школе и выбрать гуманитарный профиль", "Первая длинная работа выросла из спора на уроке истории.", (0, 2, 8, 3)),
        option("school_math", "Перейти в математический класс", "Разбирать трудные задачи оказалось интереснее вместе с новой компанией.", (0, 1, 9, 2)),
        option("school_social", "Остаться в школе и выбрать социальный профиль", "В классе вы начали обсуждать, как принимаются решения для всего города.", (0, 2, 7, 4)),
    ),
    "retirement": (
        option("retire_gardening", "Выйти на пенсию и заняться садом", "Первый будний день без работы вы целиком провели за посадками.", (4, 4, 0, 1)),
        option("retire_family", "Выйти на пенсию и чаще видеться с близкими", "Время встреч теперь выбирали вместе, и никто не торопился обратно на работу.", (2, 3, 0, 5)),
        option("retire_club", "Выйти на пенсию и записаться в клуб", "Клуб открылся утром, и теперь у вас было время зайти на первую встречу.", (1, 3, 1, 4)),
        option("retire_trips", "Выйти на пенсию и ездить в короткие поездки", "Вы начали с городов, которые можно посетить за один день.", (2, 4, 2, 0)),
    ),
    "part_time": (
        option("part_time_mornings", "Оставить на работе только утренние смены", "После обеда наконец появилось время на свои дела и встречи.", (3, 2, 0, 2)),
        option("part_time_training", "Сократить часы и учить новых коллег", "Новички начали приносить задачи, которые раньше решали только руководители.", (1, 2, 3, 4)),
        option("part_time_project", "Работать неполную неделю над одним проектом", "Без ежедневных переключений оказалось легче следить за ходом работы.", (1, 2, 4, 0)),
        option("part_time_weekend", "Оставить пару смен рядом с выходными", "Расписание уместилось в два дня. Остальные вы стали планировать сами.", (2, 3, 1, 2)),
    ),
}
CAREER_ROUTES = {item["key"]: route for route, items in ROUTE_OPTIONS.items() for item in items}

ANCHOR_KEYS = CHILD_CHOICES | PARTNER_CHOICES | {"move_out"}
ACTION_LABELS = {
    "share_toys": "Поделиться формочками в песочнице", "set_table": "Помочь накрыть на стол в детском саду",
    "window_seat": "Сесть у окна в классе", "team_new_date": "Перенести срок общего проекта",
    "school_route_map": "Нарисовать свой маршрут до школы", "school_route_story": "Рассказать классу о дороге в школу",
    "school_route_walk": "Пройти дорогу до школы с одноклассником", "chat_private": "Поддержать друга после ссоры в чате",
    "chat_moderate": "Обсудить с классом ссору в чате", "chat_break": "Сделать перерыв в переписке после ссоры",
    "team_split_work": "Распределить задачи в учебном проекте",
    "team_small_demo": "Показать готовую часть проекта", "contract_written": "Записать условия первой подработки",
    "contract_trial": "Начать подработку с пробного задания", "contract_decline": "Закончить учебные дела вместо подработки",
    "work_scope": "Пересмотреть объём работы с руководителем", "work_delegate": "Разделить сложную задачу с коллегами",
    "bonus_reserve": "Отложить премию в резерв", "bonus_training": "Потратить премию на обучение",
    "bonus_visit": "Потратить премию на поездку к близким", "photos_contacts": "Попросить друзей прислать старые фотографии",
    "photos_print": "Напечатать уцелевшие семейные фотографии", "photos_restore": "Попробовать восстановить пропавшие фотографии",
    "club_welcome": "Встретить гостей на открытии местного клуба", "club_program": "Составить программу открытого дня в клубе",
    "club_fix": "Починить инвентарь местного клуба", "keepsake_gift": "Подарить семейную вещь на память",
    "keepsake_museum": "Передать памятную вещь местному музею", "keepsake_keep": "Оставить памятную вещь у себя",
    "steady_shift": "Сохранить привычный график подработки", "yard_meeting": "Прийти на встречу соседей",
    "home_routine": "Пересмотреть распорядок домашних дел", "ask_for_help": "Попросить помощи с домашними делами",
    "revive_project": "Вернуться к давнему проекту", "finish_own_work": "Самостоятельно закончить рабочие задачи",
    "sort_books": "Помочь библиотеке разобрать книги", "local_photos": "Поделиться старыми фотографиями района",
    "meet_every_month": "Ввести ежемесячный день встречи друзей", "visit_individually": "Навещать друзей по очереди",
    "pass_on_skills": "Научить близких своему ремеслу", "weekly_help": "Договориться, в какой день близкие помогут по дому",
}
MINIMUM_AGE = {"chat_private": 10, "chat_moderate": 10, "chat_break": 10,
               "work_scope": 20, "work_delegate": 20, "work_sprint": 20}


def draw_year_chapter(seed, base, history, previous_options):
    age = base["age"]
    rng = random.Random(f"1inRussia:annual-options:{seed}:{age}")
    count = rng.choice((2, 3))
    primary = base["options"]
    if age in (16, 61):
        routes = [(item, *ROUTE_OPTIONS[item["key"]]) for item in primary]
        shown = [rng.choice(route) for route in routes]
        if count == 3:
            shown.append(rng.choice([item for route in routes for item in route if item not in shown]))
        rng.shuffle(shown)
        return {**base, "options": shown}

    if primary[0]["key"].startswith("grief_"):
        return {**base, "options": rng.sample(primary, count)}

    title, age_pool = next((title, pool) for last_age, title, pool in YEAR_POOLS if age <= last_age)
    if age == 2:
        age_pool = (FINGER_PAINT,)
    authored = (*primary, *extra_options(age))
    used = set(history)
    candidates = {item["key"]: item for item in (*authored, *age_pool)
                  if item["key"] not in used and age >= MINIMUM_AGE.get(item["key"], 0)}
    anchor = next((item for item in primary if item["key"] in ANCHOR_KEYS), None)
    available = [item for item in candidates.values() if item != anchor]
    fresh = [item for item in available if item["key"] not in previous_options]
    limit = 10 - bool(anchor)
    pool = rng.sample(fresh, min(len(fresh), limit))
    if len(pool) < count - bool(anchor):
        pool = available
    if anchor:
        # Retain pivotal actions such as moving out or starting a family.
        shown = [anchor, *rng.sample(pool, count - 1)]
    else:
        shown = rng.sample(pool, count)
    rng.shuffle(shown)
    shown = [{**item, "label": ACTION_LABELS.get(item["key"], item["label"])} for item in shown]
    return chapter(age, title, base["text"] if anchor else "", *shown)


def load_linked_chapters(filename, reserved_ages):
    source = Path(__file__).resolve().parent / "data" / filename
    chapters = {}
    outcomes = {}
    tracks = {}
    for entry in sorted(json.loads(source.read_text("utf-8")), key=lambda item: item["age"]):
        age = entry["age"]
        if type(age) is not int or not 2 <= age <= 87 or age in reserved_ages or age in chapters:
            raise ValueError(f"Invalid or duplicate linked chapter age: {age}")
        earlier_keys = set(outcomes)
        options = entry["options"]
        if sum(not item.get("requires") and not item.get("requires_salary") and not item.get("cost")
               for item in options) < 2:
            raise ValueError(f"Age {age} needs at least two options without prerequisites")
        for item in options:
            key = item["key"]
            if not key.startswith("path_") or key in outcomes:
                raise ValueError(f"Invalid or duplicate linked option: {key}")
            if not earlier_keys.issuperset(item.get("requires", ())):
                raise ValueError(f"Option {key} requires a choice from an earlier chapter")
            if len(item["effects"]) != 4 or any(type(value) is not int for value in item["effects"]):
                raise ValueError(f"Option {key} needs four integer effects")
            if "work" in item:
                job, salary = item["work"]
                if not isinstance(job, str) or not job or type(salary) is not int or salary < 0:
                    raise ValueError(f"Option {key} needs a job title and a nonnegative integer salary")
            if type(item.get("spending_rate", 0)) is not int:
                raise ValueError(f"Option {key} needs an integer spending rate adjustment")
            if type(item.get("cost", 0)) is not int or item.get("cost", 0) < 0:
                raise ValueError(f"Option {key} needs a nonnegative cost")
            if "caps" in item and (len(item["caps"]) != 4 or any(type(value) is not int or value < 0 for value in item["caps"])):
                raise ValueError(f"Option {key} needs four nonnegative integer cap gains")
            if item.get("location") not in (None, "birth", "destination"):
                raise ValueError(f"Option {key} has an unknown location effect")
            outcomes[key] = item
        chapters[age] = chapter(age, entry["title"], entry["text"], *options)
        tracks.setdefault(entry.get("track"), []).append(age)
    return chapters, outcomes, tracks


LINKED_CHAPTERS, LINKED_OUTCOMES, _ = load_linked_chapters("life-paths.json", EXPANDED_AGES)
SCENARIO_CHAPTERS, SCENARIO_OUTCOMES, SCENARIO_TRACKS = load_linked_chapters(
    "life-scenarios.json", {*EXPANDED_AGES, *LINKED_CHAPTERS, *BUSINESS_AGES})
JOURNEY_CHAPTERS, JOURNEY_OUTCOMES, JOURNEY_TRACKS = load_linked_chapters("life-journeys.json", ())
if (LINKED_OUTCOMES.keys() & SCENARIO_OUTCOMES.keys()
        or JOURNEY_OUTCOMES.keys() & (LINKED_OUTCOMES.keys() | SCENARIO_OUTCOMES.keys())):
    raise ValueError("Linked and scenario chapters must have distinct option keys")


def draw_linked_chapter(seed, base, history, *, earns_salary=False, savings=0):
    age = base["age"]
    chosen = set(history)
    available = [item for item in base["options"] if chosen.issuperset(item.get("requires", ()))
                 and (earns_salary or not item.get("requires_salary")) and item.get("cost", 0) <= savings]
    rng = random.Random(f"1inRussia:linked-options:{seed}:{age}")
    count = min(len(available), rng.choice((2, 3)))
    unlocked = [item for item in available if item.get("requires") or item.get("requires_salary")]
    if unlocked:
        anchor = rng.choice(unlocked)
        options = [anchor, *rng.sample([item for item in available if item != anchor], count - 1)]
    else:
        options = rng.sample(available, count)
    rng.shuffle(options)
    return {**base, "options": options}


def scenario_ages(seed):
    rng = random.Random(f"1inRussia:scenario-tracks:{seed}")
    tracks = [track for track in SCENARIO_TRACKS if track is not None]
    selected = rng.sample(tracks, min(2, len(tracks)))
    return (*SCENARIO_TRACKS.get(None, ()), *(age for track in selected for age in SCENARIO_TRACKS[track]))


def draw_scenario_chapter(seed, age, history, destination, *, earns_salary):
    turn = draw_linked_chapter(seed, SCENARIO_CHAPTERS[age], history, earns_salary=earns_salary)
    if age == 37:
        return name_destination(turn, destination["name"])
    return turn


def name_destination(turn, name):
    options = [{**item, "label": item["label"].replace("{destination}", name),
                "memory": item["memory"].replace("{destination}", name)} for item in turn["options"]]
    return {**turn, "text": turn["text"].replace("{destination}", name), "options": options}
