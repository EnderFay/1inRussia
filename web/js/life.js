"use strict";

const yearLengthMs = 6500;
const sceneFrameMs = 67;
const metricLabels = ["Здоровье", "Настроение", "Знания", "Отношения"];
const rubles = new Intl.NumberFormat("ru-RU", {style: "currency", currency: "RUB", minimumFractionDigits: 0, maximumFractionDigits: 0});
const focusActivities = [
  ["health", "Здоровье", 0], ["rest", "Отдых", 1], ["learn", "Учёба", 2], ["family", "Близкие", 3],
];
const tourSteps = [
  ["Возраст и время", "Год идёт автоматически. Скорость меняется рядом с кнопкой паузы."],
  ["События и выборы", "Кнопка рядом со скоростью переносит к ближайшему событию или решению. Во время выбора часы останавливаются."],
  ["Занятие на год", "С шести лет можно выбрать, чему уделить время. В начале следующего года это даст прибавку к выбранному показателю."],
  ["Дневник и карта жизни", "Отмечайте события звёздочкой и возвращайтесь к прожитым годам. В финале можно прочитать всю историю подряд."],
];

function noticeTone(kind) {
  if (kind === "birth" || kind === "business_growth" || kind === "employment_resumed" || kind === "good") return "good";
  if (kind === "ordinary") return "ordinary";
  return kind === "departure" ? "warm" : "hard";
}

function yearEvents(life, year) {
  const entries = [];
  if (year.age === 0) {
    let text = life.birth ? birthSummary(life.birth) : life.journal[0].text;
    for (const parent of life.birth?.parents ?? []) {
      const who = parent.role === "mother" ? "маме" : "папе";
      text += ` При вашем рождении ${who} было ${ageLabel(parent.age)}.`;
    }
    entries.push({text, tone: "warm", key: "birth"});
  }
  if (year.event) entries.push({text: year.event, tone: "ordinary", key: "year-" + year.age});
  (year.health_events || []).forEach((event, index) => {
    entries.push({text: event.text, tone: "hard", key: `health-${year.age}-${index + 1}`});
  });
  (year.family_events || []).forEach((event, index) => {
    entries.push({text: event.text, tone: noticeTone(event.kind),
      key: `family-${year.age}-${index + 1}`});
  });
  (year.memories || (year.memory ? [year.memory] : [])).forEach((text, index) => {
    entries.push({text, tone: "choice", key: "choice-" + year.age + (index ? "-" + (index + 1) : "")});
  });
  (year.finance_events || []).forEach((event, index) => {
    entries.push({text: event.text, tone: noticeTone(event.kind),
      key: `finance-${year.age}-${index + 1}`});
  });
  (year.life_events || []).forEach(({text, kind}, index) => {
    entries.push({text, tone: noticeTone(kind), key: `life-${year.age}-${index + 1}`});
  });
  return entries;
}

function yearNotices(year) {
  return [...(year.health_events || []), ...(year.family_events || []), ...(year.finance_events || []), ...(year.life_events || [])];
}

function householdNames(family) {
  const names = [];
  const parents = family.companions.filter((person) => person.role === "parent").length;
  if (parents) names.push(parents === 1 ? "родитель" : "родители");
  if (family.with_guardian) names.push("опекун");
  const siblings = family.companions.filter((person) => person.role === "sibling");
  if (siblings.length) {
    if (family.siblings) names.push(...siblings.map((sibling) =>
      (sibling.sex === "f" ? "сестра " : "брат ") + sibling.name));
    else names.push("старшие дети в семье");
  }
  if (family.partner) names.push("партнёр");
  const children = family.companions.filter((person) => person.role === "child").length;
  if (children) names.push(["ребёнок", "двое детей", "трое детей", "четверо детей"][children - 1] ?? children + " детей");
  return names;
}

class LifeGame {
  constructor({commit, restart, persist, share}) {
    this.commit = commit;
    this.restart = restart;
    this.persist = persist;
    this.share = share;
    this.canvas = get("life-scene");
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    const outfitSelect = get("life-outfit");
    outfitSelect.replaceChildren(outfitSelect.options[0], ...Object.entries(wardrobes).map(([key, {label}]) => {
      const option = element("option", label);
      option.value = key;
      return option;
    }));
    this.tabs = [...get("playing").querySelectorAll("[data-view]")];
    for (const tab of this.tabs) tab.addEventListener("click", () => this.showView(tab.dataset.view));
    get("life-pause").addEventListener("click", () => {
      this.paused = !this.paused;
      this.lastTick = performance.now();
      this.renderClock();
      this.persist();
    });
    get("life-speed").addEventListener("change", (event) => {
      this.speed = Number(event.target.value);
      this.lastTick = performance.now();
      this.persist();
    });
    get("life-outfit").addEventListener("change", (event) => {
      this.outfit = event.target.value;
      this.paint();
      this.persist();
    });
    get("life-next").addEventListener("click", () => {
      if (!this.atDecision) this.advance(this.nextEventAge);
      if (this.atDecision) {
        this.deferred = false;
        this.renderDecision();
        this.persist();
        get("decision-title").focus();
      }
    });
    get("defer-decision").addEventListener("click", () => {
      this.deferred = true;
      this.renderDecision();
      this.persist();
      get("life-next").focus();
    });
    get("focus-options").addEventListener("click", (event) => {
      const button = event.target.closest("[data-activity]");
      if (!button) return;
      if (this.focusYears[this.age] === button.dataset.activity) delete this.focusYears[this.age];
      else this.focusYears[this.age] = button.dataset.activity;
      this.renderFocus();
      this.persist();
    });
    get("tour-back").addEventListener("click", () => this.renderTour(this.tourStep - 1));
    get("tour-next").addEventListener("click", () => {
      if (this.tourStep === tourSteps.length - 1) get("life-tour").close();
      else this.renderTour(this.tourStep + 1);
    });
    get("recap-replay").addEventListener("click", () => {
      get("life-recap").close();
      const range = get("replay-year");
      range.max = this.age;
      get("replay-ticks").replaceChildren(...this.life.years.map(() => element("span")));
      get("replay-start").textContent = this.calendarYear(0) ?? ageLabel(0);
      get("replay-end").textContent = this.calendarYear(this.age) ?? ageLabel(this.age);
      this.renderReplay(0);
      get("life-replay").showModal();
      this.replayTimer = setInterval(() => {
        if (!document.hidden && !this.motion.matches) this.paintReplay();
      }, sceneFrameMs);
    });
    get("life-replay").addEventListener("close", () => {
      clearInterval(this.replayTimer);
      if (this.finished) get("life-recap").showModal();
    });
    get("replay-year").addEventListener("input", (event) => this.renderReplay(event.target.valueAsNumber));
    get("replay-origin").addEventListener("click", () => {
      const origin = this.life.years[this.replayAge].memory_origin;
      if (!Number.isInteger(origin) || origin >= this.replayAge) return;
      this.renderReplay(origin);
      get("replay-card").focus();
    });
    get("replay-card").addEventListener("click", () => {
      if (this.replayAge === this.age) get("life-replay").close();
      else this.renderReplay(this.replayAge + 1);
    });
    get("recap-share").addEventListener("click", () => this.share("Моя история в 1inRussia", this.recapText()));
    get("bookmarks-only").addEventListener("change", () => this.renderJournal());
    get("entries").addEventListener("click", (event) => {
      const button = event.target.closest("[data-bookmark]");
      if (!button) return;
      const key = button.dataset.bookmark;
      if (this.bookmarks.has(key)) this.bookmarks.delete(key);
      else this.bookmarks.add(key);
      this.renderJournal(key);
      this.persist();
    });
    document.addEventListener("visibilitychange", () => { this.lastTick = performance.now(); });
    this.motion.addEventListener("change", () => {
      if (get("life-replay").open) this.paintReplay();
      else if (!get("playing").hidden) this.paint();
    });
  }

  load(life, saved = {}) {
    this.life = life;
    const minimum = life.journal.at(-1).age;
    this.age = Number.isInteger(saved.age)
      ? Math.min(life.years.at(-1).age, Math.max(minimum, saved.age))
      : minimum;
    this.speed = [1, 2, 4, 8].includes(saved.speed) ? saved.speed : 1;
    this.outfit = Object.hasOwn(wardrobes, saved.outfit) ? saved.outfit : "auto";
    this.paused = saved.paused === true;
    this.focusYears = {};
    for (const [age, key] of Object.entries(saved.focusYears || {})) {
      if (/^[1-9]\d?$/.test(age) && Number(age) >= 6 && Number(age) <= this.age &&
          focusActivities.some(([id]) => id === key)) this.focusYears[age] = key;
    }
    this.deferred = saved.deferredAge === this.age && this.atDecision;
    this.timelineAge = this.age;
    this.bookmarks = new Set(Array.isArray(saved.bookmarks) ? saved.bookmarks.filter((key) =>
      typeof key === "string" && /^(birth|year-\d{1,3}|choice-\d{1,3}(-\d+)?|(health|family|finance)-\d{1,3}-\d+)$/.test(key)) : []);
    this.elapsed = 0;
    this.sceneTime = 0;
    this.lastTick = performance.now();
    get("life-speed").value = String(this.speed);
    get("life-outfit").value = this.outfit;
    const birth = life.birth;
    this.heroSex = birth?.sex || (life.save.seed % 2 ? "m" : "f");
    get("scene-title").textContent = birth?.name || "Ваша жизнь";
  }

  preferences() {
    return {age: this.age, speed: this.speed, paused: this.paused, outfit: this.outfit,
      bookmarks: [...this.bookmarks], focusYears: this.focusYears, deferredAge: this.deferred ? this.age : null};
  }

  setActive(active) {
    clearInterval(this.timer);
    this.timer = undefined;
    if (!active) return;
    this.lastTick = performance.now();
    this.renderYear();
    this.timer = setInterval(() => this.tick(), sceneFrameMs);
  }

  get atDecision() {
    return this.life.chapter?.age === this.age;
  }

  get nextAge() {
    return this.life.chapter?.age ?? this.life.years.at(-1).age;
  }

  get nextEventAge() {
    return this.life.years.find((year) => year.age > this.age && yearNotices(year).length)?.age ?? this.nextAge;
  }

  get finished() {
    return !this.life.chapter && this.age === this.nextAge;
  }

  tick() {
    const now = performance.now();
    const delta = Math.min(350, now - this.lastTick);
    this.lastTick = now;
    if (document.hidden || document.querySelector("dialog[open]") || this.paused || this.finished) return;
    this.sceneTime += delta;
    if (!this.atDecision) {
      this.elapsed += delta * this.speed;
      if (this.elapsed >= yearLengthMs) {
        this.advance(this.age + 1);
        return;
      }
      get("year-progress").value = this.elapsed / yearLengthMs;
    }
    if (!this.motion.matches) this.paint();
  }

  paint() {
    const year = this.life.years[this.age];
    drawLifeScene(this.canvas, this.age, this.sceneTime,
      this.scene, year.family, this.outfit, this.life.death?.age === this.age, this.heroSex,
      {seed: this.life.save.seed, still: this.motion.matches, neighbourhood: year.neighbourhood});
  }

  advance(age) {
    const followCurrentYear = this.timelineAge === this.age;
    const next = Math.min(age, this.nextAge);
    if (next !== this.age) this.sceneTime = 0;
    this.age = next;
    if (yearNotices(this.life.years[this.age]).length) this.paused = true;
    if (followCurrentYear) this.timelineAge = this.age;
    this.elapsed = 0;
    this.lastTick = performance.now();
    this.renderYear();
    this.persist();
    if (this.finished) this.showRecap();
  }

  showView(view) {
    for (const tab of this.tabs) {
      const selected = tab.dataset.view === view;
      tab.setAttribute("aria-pressed", String(selected));
      get(tab.dataset.view).hidden = !selected;
    }
  }

  renderClock() {
    const pending = this.atDecision;
    const finished = this.finished;
    get("life-age").textContent = this.age;
    get("life-calendar").textContent = this.calendarYear(this.age) ?? ageLabel(this.age);
    get("year-progress").value = pending || finished ? 1 : this.elapsed / yearLengthMs;
    get("life-clock-state").textContent = finished ? "История завершена"
      : pending ? "Время выбора" : this.paused ? "Время на паузе" : "Время идёт";
    get("life-pause").textContent = this.paused ? "Продолжить" : "Пауза";
    get("life-pause").disabled = pending || finished;
    get("life-speed").disabled = finished;
    get("life-next").firstChild.textContent = pending ? "К выбору "
      : this.nextEventAge < this.nextAge || this.life.death ? "К событию "
      : this.life.chapter ? "К решению " : "К финалу ";
    get("life-next").disabled = finished;
  }

  renderYear() {
    const current = this.life.years[this.age];
    const place = this.placeAt(current);
    this.scene = cityScene(place);
    get("life-place").textContent = cityLabel(place);
    const stage = this.finished ? "Финал истории" : current.stage;
    get("stage").textContent = stage;
    const captionDetail = this.scene.landmark === "moscow" ? this.calendarYear(this.age) ?? ageLabel(this.age)
      : stage.toLocaleLowerCase("ru");
    get("scene-caption").textContent = this.scene.label + " · " + captionDetail;
    const household = householdNames(current.family);
    const fatal = this.life.death?.age === this.age;
    get("scene-household").textContent = fatal ? "" : household.length ? "Рядом с вами — " + household.join(", ") : "В кадре только вы";
    const done = this.life.save.choices.length;
    get("progress").textContent = fatal || current.stat_caps ? "Принято решений — " + done
      : done + " / " + this.life.decision_ages.length + " решений";
    const events = yearNotices(current);
    get("life-news").hidden = !events.length;
    get("life-news-title").textContent = "События · " + this.yearTitle(this.age);
    get("life-news-list").replaceChildren(...events.map(({text, kind}) => {
      const item = element("li", text);
      item.className = "news-" + kind;
      return item;
    }));
    this.renderClock();
    this.paint();
    this.renderDecision();
    this.renderJournal();
    this.renderTimeline();
    this.renderFocus();
    this.renderNumbers(current);
    this.renderFamily(current.family, household);
    this.renderPeers(current.stage);
  }

  renderDecision() {
    const chapter = this.life.chapter;
    const turn = get("life-turn");
    turn.hidden = (!this.atDecision || this.deferred) && !this.finished;
    get("defer-decision").hidden = !this.atDecision;
    if (turn.hidden) return;
    const story = get("story");
    story.hidden = chapter?.text === "";
    if (chapter) {
      get("decision-title").textContent = chapter.title;
      story.textContent = chapter.text;
      get("choices").replaceChildren(...chapter.options.map((choice) => {
        const button = action(choice.label, () => this.commit(choice.key));
        if (choice.impact) {
          const copy = element("span", choice.label);
          const impact = element("small", choice.impact);
          impact.className = "choice-impact";
          copy.append(impact);
          button.replaceChildren(copy);
        }
        return button;
      }));
    } else {
      const death = this.life.death;
      get("decision-title").textContent = death ? "Жизнь завершилась" : "Что останется после вас?";
      story.textContent = death?.text ?? (death?.cause === "illness"
        ? "Ваша жизнь завершилась в " + ageLabel(this.age) + " после тяжёлой болезни."
        : "Ваша жизнь длилась " + ageLabel(this.age) + ". " + this.life.journal.at(-1).text);
      get("choices").replaceChildren(action("Открыть итоги", () => this.showRecap()),
        action("Родиться снова", this.restart));
    }
  }

  renderJournal(focusKey) {
    const events = this.life.years.slice(0, this.age + 1).flatMap((year) =>
      yearEvents(this.life, year).map((entry) => ({...entry, age: year.age})));
    const marked = get("bookmarks-only").checked;
    const rows = events.reverse().filter((event) => !marked || this.bookmarks.has(event.key)).map((event) => {
      const row = element("li");
      row.dataset.year = event.age;
      row.className = "entry-" + event.tone;
      const label = element("span", event.age ? ageLabel(event.age) : "Рождение");
      const button = element("button", this.bookmarks.has(event.key) ? "★" : "☆");
      button.type = "button";
      button.dataset.bookmark = event.key;
      button.setAttribute("aria-pressed", String(this.bookmarks.has(event.key)));
      button.setAttribute("aria-label", "Отметка: " + event.text);
      row.append(label, element("p", event.text), button);
      return row;
    });
    get("entries").replaceChildren(...(rows.length ? rows : [element("li", "Отметьте событие звёздочкой, чтобы найти его здесь.")]));
    if (focusKey) {
      const replacement = get("entries").querySelector('[data-bookmark="' + focusKey + '"]');
      (replacement || get("bookmarks-only")).focus({preventScroll: true});
    }
  }

  renderTimeline() {
    const turns = this.life.decision_ages;
    const last = this.finished ? this.age : Math.max(turns.at(-1) ?? 0, this.age);
    get("life-years").replaceChildren(...Array.from({length: last + 1}, (_, age) => {
      const button = element("button", age <= this.age || age % 10 === 0 ? age : "·");
      button.type = "button";
      button.disabled = age > this.age;
      const year = this.life.years[age];
      if (year && age <= this.age) {
        const notices = yearNotices(year);
        const tones = notices.map(({kind}) => noticeTone(kind));
        const tone = ["hard", "good", "warm"].find((value) => tones.includes(value)) || year.tone;
        button.classList.add("entry-" + tone);
      }
      button.classList.toggle("turn-year", age <= this.age && Boolean(year?.memory));
      button.setAttribute("aria-pressed", String(age === this.timelineAge));
      if (age === this.age) button.setAttribute("aria-current", "step");
      button.setAttribute("aria-label", ageLabel(age));
      button.title = ageLabel(age);
      button.addEventListener("click", () => {
        get("life-years").querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        this.timelineAge = age;
        button.setAttribute("aria-pressed", "true");
        this.renderYearMemory();
      });
      return button;
    }));
    this.renderYearMemory();
  }

  renderYearMemory() {
    get("year-memory").textContent = ageLabel(this.timelineAge) + " · " + this.memoryAt(this.timelineAge);
  }

  memoryAt(age) {
    const year = this.life.years[age];
    return yearEvents(this.life, year).map(({text}) => text).join(" ") || year.stage;
  }

  renderFocus() {
    const field = get("year-focus");
    field.hidden = this.age < 6 || this.finished || Boolean(this.life.years[this.age].stat_caps);
    if (field.hidden) return;
    const selected = this.focusYears[this.age];
    const group = get("focus-options");
    if (!group.childElementCount) {
      group.replaceChildren(...focusActivities.map(([key, label]) => {
        const button = element("button", label);
        button.type = "button";
        button.className = "secondary";
        button.dataset.activity = key;
        return button;
      }));
    }
    for (const button of group.children) {
      button.setAttribute("aria-pressed", String(button.dataset.activity === selected));
    }
    const activity = focusActivities.find(([key]) => key === selected);
    get("focus-effect").textContent = activity ? metricLabels[activity[2]] + " в следующем году: +3" : "Выбранное занятие даст +3 к показателю в следующем году.";
  }

  statsAt(year) {
    if (year.stat_caps) return year.stats;
    const bonus = focusActivities.find(([key]) => key === this.focusYears[year.age - 1]);
    return year.stats.map((value, index) => index === bonus?.[2] && this.life.death?.age !== year.age
      ? Math.min(100, value + 3) : value);
  }

  renderNumbers(year) {
    get("life-stats").replaceChildren(...this.statsAt(year).map((value, index) => {
      const row = element("div");
      const label = element("dt", metricLabels[index]);
      const cap = year.stat_caps?.[index] ?? 100;
      const val = element("dd", year.stat_caps ? value + " / " + cap : value);
      const bar = element("progress");
      bar.max = cap;
      bar.value = value;
      bar.setAttribute("aria-label", metricLabels[index]);
      row.append(label, val, bar);
      return row;
    }));
    const previous = this.life.years[year.age - 1];
    const calendarYear = this.calendarYear(year.age);
    get("money-title").textContent = calendarYear ? "Деньги за " + calendarYear + " год" : "Деньги за год";
    const money = [
      ["Личный доход", rubles.format(year.income)],
      ["В среднем за месяц", rubles.format(year.income / 12)],
      ["Расходы", rubles.format(year.spending)],
      [year.finance ? "Изменение накоплений" : "Отложено за год", rubles.format(year.income - year.spending)],
      ["Накопления", rubles.format(year.savings)],
    ];
    if (previous) money.push(["Изменение дохода за год", rubles.format(year.income - previous.income)]);
    if (year.finance) {
      const finance = year.finance;
      money.push(["Зарплата за год", rubles.format(finance.salary)],
        ["Подработка", rubles.format(finance.part_time)]);
      if (finance.salary) money.push(["Зарплата в среднем за месяц", rubles.format(finance.salary / 12)]);
      if (finance.pension) money.push(["Пенсия", rubles.format(finance.pension)]);
      if (finance.bonus) money.push(["Премии и доплаты", rubles.format(finance.bonus)]);
      if (finance.business) {
        const {status, mode} = finance.business;
        const labels = {active: mode === "full" ? "Основное занятие" : "Небольшое дело",
          closed: "Закрыт", sold: "Продан"};
        money.push(["Бизнес", labels[status]], ["Прибыль или убыток", rubles.format(finance.business_profit)]);
      }
      if (finance.business_investment) money.push(["Вложено в дело", rubles.format(finance.business_investment)]);
      if (finance.business_sale) money.push(["Продажа бизнеса", rubles.format(finance.business_sale)]);
      if (finance.home) money.push(["Квартира в собственности", finance.home.city]);
      if (finance.home_sale) money.push(["Продажа квартиры", rubles.format(finance.home_sale)]);
      if (finance.personal_spending) money.push(["Покупки и помощь близким", rubles.format(finance.personal_spending)]);
      if (finance.family_support) money.push(["Деньги от семьи", rubles.format(finance.family_support)]);
      if (finance.dacha_sale) money.push(["Продажа доли в даче", rubles.format(finance.dacha_sale)]);
      if (finance.dacha_rent) money.push(["Доход от дачи", rubles.format(finance.dacha_rent)]);
      if (finance.dacha_upkeep) money.push(["Уход за дачей", rubles.format(finance.dacha_upkeep)]);
    }
    this.facts("life-work", [["Образование", year.education], ["Занятие", year.work]]);
    this.facts("life-money", money);
  }

  facts(id, fields) {
    get(id).replaceChildren(...fields.map(([label, value]) => {
      const field = element("div");
      field.append(element("dt", label), element("dd", value));
      return field;
    }));
  }

  renderFamily(family, household) {
    const birth = this.life.birth;
    const fatal = this.life.death?.age === this.age;
    const current = [
      [fatal ? "Кто жил с вами" : "Вместе с вами дома", household.join(", ") || (fatal ? "Вы жили самостоятельно" : "Живёте самостоятельно")],
      ["Возраст ваших детей", family.children.map(ageLabel).join(", ") || "Детей нет"],
      ["Место жизни", cityLabel(this.placeAt(this.life.years[this.age]))],
    ];
    if (family.siblings) current.push(["Братья и сёстры",
      family.siblings.map((sibling) => siblingLabel(sibling, this.age)).join(", ") || "Вы единственный ребёнок"]);
    const lived = this.life.years.slice(0, this.age + 1);
    for (const parent of birth?.parents ?? []) {
      const death = lived.find((year) => year.health_events?.some((event) =>
        event.kind === "death" && event.role === parent.role));
      if (!death) current.push([parent.role === "mother" ? "Возраст матери" : "Возраст отца", ageLabel(parent.age + this.age)]);
    }
    const losses = lived.flatMap((year) =>
      (year.health_events || []).filter((event) => event.kind === "death" && event.role !== "hero").map((event) =>
        ["Ваш возраст — " + ageLabel(year.age), event.text]));
    const start = birth ? [
      ["Семья при рождении", birth.household],
      ["Доход родителей", birth.income],
      ...parentFacts(birth, " на момент рождения"),
    ] : [["Место рождения", this.life.region.name]];
    this.facts("life-family", [...current, ...losses, ...start]);
  }

  renderPeers(stage) {
    const friend = this.life.years[this.age].friend;
    let peers = this.life.birth?.companions || [];
    if (friend) peers = [friend, ...peers.filter((peer) => peer.name !== friend.name || peer.sex !== friend.sex)];
    get("no-peers").hidden = peers.length > 0;
    get("life-peers").replaceChildren(...peers.map((peer) => {
      const row = element("li");
      const age = element("span", ageLabel(this.age));
      age.className = "peer-age";
      const body = element("div");
      body.append(element("strong", peer.name), element("span", cityLabel(peer.city || peer.region)),
        element("small", peer.status || stage));
      row.append(body, age);
      return row;
    }));
  }

  calendarYear(age) {
    const year = Number(this.life.birth?.date?.slice(0, 4));
    return year ? year + age : null;
  }

  showTour() {
    this.renderTour(0);
    get("life-tour").showModal();
  }

  renderTour(index) {
    this.tourStep = index;
    const [title, text] = index === 2 && this.life?.years[0].stat_caps
      ? ["Показатели и накопления", "У каждого показателя есть предел. Некоторые решения меняют его, а покупки и помощь близким расходуют накопления."]
      : tourSteps[index];
    get("tour-title").textContent = title;
    get("tour-text").textContent = text;
    get("tour-step").textContent = (index + 1) + " из " + tourSteps.length;
    get("tour-back").disabled = index === 0;
    get("tour-next").textContent = index === tourSteps.length - 1 ? "Понятно" : "Далее";
  }

  recapText() {
    const name = this.life.birth?.name || "Мой персонаж";
    const place = cityLabel(this.life.birth?.city || this.life.region);
    return name + " · " + place + " · " + ageLabel(this.age) + " в игре 1inRussia.";
  }

  placeAt(year) {
    return year.residence || this.life.birth?.city || this.life.birth?.region || this.life.region;
  }

  showRecap() {
    const years = this.life.years;
    const last = years.at(-1);
    const happiest = years.reduce((best, year) => this.statsAt(year)[1] > this.statsAt(best)[1] ? year : best);
    const richest = years.reduce((best, year) => year.income > best.income ? year : best);
    get("recap-summary").textContent = this.recapText();
    const death = this.life.death;
    const outcome = death?.cause_label ? ["Причина смерти", death.cause_label]
      : ["Итог", death ? "Жизнь завершилась после тяжёлой болезни" : "История завершена"];
    const facts = [
      outcome,
      ["Принято решений", this.life.save.choices.length],
      ["Образование", last.education],
      ["Дети", last.family.children_born ?? last.family.children.length],
      ["Самый счастливый год", ageLabel(happiest.age)],
      ["Самый высокий годовой доход", rubles.format(richest.income) + " · " + ageLabel(richest.age)],
      ["Накопления к финалу", rubles.format(last.savings)],
    ];
    if (years.some((year) => year.residence)) facts.push(["Город к финалу", cityLabel(this.placeAt(last))]);
    this.facts("recap-facts", facts);
    const maximum = Math.max(1, ...years.flatMap(({income, savings}) => [income, savings]));
    const minimum = Math.min(0, ...years.map(({savings}) => savings));
    const chart = svg("svg", {viewBox: "0 0 360 100", role: "img", "aria-label": "Динамика дохода и накоплений"});
    for (const [key, color] of [["income", "#92beca"], ["savings", "#f0b786"]]) {
      const points = years.map((year) => {
        const x = 4 + 352 * year.age / Math.max(1, last.age);
        const y = 94 - 88 * (year[key] - minimum) / (maximum - minimum);
        return x + "," + y;
      }).join(" ");
      chart.append(svg("polyline", {points, fill: "none", stroke: color, "stroke-width": 2}));
    }
    get("recap-money").replaceChildren(chart);
    get("recap-mood").replaceChildren(...years.map((year) => {
      const cell = element("span");
      const mood = this.statsAt(year)[1];
      cell.style.backgroundColor = "hsl(31 74% " + (20 + mood / 2) + "%)";
      cell.title = ageLabel(year.age) + " · " + mood + " из " + (year.stat_caps?.[1] ?? 100);
      return cell;
    }));
    const story = years.map((year) => {
      const item = element("li");
      item.append(element("strong", this.yearTitle(year.age)), element("p", this.memoryAt(year.age)));
      return item;
    });
    get("recap-years").replaceChildren(...story);
    get("life-recap").showModal();
  }

  yearTitle(age) {
    const year = this.calendarYear(age);
    const label = age ? ageLabel(age) : "Рождение";
    return year ? label + " · " + year : label;
  }

  renderReplay(age) {
    this.replayAge = age;
    const year = this.life.years[age];
    const place = this.placeAt(year);
    this.replayScene = cityScene(place);
    this.replayStarted = performance.now();
    this.paintReplay();
    get("replay-age").textContent = this.yearTitle(age) + " · " + place.name;
    const memory = get("replay-memory");
    memory.textContent = this.memoryAt(age);
    memory.scrollTop = 0;
    const range = get("replay-year");
    range.value = age;
    range.setAttribute("aria-valuetext", this.yearTitle(age));
    for (const [index, tick] of [...get("replay-ticks").children].entries()) {
      tick.classList.toggle("replay-visited", index <= age);
      tick.classList.toggle("replay-current", index === age);
    }
    get("replay-hint").textContent = age === this.age
      ? "Коснитесь сцены, чтобы вернуться к итогам." : "Коснитесь сцены или выберите год на шкале.";
    const origin = get("replay-origin");
    origin.hidden = !Number.isInteger(year.memory_origin) || year.memory_origin >= age;
    if (!origin.hidden) origin.setAttribute("aria-label", "С чего всё началось · " + this.yearTitle(year.memory_origin));
    get("replay-hint").hidden = !origin.hidden;
    get("replay-card").setAttribute("aria-label", age === this.age ? "Вернуться к итогам" : "Следующее воспоминание");
  }

  paintReplay() {
    const age = this.replayAge;
    const frame = performance.now() - this.replayStarted;
    const year = this.life.years[age];
    drawLifeScene(get("replay-scene"), age, frame, this.replayScene, year.family, this.outfit, this.life.death?.age === age, this.heroSex,
      {seed: this.life.save.seed, still: this.motion.matches, neighbourhood: year.neighbourhood});
  }
}
