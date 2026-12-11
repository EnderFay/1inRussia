"use strict";

const get = (id) => document.getElementById(id);
const storageKey = "mesta-i-gody.life.v1";
const tourKey = "mesta-i-gody.tour.v1";
const svgNamespace = "http://www.w3.org/2000/svg";
const counts = new Intl.NumberFormat("ru-RU");
const percents = new Intl.NumberFormat("ru-RU", {style: "percent", maximumFractionDigits: 2});
const smallPercents = new Intl.NumberFormat("ru-RU", {style: "percent", maximumSignificantDigits: 2});
const dates = new Intl.DateTimeFormat("ru-RU", {dateStyle: "long", timeZone: "UTC"});
const months = new Intl.DateTimeFormat("ru-RU", {month: "long", timeZone: "UTC"});
const ageLabel = (age) => age + " " + pluralAge(age);
const headings = {intro: "home-title", drawing: "draw-title", record: "record-name", playing: "scene-title"};
let catalog;
let alphabeticCities;
let currentLife;
let lifeScreen;
let screen = "intro";
let busy = false;
let drawZoomed = false;
let tourSeen = false;

function notice(message) {
  get("message").textContent = message;
  get("message").hidden = !message;
}

async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(body)
  };
  const response = await fetch(path, options);
  if (!response.ok) {
    const error = new Error("Сервер не смог открыть историю.");
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function svg(tag, attrs) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function project({longitude, latitude}) {
  const east = longitude < 0 ? longitude + 360 : longitude;
  return [10 + (east - 17) * 4.85, 14 + (83 - latitude) * 8.2];
}

function renderMap(target, chosen, zoomed = false) {
  const width = zoomed ? 230 : 900;
  const height = width * 0.4;
  const [x, y] = chosen ? project(chosen) : [450, 180];
  const left = Math.max(0, Math.min(900 - width, x - width / 2));
  const top = Math.max(0, Math.min(360 - height, y - height / 2));
  const chart = svg("svg", {viewBox: [left, top, width, height].join(" "), role: "img"});
  const description = svg("title", {});
  description.textContent = chosen
    ? "Карта России. Выделено: " + chosen.name
    : "Карта России. Отмечены города розыгрыша.";
  chart.append(description, svg("image", {href: "./russia.svg", width: 900, height: 360}));
  const cities = catalog.cities.filter((city) => city.id !== chosen?.id);
  if (chosen) cities.push(chosen);
  const scale = width / 900;
  for (const city of cities) {
    const [cx, cy] = project(city);
    if (cx < left - 10 || cy < top - 10 || cx > left + width + 10 || cy > top + height + 10) continue;
    const selected = city.id === chosen?.id;
    const r = scale * (selected ? 6 : 1.1 + 13 * Math.sqrt((city.population || 0) / catalog.total_population));
    if (selected) chart.append(svg("circle", {cx, cy, r: 12 * scale, class: "pin-ring"}));
    const dot = svg("circle", {cx, cy, r, class: selected ? "pin chosen" : "pin", "data-city-id": city.id});
    const label = svg("title", {});
    label.textContent = cityLabel(city);
    dot.append(label);
    chart.append(dot);
  }
  get(target).replaceChildren(chart);
}

function cityLabel(city) {
  return city.region && city.region !== city.name ? city.name + " · " + city.region : city.name;
}

function stat(label, value) {
  const item = element("div");
  item.append(element("strong", value), element("span", label));
  return item;
}

function renderCatalog(data) {
  catalog = data;
  const collator = new Intl.Collator("ru");
  alphabeticCities = [...data.cities].sort((a, b) => collator.compare(cityLabel(a), cityLabel(b)));
  renderMap("home-map");
  const regions = new Set(data.cities.map((city) => city.region));
  get("coverage").textContent = counts.format(data.cities.length) + " города · " +
    counts.format(regions.size) + " регионов";
  renderCitySearch();
}

function renderCitySearch() {
  const normalize = (value) => value.trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
  const words = normalize(get("city-search").value).split(/\s+/).filter(Boolean);
  const matches = words.length ? alphabeticCities.filter((city) => {
    const label = normalize(cityLabel(city));
    return words.every((word) => label.includes(word));
  }) : [];
  get("city-count").textContent = words.length
    ? matches.length ? "Найдено: " + counts.format(matches.length) + (matches.length > 12 ? " · показаны первые 12" : "")
      : "Город не найден."
    : "";
  get("map-places").replaceChildren(...matches.slice(0, 12).map((city) => {
    const row = element("li");
    const button = element("button", cityLabel(city));
    button.className = "text-button";
    button.addEventListener("click", () => {
      renderMap("home-map", city, true);
      get("inspected-place").textContent = cityLabel(city);
      get("inspected-place").hidden = false;
      get("reset-map").hidden = false;
      get("home-map").scrollIntoView({block: "nearest"});
    });
    row.append(button);
    return row;
  }));
}

function renderDrawing(birth) {
  const place = birth.city || birth.region;
  get("draw-title").textContent = "Жребий выпал";
  renderMap("draw-map", place, drawZoomed);
  get("draw-place").textContent = cityLabel(place);
  get("draw-odds").textContent = birth.city ? "Шанс в игре — " + formatOdds(place.population / catalog.total_population)
    : "Место рождения в предыдущей версии игры";
  get("zoom-draw-map").textContent = drawZoomed ? "Вся Россия" : "Приблизить";
  get("zoom-draw-map").setAttribute("aria-pressed", String(drawZoomed));
}

async function rollBirth(birth) {
  const cities = catalog.cities.filter((city) => city.id !== birth.city?.id);
  const candidates = [];
  for (let index = 0; index < 10 && cities.length; index++) {
    const [city] = cities.splice(Math.floor(Math.random() * cities.length), 1);
    candidates.push(city);
  }
  const controls = [get("zoom-draw-map"), get("show-record")];
  for (const button of controls) button.disabled = true;
  get("draw-title").textContent = "Выбираем город";
  get("draw-odds").textContent = "Розыгрыш идёт по городам России";
  renderMap("draw-map");
  const marker = svg("g", {class: "draw-roulette-marker", "aria-hidden": "true"});
  marker.append(svg("circle", {r: 12, class: "pin-ring"}), svg("circle", {r: 6, class: "pin chosen"}));
  get("draw-map").firstElementChild.append(marker);
  try {
    for (const [index, city] of candidates.entries()) {
      marker.setAttribute("transform", "translate(" + project(city).join(" ") + ")");
      get("draw-place").textContent = cityLabel(city);
      await new Promise((resolve) => setTimeout(resolve, 65 + 3 * index ** 2));
    }
  } finally {
    renderDrawing(birth);
    for (const button of controls) button.disabled = false;
  }
}

function formatOdds(ratio) {
  return ratio >= 0.0001 ? percents.format(ratio) : smallPercents.format(ratio);
}

function siblingLabel(sibling, heroAge) {
  const age = sibling.age ?? sibling.age_at_birth;
  const older = age > heroAge;
  const label = sibling.sex === "f" ? (older ? "старшая сестра" : "младшая сестра")
    : (older ? "старший брат" : "младший брат");
  return label + " " + sibling.name + " (" + ageLabel(age) + ")";
}

function siblingsAtBirth(birth) {
  return birth.siblings.length ? birth.siblings.map((sibling) => siblingLabel(sibling, 0)).join(", ")
    : "Вы единственный ребёнок";
}

function birthSummary(birth) {
  const place = birth.city || birth.region;
  const date = new Date(birth.date + "T00:00:00Z");
  const month = months.format(date);
  const when = month[0].toLocaleUpperCase("ru") + month.slice(1) + " " + date.getUTCFullYear() + " года";
  const newborn = birth.sex === "f" ? "появилась девочка" : "появился мальчик";
  const order = ["первый", "второй", "третий"][birth.older_children];
  const child = order ? order + " ребёнок" : "ребёнок №" + (birth.older_children + 1);
  const family = birth.siblings ? (birth.siblings.length ? "У вас " + siblingsAtBirth(birth) + "." : "Вы единственный ребёнок в семье.")
    : "Вы — " + child + " в семье.";
  const health = birth.condition
    ? "При рождении выявлено врождённое состояние — " + birth.condition.toLocaleLowerCase("ru") + "."
    : "При рождении заболеваний не выявлено.";
  return when + " · " + place.name + ". На свет " + newborn + " — это вы. " +
    "Доход семьи — " + birth.income + ". " + family + " " + health;
}

function parentFacts(birth, suffix = "") {
  const facts = [];
  for (const [role, label] of [["father", "Отец"], ["mother", "Мать"]]) {
    const parent = birth.parents.find((entry) => entry.role === role);
    if (parent) facts.push([label, parent.job + ", " + ageLabel(parent.age) + suffix]);
  }
  return facts;
}

function renderRecord(birth) {
  const place = birth.city || birth.region;
  get("record-name").textContent = birth.name;
  get("record-place").textContent = cityLabel(place);
  get("record-summary").textContent = birthSummary(birth);
  get("record-date").dateTime = birth.date;
  get("record-date").textContent = dates.format(new Date(birth.date + "T00:00:00Z"));
  const sex = birth.sex === "f" ? "Девочка" : "Мальчик";
  const fields = [
    ["Пол", sex],
    ["Доход семьи", birth.income],
    ["Состав семьи", birth.household],
    ["Здоровье при рождении", birth.condition || "Заболеваний не выявлено"],
    ...parentFacts(birth)
  ];
  if (birth.siblings) fields.splice(3, 0, ["Братья и сёстры при рождении", siblingsAtBirth(birth)]);
  get("record-facts").replaceChildren(...fields.map(([label, value]) => {
    const field = element("div");
    field.append(element("dt", label), element("dd", value));
    return field;
  }));
  renderMap("record-map", place, Boolean(birth.city));
  const metrics = birth.city ? [
    stat("приблизительное население", counts.format(place.population)),
    stat("шанс в игре", formatOdds(place.population / catalog.total_population))
  ] : [stat("ожидаемая продолжительность жизни при рождении (2023), лет", counts.format(place.life_expectancy))];
  get("region-metrics").replaceChildren(...metrics);
  get("companions").replaceChildren(...birth.companions.map((companion) => {
    const item = element("li");
    item.append(element("strong", companion.name), element("span", cityLabel(companion.city || companion.region)));
    return item;
  }));
}

function pluralAge(age) {
  if (age % 100 >= 11 && age % 100 <= 14) return "лет";
  const last = age % 10;
  if (last === 1) return "год";
  return last >= 2 && last <= 4 ? "года" : "лет";
}

function action(label, handler) {
  const button = element("button", label);
  button.className = "choice";
  button.addEventListener("click", handler);
  return button;
}

function show(next, focus = true, rolling = false) {
  if (next === "drawing" && !rolling) renderDrawing(currentLife.birth);
  if (next === "record") renderRecord(currentLife.birth);
  for (const name of Object.keys(headings)) get(name).hidden = name !== next;
  screen = next;
  document.body.classList.toggle("playing-mode", next === "playing");
  lifeGame.setActive(next === "playing");
  if (focus) {
    get(headings[next]).focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
}

function enterLifeScreen(next, focus = true, rolling = false) {
  lifeScreen = next;
  get("resume").hidden = false;
  show(next, focus, rolling);
  persist();
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      save: currentLife.save, screen: lifeScreen, progress: lifeGame.preferences()
    }));
  } catch {
    notice("Браузер отключил сохранения. Историю можно закончить в этой вкладке.");
  }
}

async function changeLife(path, payload, next) {
  if (busy) return;
  busy = true;
  const buttons = [get("start"), get("resume"), ...get("choices").querySelectorAll("button")];
  for (const button of buttons) button.disabled = true;
  try {
    const life = await api(path, payload);
    const preferences = path === "api/life" ? lifeGame.preferences() : {};
    const continuing = path === "api/life" && screen === "playing";
    currentLife = life;
    lifeGame.load(life, preferences);
    if (path === "api/start") {
      lifeGame.showView("diary");
      get("bookmarks-only").checked = false;
    }
    drawZoomed = false;
    notice("");
    const rolling = path === "api/start" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rolling) get("draw-title").textContent = "Выбираем город";
    enterLifeScreen(next, !continuing, rolling);
    if (rolling) await rollBirth(life.birth);
    if (continuing && lifeGame.finished) lifeGame.showRecap();
    else if (continuing) get(lifeGame.atDecision ? "decision-title" : "life-next").focus({preventScroll: true});
  } catch {
    notice("Не удалось обновить историю. Можно повторить последнее действие.");
  } finally {
    busy = false;
    for (const button of buttons) button.disabled = false;
  }
}

async function initialize() {
  try {
    renderCatalog(await api("api/cities"));
    let raw;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      notice("Локальное сохранение отключено в браузере.");
    }
    if (raw) {
      try {
        const stored = JSON.parse(raw);
        currentLife = await api("api/life", stored?.save ?? stored);
        lifeGame.load(currentLife, stored?.progress);
        lifeScreen = currentLife.birth && ["drawing", "record"].includes(stored?.screen) &&
          !currentLife.save.choices.length ? stored.screen : "playing";
        get("resume").hidden = false;
        show(lifeScreen, false);
      } catch (error) {
        if (!(error instanceof SyntaxError) && error.status !== 400) throw error;
        notice("Предыдущая запись не читается. Можно начать новую историю.");
      }
    }
    get("start").disabled = false;
  } catch {
    notice("Не удалось загрузить игру. Попробуйте обновить страницу.");
  }
}

get("start").addEventListener("click", () => {
  if (currentLife && !lifeGame.finished && !window.confirm("Начать новую историю и заменить текущее сохранение?")) return;
  changeLife("api/start", {}, "drawing");
});
get("resume").addEventListener("click", () => show(lifeScreen));
get("show-record").addEventListener("click", () => enterLifeScreen("record"));
get("begin-life").addEventListener("click", () => {
  enterLifeScreen("playing");
  if (lifeGame.finished) {
    lifeGame.showRecap();
    return;
  }
  try {
    tourSeen ||= localStorage.getItem(tourKey) === "seen";
  } catch {
    // The tutorial still works when storage is unavailable.
  }
  if (!tourSeen) openTour();
});
function openTour() {
  tourSeen = true;
  try {
    localStorage.setItem(tourKey, "seen");
  } catch {
    // Keep the preference for the current tab when storage is unavailable.
  }
  lifeGame.showTour();
}
get("details-tour").addEventListener("click", () => {
  get("details").close();
  openTour();
});
get("city-search").addEventListener("input", renderCitySearch);
get("reset-map").addEventListener("click", () => {
  renderMap("home-map");
  get("inspected-place").hidden = true;
  get("reset-map").hidden = true;
  get("city-search").focus();
});
get("zoom-draw-map").addEventListener("click", () => {
  drawZoomed = !drawZoomed;
  renderDrawing(currentLife.birth);
});
get("home-link").addEventListener("click", (event) => {
  event.preventDefault();
  if (screen !== "intro" && !busy) show("intro");
});
for (const id of ["source", "footer-source"]) {
  get(id).addEventListener("click", () => get("details").showModal());
}
get("about").addEventListener("click", () => {
  if (screen === "playing") openTour();
  else get("details").showModal();
});

async function share(title, text = "") {
  const url = new URL("./", location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({title, text, url});
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const input = get("share-url");
  input.value = url;
  get("share-note").value = text;
  get("share-note").hidden = !text;
  get("share-note-label").hidden = !text;
  get("share-dialog").showModal();
  (text ? get("share-note") : input).select();
}

get("share").addEventListener("click", () => share(document.title));
get("share-record").addEventListener("click", () => {
  const birth = currentLife.birth;
  share("Моя карточка в 1inRussia", birth.name + "\n" + birthSummary(birth));
});

const lifeGame = new LifeGame({
  commit(key) {
    const save = {...currentLife.save, choices: [...currentLife.save.choices, key]};
    changeLife("api/life", save, "playing");
  },
  restart: () => changeLife("api/start", {}, "drawing"),
  persist,
  share
});
initialize();

