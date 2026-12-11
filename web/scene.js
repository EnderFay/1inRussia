"use strict";

const resortCities = new Set(["Сочи", "Туапсе", "Геленджик", "Анапа", "Новороссийск", "Ялта", "Алушта"]);
const northernCities = new Set(["Мурманск", "Североморск", "Апатиты", "Мончегорск", "Норильск", "Воркута", "Магадан", "Якутск", "Анадырь"]);
const wardrobes = {
  casual: {label: "Повседневная", colors: ["#b7806a", "#759b9f", "#dcb276"], trim: "#edc795"},
  sport: {label: "Спортивная", colors: ["#64a799", "#86aace", "#cf7972"], trim: "#ecded0"},
  smart: {label: "Нарядная", colors: ["#55677c", "#77637b", "#526f69"], trim: "#f4d6aa"},
  outdoor: {label: "Походная", colors: ["#75854d", "#977050", "#535e77"], trim: "#d9a76b"},
  bright: {label: "Яркая", colors: ["#d78375", "#b28bc1", "#e9b968"], trim: "#f6deae"},
  denim: {label: "Джинсовая куртка", colors: ["#58799e", "#5e739d", "#537a91"], trim: "#b7cde1"},
  hoodie: {label: "Худи", colors: ["#966a87", "#3f8f86", "#c27c66"], trim: "#efdab7"},
  school: {label: "Школьная форма", colors: ["#4c5e7c", "#5c556e", "#526c69"], trim: "#ece2d1"},
  workwear: {label: "Рабочий фартук", colors: ["#92774b", "#737f66", "#93665b"], trim: "#4b525c"},
  raincoat: {label: "Дождевик", colors: ["#e4ab49", "#df874e", "#70a9b1"], trim: "#f7ebc6"},
  winter: {label: "Пуховик и шарф", colors: ["#63698f", "#a75164", "#487a68"], trim: "#ecc187"},
  summer: {label: "Летняя рубашка", colors: ["#a1c8b9", "#d99a63", "#ddb4b7"], trim: "#fff1cf"},
  festive: {label: "Праздничный костюм", colors: ["#ad5b73", "#9d7545", "#766399"], trim: "#f2d390"},
  parka: {label: "Парка с меховым капюшоном", colors: ["#85864b", "#ad775a", "#61788c"], trim: "#edd2aa"},
  duffle: {label: "Пальто с застёжками", colors: ["#bd986d", "#625870", "#4e7778"], trim: "#f2dba7"},
  sherpa: {label: "Дублёнка и вязаная шапка", colors: ["#975f55", "#b0a38b", "#737054"], trim: "#eadfc7"},
  poncho: {label: "Дождевое пончо", colors: ["#bb6871", "#577f95", "#92a65d"], trim: "#ede0ab"},
  trench: {label: "Тренч с поясом", colors: ["#b59069", "#82908b", "#9b7558"], trim: "#e9c99b"},
  shell: {label: "Куртка с отражателями", colors: ["#a05268", "#989749", "#50798a"], trim: "#cbede7"},
  cardigan: {label: "Вязаный кардиган", colors: ["#a57484", "#a58a5d", "#557b73"], trim: "#f1dbb0"},
  anorak: {label: "Анорак с большим карманом", colors: ["#a86749", "#747750", "#5e8293"], trim: "#e6c785"},
  varsity: {label: "Куртка с контрастными рукавами", colors: ["#9f566e", "#596d95", "#527d69"], trim: "#ece1c5"},
  linen: {label: "Светлая льняная рубашка", colors: ["#eee0c0", "#9fbdad", "#d7a7a2"], trim: "#617c7a"},
  polo: {label: "Поло с цветным воротником", colors: ["#bf755e", "#5c9d91", "#7c81a4"], trim: "#f3deb1"},
  sailor: {label: "Футболка в полоску", colors: ["#d3caac", "#8ab0b0", "#b6a2c3"], trim: "#475376"},
};
const winterStyles = ["winter", "parka", "duffle", "sherpa"];
const rainyStyles = ["raincoat", "poncho", "trench", "shell"];
const seasonalStyles = {
  winter: winterStyles, rain: rainyStyles, summer: ["summer", "linen", "polo", "sailor"],
  autumn: ["cardigan", "anorak", "outdoor", "denim", "varsity"],
  mild: ["casual", "denim", "hoodie", "bright", "sport", "varsity", "cardigan", "school", "smart"],
};
const trouserColors = ["#334f60", "#485064", "#52645c", "#5c4e4d", "#3b526d"];
const gestureHandPositions = {bubbles: 6, plane: 6, camera: 4, cup: 11, feed: 16, cat: 12,
  kite: 5, snowball: 7, book: 11, pinwheel: 7, rope: 12, guitar: 12, binoculars: 4};
const terrainLabels = {plain: "Равнинный город", hills: "Город среди холмов", mountain: "Город в горной долине"};
const waterLabels = {sea: "Морской берег", lake: "Озёрный берег", river: "Город у реки"};
const cityThemes = {
  "Москва": {landmark: "moscow", label: "Москва"},
  "Санкт-Петербург": {landmark: "petersburg", label: "Санкт-Петербург · Нева и Лахта Центр",
    walls: ["#b1b9a1", "#d5af82", "#a6b4b7"]},
  "Сочи": {landmark: "sochi", label: "Сочи · Чёрное море", walls: ["#e2bf97", "#c8ac89", "#9faf98"]},
  "Владивосток": {landmark: "vladivostok", label: "Владивосток · сопки и порт", walls: ["#a8a9a7", "#c2a28a", "#9daeb7"]},
  "Казань": {landmark: "kazan", label: "Казань · вид с набережной", walls: ["#d9c6a6", "#c3b38e", "#9ba89d"]},
  "Мурманск": {district: "arctic-port", label: "Мурманск · порт в Кольском заливе", walls: ["#c49d87", "#9ba9b1", "#adb49e"]},
  "Томск": {district: "timber", label: "Томск · резные деревянные дома", walls: ["#b88e65", "#6e9c91", "#bc9f77"]},
  "Волгоград": {district: "terraces", label: "Волгоград · волжская набережная", walls: ["#c2a98b", "#c6b69e", "#b39d86"]},
  "Ярославль": {district: "oldtown", label: "Ярославль · волжский берег и колокольни", walls: ["#c1a184", "#bdb79c", "#a8b3a0"]},
  "Калининград": {district: "brick", label: "Калининград · кирпичные кварталы", walls: ["#b47765", "#aa695b", "#d4ab85"]},
  "Нижний Новгород": {district: "ramparts", label: "Нижний Новгород · крепостной берег", walls: ["#c5a880", "#ab8679", "#ccd0b1"]},
  "Екатеринбург": {district: "steel", label: "Екатеринбург · городская панорама", walls: ["#a1a9b2", "#8196a3", "#b9aa9e"]},
  "Якутск": {district: "north", label: "Якутск · северная окраина", walls: ["#9eafbd", "#b48376", "#abb4a4"]},
  "Красноярск": {district: "cliffs", label: "Красноярск · скалистый берег", walls: ["#c4a18b", "#a8b0a2", "#a4877b"]},
  "Петрозаводск": {district: "pier", label: "Петрозаводск · озёрный причал", walls: ["#aeb99f", "#c49a77", "#97a7af"]},
  "Астрахань": {district: "riverport", label: "Астрахань · речная пристань", walls: ["#d0a879", "#c58d71", "#b7ad96"]},
  "Суздаль": {district: "meadow", label: "Суздаль · дома и луга", walls: ["#bf9a6b", "#a69c72", "#c39074"]},
  "Новосибирск": {district: "metro-bridge", label: "Новосибирск", walls: ["#b5a694", "#8fadb2", "#c5ab88"]},
  "Самара": {district: "sailing-bank", label: "Самара", walls: ["#d8bf98", "#b4b6a5", "#bb9787"]},
  "Пермь": {district: "works", label: "Пермь", walls: ["#ab9689", "#97a39c", "#b4aa8d"]},
  "Псков": {district: "stone-fort", label: "Псков", water: "river", walls: ["#c5b697", "#a5ab91", "#b09781"]},
  "Кисловодск": {district: "park-terrace", label: "Кисловодск"},
  "Тула": {district: "fair", label: "Тула"},
  "Белгород": {district: "garden", label: "Белгород"},
  "Челябинск": {district: "railway", label: "Челябинск", walls: ["#989c91", "#abb1ad", "#b7aa94"]},
  "Балтийск": {district: "lighthouse", label: "Балтийск"},
  "Находка": {district: "fishing-quay", label: "Находка"},
  "Иркутск": {district: "spillway", label: "Иркутск"},
  "Горно-Алтайск": {district: "observatory", label: "Горно-Алтайск"},
  "Елец": {district: "fields", label: "Елец"},
};

const townDistricts = {
  harbor: [undefined, "lighthouse", "fishing-quay", "sailing-bank"],
  river: [undefined, "terraces", "sailing-bank", "riverport"],
  lake: [undefined, "pier", "fishing-quay", "sailing-bank"],
  mountain: [undefined, "park-terrace", "observatory", "garden"],
  rural: [undefined, "fields", "meadow", "garden"],
  urban: [undefined, "garden", "fair", "railway"],
};
const landscapedDistricts = new Set(["meadow", "park-terrace", "fields", "observatory"]);

function cityScene(place) {
  const name = place.city || place.name;
  const region = place.region || place.name;
  const theme = cityThemes[name] || {};
  const resort = resortCities.has(name);
  const north = place.latitude >= 66 || northernCities.has(name) || name === "Кировск" && region === "Мурманская область";
  const ground = place.terrain?.ground || (resort ? "mountain" : "plain");
  const water = theme.water || place.terrain?.water || (resort || name === "Мурманск" ? "sea" : "none");
  const delta = name === "Санкт-Петербург";
  const kind = resort ? "beach" : delta ? "delta" : water === "sea" ? "harbor" : water;
  const salt = Array.from(name + "|" + region).reduce((hash, letter) =>
    (Math.imul(hash, 31) + letter.charCodeAt(0)) >>> 0, 0);
  const population = place.population || 0;
  const density = population > 1_000_000 ? 3 : population >= 250_000 ? 2 : population >= 45_000 ? 1 : 0;
  const palettes = [
    ["#c5a16c", "#c8967d", "#bb9c87"],
    ["#afafa0", "#c89f83", "#96ada4"],
    ["#bfad98", "#9baab2", "#c7a67f"],
  ];
  const walls = theme.walls || palettes[salt % palettes.length];
  const label = theme.label || (resort ? "Черноморский пляж" : waterLabels[water] || terrainLabels[ground]);
  return {kind, ground, water, north, salt, label, density, walls, landmark: theme.landmark, district: theme.district};
}

function cityNoise(salt, index) {
  return ((Math.imul(salt ^ Math.imul(index + 1, 0x9e3779b1), 0x85ebca6b) >>> 8) % 997) / 997;
}

function townSceneForYear(scene, salt) {
  if (scene.landmark || scene.district || scene.kind === "beach") return scene;
  const districts = townDistricts[scene.kind] || townDistricts[scene.ground]
    || townDistricts[scene.density < 2 ? "rural" : "urban"];
  const district = districts[Math.floor(cityNoise(salt, 293) * districts.length)];
  return district ? {...scene, district} : scene;
}

function momentProgress(frame, start, duration, period) {
  const elapsed = frame % period - start;
  return elapsed >= 0 && elapsed < duration ? elapsed / duration : null;
}

function characterAction(person, index, frame, salt, weather, still) {
  if (weather.rain || person.role !== "hero" && person.age >= 13 && cityNoise(salt, 350 + index) >= .24) return null;
  const cat = person.role === "hero" && person.age >= 5 && cityNoise(salt, 108) < .14;
  const variant = cityNoise(salt, 14 + index);
  const activity = cityNoise(salt, 383 + index);
  const outdoors = !weather.winter && !weather.night;
  let kind = "camera";
  if (cat) kind = "cat";
  else if (weather.winter && person.age >= 4 && person.age < 13 && variant < .6) kind = "snowball";
  else if (outdoors && person.age >= 4 && person.age < 11 && activity < .19) kind = "pinwheel";
  else if (outdoors && person.age >= 6 && person.age < 13 && activity < .34) kind = "rope";
  else if (outdoors && person.age >= 5 && person.age < 13 && variant < .36) kind = "kite";
  else if (outdoors && person.age >= 15 && person.age < 50 && activity < .18) kind = "guitar";
  else if (!weather.night && person.age >= 16 && activity > .83) kind = "binoculars";
  else if (person.age < 6 || (person.age < 13 && variant < .45)) kind = "bubbles";
  else if (person.age < 16) kind = "plane";
  else if (weather.winter && variant < .7) kind = "cup";
  else if (variant < .42) kind = "book";
  else if (person.age >= 62) kind = "feed";
  const duration = kind === "cat" || kind === "kite" ? 3400 : 2300;
  const start = 900 + Math.round(cityNoise(salt, 121 + index) * 680) + index * 210;
  const progress = still ? (cat ? .49 : null) : momentProgress(frame, start, duration, 11_600);
  return progress === null ? null : {kind, progress};
}

function ropeJump(progress) {
  return Math.round(Math.max(0, Math.sin(progress * 7 * Math.PI)) * 6);
}

function pixelCat(rect, polygon, x, floor, step, fur) {
  const tail = Math.round(Math.sin(step) * 2);
  polygon(fur, [[x + 7, floor - 4], [x + 10, floor - 6], [x + 14, floor - 10 + tail],
    [x + 16, floor - 9 + tail], [x + 12, floor - 3], [x + 7, floor - 2]]);
  rect(x - 4, floor - 6, 14, 5, fur);
  rect(x - 8, floor - 10, 8, 7, fur);
  rect(x - 8, floor - 12, 2, 4, fur);
  rect(x - 2, floor - 11, 2, 3, fur);
  rect(x - 7, floor - 7, 2, 1, "#f7db9c");
  const paw = Math.sin(step) >= 0 ? 1 : 0;
  rect(x - 5, floor - 2 - paw, 3, 3, fur);
  rect(x + 5, floor - 3 + paw, 3, 3, fur);
}

function drawGesture(rect, polygon, action, handX, handY, floor) {
  const {kind, progress} = action;
  switch (kind) {
    case "pinwheel": {
      const x = handX + 2;
      const y = handY - 10;
      rect(x, y, 1, 12, "#baa378");
      for (const [i, shade] of ["#f3c65e", "#cd7279", "#a3d4bf", "#df9c66"].entries()) {
        const angle = progress * 25 + i * Math.PI / 2;
        polygon(shade, [[x, y], [x + Math.round(Math.cos(angle) * 6), y + Math.round(Math.sin(angle) * 6)],
          [x + Math.round(Math.cos(angle + .9) * 4), y + Math.round(Math.sin(angle + .9) * 4)]]);
      }
      rect(x, y, 1, 1, "#eee1bc");
      break;
    }
    case "rope": {
      const arc = Math.cos(progress * 7 * Math.PI);
      const left = handX - 17;
      const middle = Math.round((handY - 2) - arc * (floor - handY - 1));
      polygon("#e2bd84", [[left, handY + 1], [left - 4, (handY + middle) / 2], [left + 1, middle],
        [handX - 1, middle], [handX + 3, (handY + middle) / 2], [handX, handY + 1],
        [handX + 2, (handY + middle) / 2], [handX - 2, middle + 1], [left + 2, middle + 1],
        [left - 3, (handY + middle) / 2]]);
      break;
    }
    case "guitar": {
      const strum = Math.round(Math.sin(progress * 34) * 2);
      polygon("#c38b55", [[handX - 14, handY - 4], [handX - 10, handY - 5], [handX - 6, handY - 2],
        [handX - 3, handY], [handX - 5, handY + 4], [handX - 10, handY + 7], [handX - 15, handY + 4]]);
      polygon("#785d47", [[handX - 9, handY - 1], [handX + 6, handY - 7],
        [handX + 7, handY - 5], [handX - 9, handY + 2]]);
      rect(handX - 10, handY + strum, 3, 2, "#edb792");
      if (progress > .31 && progress < .59) {
        const y = handY - 9 - Math.round((progress - .31) * 42);
        rect(handX + 6, y, 1, 5, "#f3d9a9");
        rect(handX + 4, y + 4, 3, 2, "#f3d9a9");
        rect(handX + 7, y, 2, 1, "#f3d9a9");
      }
      break;
    }
    case "binoculars": {
      const lens = handX - 6 + Math.round(Math.sin(progress * 9) * 2);
      rect(lens - 2, handY, 11, 3, "#303e48");
      rect(lens, handY - 1, 3, 5, "#566b70");
      rect(lens + 6, handY - 1, 3, 5, "#566b70");
      rect(lens + 2, handY - 1, 1, 2, "#bcd6cc");
      rect(lens + 8, handY - 1, 1, 2, "#bcd6cc");
      break;
    }
    case "kite": {
      const x = handX + 25 + Math.round(progress * 33 + Math.sin(progress * 9) * 4);
      const y = handY - 21 - Math.round(progress * 24 + Math.sin(progress * 10) * 3);
      polygon("#e2dfb9", [[handX, handY], [x, y + 9], [x + 1, y + 10], [handX + 1, handY + 1]]);
      polygon("#df856c", [[x + 1, y - 8], [x + 10, y - 2], [x, y + 10], [x - 7, y + 1]]);
      polygon("#f3c97c", [[x + 1, y - 8], [x + 10, y - 2], [x, y + 2]]);
      for (let i = 1; i <= 5; i++) {
        const tail = Math.round(Math.sin(progress * 13 + i * .8) * i / 2);
        rect(x + tail - i, y + 8 + i * 3, i % 2 ? 3 : 2, 1, "#f4c68b");
      }
      break;
    }
    case "snowball": {
      const flight = Math.max(0, (progress - .3) / .43);
      const x = handX + 2 + Math.round(Math.min(flight, 1) * 35);
      const y = Math.round(handY - 3 - Math.sin(Math.min(flight, 1) * Math.PI) * 20
        + Math.min(flight, 1) * (floor - handY));
      if (flight < 1) {
        rect(x, y, 4, 3, "#f7f6e8");
        rect(x + 1, y - 1, 2, 1, "#f7f6e8");
      } else {
        for (const offset of [-2, -1, 1, 2]) rect(x + offset * (flight - .82) * 9,
          y - Math.round((flight - 1) * (Math.abs(offset) + 1) * 7), 2, 1, "#eaf2ec");
      }
      break;
    }
    case "book": {
      polygon("#82564a", [[handX - 6, handY - 3], [handX, handY - 1], [handX + 7, handY - 4],
        [handX + 6, handY + 2], [handX, handY + 4], [handX - 6, handY + 1]]);
      polygon("#f9e5ae", [[handX - 6, handY - 4], [handX, handY - 2], [handX + 7, handY - 5],
        [handX + 6, handY], [handX, handY + 3], [handX - 6, handY]]);
      const page = (progress - .42) / .30;
      if (page > 0 && page < 1) polygon("#fff3ca", [[handX, handY + 2],
        [handX + Math.round(6 - 12 * page), handY - 1 - Math.round(Math.sin(page * Math.PI) * 7)], [handX, handY - 3]]);
      break;
    }
    case "bubbles":
      rect(handX + 1, handY, 3, 2, "#dc8c86");
      for (let i = 0; i < 4; i++) {
        const phase = progress - i * .19;
        if (phase < 0) continue;
        const x = handX + 4 + Math.round(phase * 22 + Math.sin(phase * 6 + i) * 3);
        const y = handY - Math.round(phase * 33);
        const color = i % 2 ? "#d7abe6" : "#a8e3dd";
        rect(x - 1, y - 2, 3, 1, color);
        rect(x - 1, y + 2, 3, 1, color);
        rect(x - 2, y - 1, 1, 3, color);
        rect(x + 2, y - 1, 1, 3, color);
      }
      break;
    case "plane": {
      const flight = Math.max(0, (progress - .28) / .72);
      const x = handX + 1 + Math.round(flight * 100);
      const y = handY - 2 - Math.round(Math.sin(flight * Math.PI) * 16 + flight * 6);
      polygon("#f6edda", [[x - 4, y - 3], [x + 10, y], [x - 4, y + 4], [x - 1, y]]);
      rect(x - 1, y, 6, 1, "#aabfc3");
      break;
    }
    case "cup":
      rect(handX + 1, handY - 3, 5, 6, "#b96e58");
      rect(handX + 5, handY - 2, 2, 3, "#ddac88");
      rect(handX + 1, handY - 3, 5, 1, "#f3dfb7");
      for (let i = 0; i < 3; i++) {
        const drift = (progress * 12 + i * 4) % 12;
        rect(handX + 3 + Math.round(Math.sin(drift + i)), handY - 6 - Math.round(drift), 2, 1, "#ecf0e1ab");
      }
      break;
    case "camera":
      rect(handX - 1, handY - 3, 8, 6, "#304049");
      rect(handX + 4, handY - 2, 3, 4, "#86b8c2");
      if (progress > .54 && progress < .7) rect(handX + 6, handY - 3, 2, 2, "#f3d691");
      break;
    case "feed":
      for (let i = 0; i < 3; i++) {
        const x = handX + 7 + i * 8;
        const peck = Math.sin(progress * 22 + i * 1.5) > 0 ? 2 : 0;
        rect(x, floor - 4, 6, 3, "#687d89");
        rect(x - 1, floor - 6 + peck, 3, 3, "#8b9f98");
        rect(x - 2, floor - 4 + peck, 1, 1, "#ddbd8e");
        rect(x + 2, floor - 1, 1, 1, "#776f72");
      }
      rect(handX + 2, floor - 2, 3, 1, "#eee2ab");
      break;
    case "cat": {
      const approach = Math.max(0, .36 - progress) / .36;
      const leave = Math.max(0, progress - .72) / .28;
      const x = handX + 8 + Math.round(approach * 40 + leave * 28);
      pixelCat(rect, polygon, x, floor, progress * (approach || leave ? 64 : 6), "#c9804e");
      break;
    }
  }
}

function stroller(x, floor, frame, {coat, trim}, sex, rect, polygon) {
  rect(x - 11, floor - 1, 23, 2, "#354c4d73");
  polygon("#464c58", [[x - 9, floor - 8], [x + 10, floor - 8], [x + 8, floor - 6], [x - 7, floor - 6]]);
  polygon("#4b535f", [[x - 15, floor - 17], [x - 12, floor - 17], [x - 5, floor - 9], [x - 7, floor - 8]]);
  polygon(coat, [[x - 9, floor - 15], [x + 11, floor - 15], [x + 9, floor - 9], [x - 7, floor - 9]]);
  polygon(coat, [[x + 2, floor - 15], [x + 3, floor - 21], [x + 10, floor - 21],
    [x + 14, floor - 17], [x + 14, floor - 15]]);
  rect(x - 7, floor - 13, 17, 1, trim);
  rect(x - 6, floor - 11, 14, 1, trim);
  rect(x + 1, floor - 16, 4, 3, "#edb792");
  if (sex === "f") rect(x, floor - 17, 2, 4, "#4b4040");
  else rect(x + 1, floor - 17, 4, 1, "#4b4040");
  const spoke = Math.floor(frame / 100) % 2;
  for (const wheel of [x - 6, x + 8]) {
    rect(wheel - 2, floor - 5, 5, 5, "#283c45");
    rect(wheel - 1, floor - 4 + spoke, 3, 2, "#a1aeae");
  }
}

function walkSprite(person, x, floor, phase, outfit, weather, pushing, waving, action, rect, polygon) {
  const child = person.age < 13;
  const feminine = person.sex === "f";
  const {style, coat, trim, trousers} = outfit;
  const cold = weather.winter || winterStyles.includes(style);
  const height = Math.min(31, 16 + Math.round(person.age * 1.21));
  const width = child ? 4 : feminine ? 5 : 6;
  const walk = action ? 0 : Math.round(Math.sin(phase) * (child ? 2 : 3));
  const follow = Math.sin(phase) < 0;
  const lift = action ? 0 : Math.round(Math.abs(Math.cos(phase)) * 2);
  const petting = action?.kind === "cat" && action.progress > .30 && action.progress < .75;
  const y = floor - height + (petting ? 5 : Math.round(Math.abs(walk) / 3));
  const legs = height < 24 ? 5 : 8;
  const bodyBottom = floor - legs;
  const skin = "#edb792";
  const hair = person.age >= 62 ? "#ddd8cb" : "#4b4040";
  const front = x + walk, rear = x - walk;
  rect(x - width - 2, floor - 1, (width + 2) * 2, 2, "#354c4d73");
  polygon(trousers, [[x - 3, bodyBottom - 1], [x, bodyBottom - 1], [rear - 1, floor - 1 - lift * Number(follow)],
    [rear - 4, floor - 1 - lift * Number(follow)]]);
  polygon(trousers, [[x, bodyBottom - 1], [x + 3, bodyBottom - 1], [front + 4, floor - 1 - lift * Number(!follow)],
    [front + 1, floor - 1 - lift * Number(!follow)]]);
  rect(rear - 4, floor - 2 - lift * Number(follow), 5, 2, "#283643");
  rect(front, floor - 2 - lift * Number(!follow), 5, 2, "#283643");
  rect(x - 3, y + Number(!feminine), 7, 5, cold ? coat : hair);
  rect(x - 2, y + 4, 6, 4, skin);
  if (feminine) {
    rect(x - 4, y + 2, 2, 9, hair);
    rect(x + 4, y + 2, 2, 6, hair);
    polygon(coat, [[x - width + 1, y + 8], [x + width - 1, y + 8],
      [x + width + 1, bodyBottom + 1], [x - width - 1, bodyBottom + 1]]);
  } else {
    rect(x - width, y + 8, width * 2, bodyBottom - y - 7, coat);
  }
  if (cold) rect(x - 4, y + 3, 9, 2, trim);
  const umbrella = weather.rain && (style === "raincoat" || style === "trench") && !pushing;
  const raised = umbrella || waving;
  const sleeveEnd = pushing ? x + 9 : x + width + (raised || action ? 4 : Math.max(0, walk));
  const handY = pushing ? floor - 17 : petting ? Math.min(y + 17, floor - 9) : action ? y + gestureHandPositions[action.kind]
    : raised ? y + (umbrella ? 5 : 1 + lift) : y + 16;
  polygon(coat, [[x + width - 2, y + 9], [x + width, y + 8], [sleeveEnd + 1, handY], [sleeveEnd - 1, handY + 2]]);
  rect(sleeveEnd, handY, 2, 2, skin);

  switch (style) {
    case "sport":
      rect(x - width, y + 12, width * 2, 2, trim);
      break;
    case "smart":
      rect(x, y + 8, 1, 6, trim);
      break;
    case "outdoor":
      rect(x - width + 2, y + 11, 4, 4, trim);
      break;
    case "bright":
      rect(x - 1, y + 12, 3, 3, trim);
      break;
    case "denim":
      rect(x - width + 1, y + 11, 3, 2, trim);
      rect(x + 1, y + 11, 3, 2, trim);
      rect(x, y + 9, 1, 7, "#345269");
      break;
    case "hoodie":
      rect(x - width - 1, y + 5, 3, 7, coat);
      rect(x - 1, y + 10, 1, 4, trim);
      rect(x + 2, y + 10, 1, 4, trim);
      break;
    case "school":
      rect(x - width - 3, y + 9, 4, 8, "#9e674b");
      polygon(trim, [[x - 2, y + 8], [x + 3, y + 8], [x, y + 12]]);
      break;
    case "workwear":
      rect(x - 3, y + 9, 7, Math.max(5, bodyBottom - y - 9), trim);
      rect(x, y + 12, 3, 2, "#d7b891");
      break;
    case "raincoat":
      polygon(coat, [[x - 5, y + 5], [x - 3, y - 2], [x + 3, y - 2], [x + 6, y + 4], [x + 3, y + 6], [x - 3, y + 3]]);
      rect(x, y + 9, 1, 6, trim);
      break;
    case "winter":
      rect(x - 4, y - 2, 9, 4, coat);
      rect(x, y - 4, 3, 2, trim);
      polygon(trim, [[x - 3, y + 9], [x - 1, y + 9], [x - 5 - lift, y + 16], [x - 7 - lift, y + 15]]);
      break;
    case "summer":
      rect(x - width, y + 11, width * 2, 2, trim);
      rect(x - width, y + 14, width * 2, 1, trim);
      break;
    case "festive":
      polygon(trim, [[x - 3, y + 9], [x + 4, y + 12], [x + 4, y + 9], [x - 3, y + 12]]);
      rect(x, y + 14, 1, 2, trim);
      break;
    case "parka":
      polygon(trim, [[x - 5, y + 4], [x - 3, y - 2], [x + 4, y - 2], [x + 6, y + 4], [x + 4, y + 7], [x - 4, y + 7]]);
      rect(x - 2, y + 3, 5, 4, skin);
      rect(x, y + 11, 1, 7, trim);
      rect(x - 4, y + 15, 3, 2, "#48534b");
      rect(x + 2, y + 15, 3, 2, "#48534b");
      break;
    case "duffle":
      rect(x - width, y + 11, width * 2, bodyBottom - y - 9, coat);
      for (const button of [y + 12, y + 15, y + 18]) rect(x - 2, button, 4, 1, trim);
      rect(x - 4, bodyBottom - 2, 3, 1, "#594f53");
      break;
    case "sherpa":
      rect(x - 4, y - 2, 9, 3, trim);
      rect(x + 1, y - 4, 2, 2, coat);
      rect(x - width, y + 12, width * 2, 2, trim);
      rect(sleeveEnd - 1, handY - 2, 3, 2, trim);
      break;
    case "poncho":
      polygon(coat, [[x - 6, y + 9], [x - 3, y + 7], [x + 4, y + 7], [x + 8, bodyBottom], [x - 8, bodyBottom]]);
      rect(x - 4, y, 9, 2, coat);
      rect(x - 6, bodyBottom - 2, 12, 1, trim);
      break;
    case "trench":
      polygon(trim, [[x - 4, y + 8], [x + 4, y + 8], [x, y + 13]]);
      rect(x - width, bodyBottom - 3, width * 2, 1, trim);
      rect(x + 1, bodyBottom - 4, 2, 3, "#695750");
      break;
    case "shell":
      rect(x - 4, y + 2, 7, 3, coat);
      rect(x - width, y + 12, width * 2, 1, trim);
      rect(x + 1, y + 10, 1, 8, trim);
      break;
    case "cardigan":
      rect(x, y + 9, 1, bodyBottom - y - 9, trim);
      rect(x - 4, y + 14, 3, 3, trim);
      rect(x + 2, y + 14, 3, 3, trim);
      break;
    case "anorak":
      rect(x - 3, y + 10, 6, 2, trim);
      rect(x - 3, bodyBottom - 4, 6, 3, "#67654f");
      break;
    case "varsity":
      rect(x - width, y + 9, 2, 6, trim);
      rect(x + width - 2, y + 9, 2, 6, trim);
      rect(x - width, bodyBottom - 2, width * 2, 1, trim);
      rect(x + 1, y + 11, 2, 2, "#d7a36e");
      break;
    case "linen":
      rect(x - 1, y + 9, 2, 3, trim);
      rect(x - width + 2, y + 12, 1, bodyBottom - y - 12, trim);
      break;
    case "polo":
      polygon(trim, [[x - 3, y + 8], [x + 3, y + 8], [x + 1, y + 12], [x - 1, y + 12]]);
      rect(x + 2, y + 14, 2, 1, trim);
      break;
    case "sailor":
      for (let stripe = y + 10; stripe < bodyBottom; stripe += 3) rect(x - width, stripe, width * 2, 1, trim);
      break;
  }
  if (umbrella) {
    rect(sleeveEnd, y - 8, 1, 14, "#3c5562");
    polygon(trim, [[sleeveEnd - 10, y - 6], [sleeveEnd - 5, y - 11], [sleeveEnd + 4, y - 11],
      [sleeveEnd + 10, y - 6]]);
  }
  if (cold) rect(x - width, y + 8, width * 2 + 1, 2, trim);
  if (action) drawGesture(rect, polygon, action, sleeveEnd, handY, floor);
  return y - (umbrella ? 11 : cold ? 5 : 2);
}

function outfitChoices(styles) {
  return styles.flatMap((style) => wardrobes[style].colors.map((coat, index) => ({
    style, coat, trim: wardrobes[style].trim,
    trousers: style === "smart" || style === "festive" ? "#283849"
      : trouserColors[(style.charCodeAt(0) + index) % trouserColors.length],
  })));
}

function sceneOutfits(people, scene, weather, chosenOutfit, salt) {
  const season = weather.winter ? "winter" : weather.rain ? "rain" : weather.summer || scene.kind === "beach" ? "summer"
    : weather.autumn ? "autumn" : "mild";
  const pool = outfitChoices(seasonalStyles[season]);
  const relatives = people.filter((person) => person.role !== "hero");
  const hero = people.find((person) => person.role === "hero");
  const used = new Set();
  const usedStyles = new Set();
  const usedColors = new Set();
  const outfits = new Map();
  for (const [index, person] of [...relatives, hero].entries()) {
    const manual = person === hero && Object.hasOwn(wardrobes, chosenOutfit);
    const candidates = manual ? outfitChoices([chosenOutfit]) : pool.filter(({style}) =>
      style !== "school" || (person.age >= 7 && person.age < 17));
    const start = Math.floor(cityNoise(salt, 220 + index * 17 + person.age * 7) * candidates.length);
    const ordered = [...candidates.slice(start), ...candidates.slice(0, start)];
    const fresh = ordered.filter(({style, coat}) => !used.has(style + coat));
    const outfit = fresh.find(({style, coat}) => !usedStyles.has(style) && !usedColors.has(coat))
      || fresh.find(({coat}) => !usedColors.has(coat)) || fresh[0] || ordered[0];
    used.add(outfit.style + outfit.coat);
    usedStyles.add(outfit.style);
    usedColors.add(outfit.coat);
    outfits.set(person, outfit);
  }
  return outfits;
}

function drawHeroCrystal(rect, polygon, x, head, frame) {
  const y = head - 22 + Math.round(Math.sin(frame / 420) * 2);
  polygon("#255249", [[x, y], [x + 6, y + 8], [x + 4, y + 12], [x, y + 18], [x - 5, y + 11], [x - 6, y + 8]]);
  polygon("#79eaa0", [[x, y + 2], [x - 4, y + 8], [x, y + 10]]);
  polygon("#43b974", [[x, y + 2], [x + 4, y + 8], [x, y + 10]]);
  polygon("#4eb67c", [[x - 4, y + 8], [x, y + 16], [x, y + 10]]);
  polygon("#277d60", [[x + 4, y + 8], [x, y + 16], [x, y + 10]]);
  rect(x - 2, y + 6, 1, 2, "#e2f9ba");
}

function drawPeople(rect, polygon, age, frame, family, scene, weather, chosenOutfit, heroSex, salt, still) {
  const people = [{role: "hero", age, sex: heroSex}, ...family.companions];
  const infantIndex = people.findIndex((person) => person.age < 2);
  const guardian = people.find((person) => person.age >= 16);
  if (infantIndex !== -1 && guardian) {
    const [infant] = people.splice(infantIndex, 1);
    people.splice(people.indexOf(guardian) + 1, 0, infant);
  }
  const center = 210 + Math.round(Math.sin(frame / 2250) * 12);
  const spacing = people.length > 4 ? 23 : 27;
  const outfits = sceneOutfits(people, scene, weather, chosenOutfit, salt);
  let crystal;
  for (const [index, person] of people.entries()) {
    const x = Math.round(center + (index - (people.length - 1) / 2) * spacing);
    const outfit = outfits.get(person);
    let head = 148;
    if (person.age < 2) {
      stroller(x, 169, frame, outfit, person.sex, rect, polygon);
    } else {
      const pushing = people[index + 1]?.age < 2;
      const stride = person.age >= 68 ? 124 : person.age < 13 ? 87 : 98;
      const phase = frame / stride + index * .9;
      const beat = (frame + index * 280) % 8700;
      const action = pushing ? null : characterAction(person, index, frame, salt, weather, still);
      const skip = !action && !pushing && person.age < 12 && frame > 0 && beat > 3700 && beat < 4550
        ? Math.round(Math.abs(Math.sin(phase)) * 4) : 0;
      const wave = !pushing && person.role === "hero" && frame > 0 && beat > 5650 && beat < 6550;
      const jump = action?.kind === "rope" ? ropeJump(action.progress) : skip;
      head = walkSprite(person, x, 169 - jump, phase, outfit, weather, pushing, wave, action, rect, polygon);
      if (weather.rain && skip) {
        rect(x - 3 - skip, 166 - skip, 2, 1, "#c0dfdf");
        rect(x + 4 + skip, 165 - skip, 2, 1, "#a3cbce");
      }
    }
    if (person.role === "hero") crystal = {x, head};
  }
  drawHeroCrystal(rect, polygon, crystal.x, crystal.head, frame);
}

function drawRelief(polygon, scene, winter) {
  const amplitude = {plain: 0, hills: 19, mountain: 43}[scene.ground] ?? 0;
  for (const [index, shade] of (winter ? ["#8ea7b2", "#718d99"] : ["#779797", "#577f79"]).entries()) {
    const baseline = 91 + index * 13;
    const peaks = Array.from({length: 13}, (_, i) => {
      const shape = (scene.salt >>> ((i + index) % 16)) % 11 / 11;
      return [i * 35, Math.round(baseline - shape * amplitude * (index ? .63 : 1))];
    });
    polygon(shade, [...peaks, [420, 136], [0, 136]]);
    if (winter && scene.ground === "mountain" && index === 0) {
      for (let i = 1; i < peaks.length - 1; i++) {
        const [x, y] = peaks[i];
        if (y + 8 < Math.min(peaks[i - 1][1], peaks[i + 1][1])) {
          polygon("#dae3e2", [[x, y], [x + 11, y + 10], [x + 3, y + 13], [x - 10, y + 11]]);
        }
      }
    }
  }
  if (scene.district === "cliffs") {
    polygon("#788480", [[0, 110], [0, 54], [33, 36], [60, 61], [83, 46], [110, 70], [129, 83], [158, 106]]);
    polygon("#9ba097", [[0, 60], [32, 39], [61, 62], [46, 73], [79, 70], [83, 48], [108, 71], [117, 83], [73, 98], [0, 103]]);
    polygon("#617b77", [[293, 111], [330, 88], [345, 67], [376, 61], [396, 71], [420, 63], [420, 113]]);
  }
}

function drawCoast(rect, polygon, frame, salt) {
  rect(0, 98, 420, 57, "#469aaf");
  polygon("#70b8bd", [[0, 126], [112, 120], [209, 122], [308, 127], [420, 120], [420, 158], [0, 158]]);
  polygon("#e5cd9a", [[0, 148], [92, 136], [196, 137], [305, 144], [420, 135], [420, 172], [0, 172]]);
  polygon("#f5e9ce", [[0, 146], [92, 134], [196, 135], [305, 142], [420, 133], [420, 136], [305, 145], [196, 138], [92, 137], [0, 149]]);
  for (let i = 0; i < 13; i++) {
    rect((i * 87 + salt % 17 + Math.floor(frame / 112)) % 410, 106 + i * 2, 7 + i % 4 * 5, 1, "#cce8d7a6");
  }
  const sail = (salt % 200 + Math.floor(frame / 108)) % 450 - 15;
  polygon("#f1e5cc", [[sail, 115], [sail + 8, 100], [sail + 11, 115]]);
  polygon("#566775", [[sail - 3, 116], [sail + 17, 116], [sail + 12, 120], [sail + 1, 120]]);
  rect(sail - 14, 120, 13, 1, "#dbeddaa3");
  for (const [x, y, shade] of [[47, 153, "#d97c76"], [109, 149, "#72a7a2"], [306, 154, "#e79875"], [365, 150, "#d36d64"]]) {
    rect(x, y - 20, 2, 22, "#937b65");
    polygon(shade, [[x - 17, y - 13], [x - 8, y - 22], [x + 10, y - 22], [x + 19, y - 13]]);
    polygon("#f4ddb0", [[x - 5, y - 13], [x - 2, y - 22], [x + 3, y - 22], [x + 8, y - 13]]);
  }
}

function drawWater(rect, polygon, scene, frame, winter) {
  const start = scene.kind === "lake" ? 95 : 108;
  rect(0, start, 420, 45, winter ? "#839dab" : scene.kind === "lake" ? "#568b9e" : "#70a3ad");
  for (const [i, x] of [15, 67, 104, 164, 224, 280, 342, 387].entries()) {
    rect(x + Math.floor(frame / 148) % 14, start + 5 + i * 4, 16 + i % 3 * 6, 1, "#d2e2dba3");
  }
  if (scene.kind === "lake") {
    const boat = 123 + Math.floor(frame / 83) % 145;
    polygon("#c58c6d", [[boat - 11, 125], [boat + 13, 125], [boat + 7, 130], [boat - 7, 130]]);
    polygon("#f1dbc4", [[boat, 111], [boat, 124], [boat + 10, 124]]);
  }
  if (scene.kind === "harbor" && !["lighthouse", "fishing-quay", "sailing-bank"].includes(scene.district)) {
    for (const x of [56, 100, 321, 358]) {
      rect(x, 86, 3, 38, "#4e6068");
      rect(x - 7, 120, 17, 4, "#4e6068");
      rect(x, 86, 22, 3, "#5e6c73");
      rect(x + 18, 88, 1, 12, "#555d66");
    }
    const ship = 146 + Math.floor(frame / 124) % 61;
    polygon("#515e6b", [[ship, 120], [ship + 54, 120], [ship + 46, 127], [ship + 11, 127]]);
    rect(ship + 12, 112, 27, 8, "#c1c0aa");
    rect(ship + 25, 107, 4, 5, "#b57b64");
  }
}

function drawSkyline(rect, polygon, scene, baseline, winter, late) {
  const count = [5, 8, 12, 19][scene.density];
  const spacing = 420 / count;
  const lowRise = ["pier", "timber", "terraces", "oldtown", "stone-fort", "lighthouse"].includes(scene.district);
  const heightScale = lowRise ? .55 : scene.landmark === "petersburg" ? .64 : scene.kind === "beach" ? .8 : 1;
  for (let index = 0; index < count; index++) {
    if (scene.district === "cliffs" && index < 6) continue;
    const shape = cityNoise(scene.salt, index);
    const x = Math.round(index * spacing + shape * spacing * .37);
    const width = Math.round(spacing * (.39 + (1 - shape) * .65));
    const variation = cityNoise(scene.salt, index + 75) * (15 + scene.density * 10);
    const height = Math.round((11 + scene.density * 6 + variation) * heightScale);
    const y = baseline - height;
    const color = winter ? "#839ca7" : late ? "#6c7b84" : "#718d89";
    rect(x, y, width, height, color);
    if (shape < .38 && scene.density <= 1) {
      polygon("#617e7b", [[x - 2, y], [x + width / 2, y - 8], [x + width + 2, y]]);
    } else {
      rect(x + 2, y - 3, width - 4, 3, color);
    }
    if (scene.density > 0) {
      for (let row = y + 6; row < baseline - 3; row += 7) {
        rect(x + 3, row, width - 6, 2, late && shape < .55 ? "#b9a585" : "#9bafaa");
      }
    }
  }
}

function drawLandmark(rect, polygon, scene, late) {
  const glass = late ? "#7893ab" : "#548795";
  const highlight = late ? "#e2c49a" : "#a9c4c2";
  if (scene.landmark === "petersburg") {
    polygon("#4c7785", [[312, 110], [317, 74], [324, 47], [334, 21], [337, 57], [343, 110]]);
    polygon(highlight, [[328, 108], [332, 65], [334, 26], [338, 76], [338, 108]]);
    rect(334, 15, 1, 10, glass);
    for (let y = 50; y < 108; y += 8) rect(323, y, 11, 1, "#8baba9");
  }
  if (scene.landmark === "kazan") {
    const wall = "#e3d4b8";
    rect(208, 84, 62, 28, wall);
    polygon("#699d9e", [[211, 86], [223, 76], [232, 66], [241, 76], [259, 86]]);
    for (const x of [210, 260]) {
      rect(x, 66, 7, 46, wall);
      polygon("#649596", [[x - 2, 67], [x + 3, 49], [x + 9, 67]]);
    }
  }
}

function drawMoscowCity(rect, polygon, night) {
  const glass = night ? "#526e8b" : "#6896a8";
  const side = night ? "#374e6c" : "#456e85";
  const windows = night ? "#e0bf8e" : "#b9d6d8";

  polygon(glass, [[18, 120], [26, 36], [34, 26], [51, 30], [60, 120]]);
  polygon(side, [[43, 120], [43, 31], [51, 30], [60, 120]]);
  polygon("#99bdc9", [[26, 36], [34, 26], [51, 30], [43, 33]]);
  for (let row = 42; row < 116; row += 6) {
    const left = 27 - Math.floor((row - 36) / 12);
    rect(left, row, 40 - left, 1, windows);
    rect(47 + Math.floor((row - 36) / 25), row + 1, 4, 1, "#8ba9b7");
  }

  // A twisting glass façade gives the second tower a different silhouette.
  const profile = [[77, 49, 22], [83, 60, 23], [82, 72, 24], [73, 87, 30], [70, 100, 32], [76, 120, 31]];
  const left = profile.map(([x, y]) => [x, y]);
  const right = profile.slice().reverse().map(([x, y, width]) => [x + width, y + 3]);
  polygon(glass, [...left, ...right]);
  for (let index = 1; index < profile.length; index++) {
    const [x, y, width] = profile[index - 1];
    const [nx, ny, nextWidth] = profile[index];
    const edge = index % 2 ? 8 : 14;
    polygon(side, [[x + edge, y + 1], [x + width, y + 3], [nx + nextWidth, ny + 3], [nx + edge, ny + 1]]);
    polygon(windows, [[x, y], [x + width, y + 3], [x + width, y + 5], [x + 1, y + 2]]);
  }
}

function drawMoscowUniversity(rect, polygon, weather) {
  const stone = weather.night ? "#b6a892" : "#d5c8a9";
  const shadow = weather.night ? "#8b8275" : "#b4a286";
  const roof = weather.winter ? "#e0e5df" : "#8e8674";
  const windows = weather.late ? "#efd194" : "#768484";
  const wings = [[289, 95, 33], [310, 81, 23], [323, 70, 16], [333, 56, 31],
    [360, 70, 17], [372, 81, 22], [385, 95, 31]];
  for (const [x, y, width] of wings) {
    rect(x, y, width, 123 - y, stone);
    rect(x + width - 4, y, 4, 123 - y, shadow);
    rect(x - 2, y, width + 4, 3, roof);
    for (let row = y + 8; row < 119; row += 8) {
      for (let column = x + 5; column < x + width - 4; column += 7) rect(column, row, 2, 4, windows);
    }
  }
  rect(340, 48, 17, 9, stone);
  rect(344, 41, 9, 8, shadow);
  polygon("#b1a27f", [[345, 42], [348, 26], [351, 26], [353, 42]]);
  rect(348, 19, 1, 9, "#e2c67f");
  rect(346, 20, 5, 1, "#e2c67f");
  rect(344, 111, 10, 12, shadow);
  rect(286, 121, 132, 4, shadow);
}

function drawRedSquare(rect, polygon, weather) {
  const brick = weather.night ? "#9f5048" : "#af5a4f";
  const shade = weather.night ? "#603945" : "#81473f";
  const trim = weather.late ? "#f1cca0" : "#ead2af";

  rect(111, 110, 174, 22, brick);
  rect(111, 125, 174, 7, shade);
  for (let x = 111; x < 285; x += 8) {
    polygon(brick, [[x, 112], [x, 106], [x + 3, 108], [x + 6, 106], [x + 6, 112]]);
  }
  for (let x = 115; x < 284; x += 15) rect(x, 119, 7, 1, shade);

  rect(244, 79, 24, 53, brick);
  rect(264, 79, 4, 53, shade);
  rect(243, 82, 26, 2, trim);
  polygon("#3e625c", [[242, 79], [249, 70], [256, 54], [263, 70], [270, 79]]);
  rect(255, 51, 2, 7, "#b76656");
  rect(253, 52, 6, 2, "#d08366");
  rect(251, 89, 10, 9, "#775c51");
  rect(253, 88, 6, 11, "#775c51");
  rect(253, 90, 6, 7, trim);
  rect(256, 91, 1, 4, shade);
  rect(256, 94, 2, 1, shade);
  rect(253, 117, 7, 15, shade);

  // The patterned domes and contrasting masonry suggest St Basil's Cathedral.
  const domes = [
    [153, 91, 12, "#578578"], [169, 77, 15, "#ce8d61"], [186, 65, 18, "#789087"],
    [204, 78, 16, "#b35a65"], [221, 94, 12, "#d5a361"],
  ];
  for (const [x, y, width, color] of domes) {
    const half = Math.floor(width / 2);
    rect(x - half + 2, y + 4, width - 4, 132 - y - 4, brick);
    rect(x - half + 1, y + 11, width - 2, 2, trim);
    rect(x - 1, y + 18, 3, 9, shade);
    polygon(color, [[x - half, y + 4], [x - half + 2, y - 2], [x - 2, y - 6],
      [x, y - 11], [x + 3, y - 6], [x + half - 1, y - 2], [x + half, y + 4]]);
    polygon(trim, [[x - 2, y - 6], [x, y - 9], [x + 1, y + 4], [x - 2, y + 4]]);
    rect(x - 1, y - 14, 2, 4, trim);
  }
  rect(143, 127, 88, 5, shade);
  rect(181, 117, 9, 15, trim);
  rect(183, 121, 5, 11, shade);
}

const moscowCars = [
  {offset: 118, direction: 1, colors: ["#bb503d", "#f28b60", "#793d40"]},
  {offset: 306, direction: 1, colors: ["#428d92", "#80c3bb", "#30576a"]},
  {offset: 141, direction: -1, colors: ["#505a70", "#949eb3", "#31394e"], suv: true},
];

function drawMoscowCar(rect, polygon, frame, car, late) {
  const {offset, direction, colors: [paint, highlight, shadow], suv} = car;
  const distance = Math.floor(frame / (suv ? 26 : 18) + offset) % 504;
  const x = direction === 1 ? distance - 42 : 462 - distance;
  const y = suv ? 158 : 147;
  const width = suv ? 35 : 38;
  const side = (dx) => x + dx * direction;
  const strip = (dx, dy, w, h, color) => rect(Math.min(side(dx), side(dx + w)), y + dy, w, h, color);
  const shape = (color, points) => polygon(color, points.map(([dx, dy]) => [side(dx), y + dy]));

  strip(1, 1, width, 2, "#232b36a6");
  if (late) {
    shape("#f5da9140", [[width - 2, -5], [width + 11, -5], [width + 19, 2], [width - 2, 1]]);
  }
  if (suv) {
    shape(paint, [[0, 0], [0, -8], [5, -12], [22, -12], [28, -7], [34, -7], [35, 0]]);
    shape("#a4bcc8", [[5, -10], [21, -10], [25, -7], [5, -7]]);
    strip(11, -10, 1, 4, shadow);
    strip(19, -10, 1, 4, shadow);
    strip(6, -14, 16, 1, highlight);
  } else {
    shape(paint, [[0, 0], [0, -5], [10, -6], [16, -10], [24, -10], [29, -6], [36, -5], [38, -2], [37, 0]]);
    shape("#a4bcc8", [[13, -6], [17, -9], [23, -9], [27, -6]]);
    strip(2, -7, 6, 1, highlight);
    strip(3, -6, 1, 2, shadow);
  }
  strip(3, -5, width - 8, 1, highlight);
  strip(2, -2, width - 4, 2, shadow);
  strip(0, -4, 3, 2, late ? "#ff8d79" : "#d66a60");
  strip(width - 4, -4, 4, 2, late ? "#fff3c2" : "#ece6c7");
  for (const wheel of [6, width - 12]) {
    strip(wheel, -2, 6, 4, "#27303c");
    strip(wheel + 1, -3, 4, 6, "#27303c");
    strip(wheel + 2, -1, 2, 2, "#abb7c1");
  }
}

function drawMoscowSkyline(rect, polygon, frame, weather) {
  const wall = weather.night ? "#526579" : "#829596";
  const shade = weather.night ? "#44576c" : "#708889";
  const roof = weather.winter ? "#bbc9cd" : shade;
  const blocks = [[0, 76, 19], [57, 81, 24], [104, 69, 23], [132, 85, 24],
    [214, 83, 23], [238, 72, 18], [266, 87, 27], [367, 79, 27], [394, 68, 23]];
  for (const [index, [x, y, width]] of blocks.entries()) {
    rect(x, y, width, 120 - y, wall);
    rect(x + width - 4, y, 4, 120 - y, shade);
    if (index % 3 === 1) {
      polygon(roof, [[x - 2, y], [x + 6, y - 5], [x + width - 6, y - 5], [x + width + 1, y]]);
    } else {
      rect(x + 3, y - 4, width - 9, 4, roof);
    }
    for (let row = y + 6; row < 118; row += 7) {
      for (let col = x + 4; col < x + width - 5; col += 6) {
        const lit = weather.late && (row + col * 2 + index) % 5 < 2;
        rect(col, row, 2, 3, lit ? "#c9aa80" : shade);
      }
    }
  }

  const tower = weather.night ? "#7d8c9b" : "#a3aeae";
  polygon(tower, [[271, 118], [276, 59], [281, 59], [287, 118]]);
  rect(273, 57, 11, 3, tower);
  rect(275, 53, 7, 4, shade);
  rect(277, 39, 3, 15, tower);
  rect(278, 27, 1, 12, tower);
  rect(277, 28, 3, 2, weather.late && frame % 2800 < 1150 ? "#db927d" : "#a17672");
}

function drawMoscowPromenade(rect, polygon, frame, weather) {
  const iron = weather.night ? "#3c4e59" : "#596b6b";
  const canopy = weather.night ? "#466560" : weather.autumn ? "#ba895b" : "#567e69";
  for (const [x, y, size] of [[15, 133, 8], [56, 133, 10], [97, 133, 7], [295, 134, 8], [321, 133, 9], [386, 134, 9], [411, 133, 7]]) {
    rect(x, y - 12, 2, 13, "#776c5e");
    const sway = Math.round(Math.sin(frame / 970 + x * .043));
    polygon(weather.winter ? "#8ba6a0" : canopy,
      [[x - size, y - 6], [x - size + 2, y - 14], [x + sway, y - 19],
        [x + size - 2, y - 14], [x + size + 1, y - 6], [x + 4, y - 4], [x - 4, y - 4]]);
    if (weather.winter) rect(x - size + 3 + sway, y - 15, size + 1, 2, "#d6e4df");
  }

  for (const x of [34, 115, 282, 366]) {
    rect(x - 3, 134, 7, 2, iron);
    rect(x, 115, 1, 19, iron);
    rect(x - 4, 115, 9, 1, iron);
    for (const dx of [-4, 2]) {
      rect(x + dx, 113, 3, 3, weather.late ? "#f3ce94" : "#c6ae91");
      rect(x + dx, 112, 3, 1, iron);
      if (weather.late) rect(x + dx - 1, 113, 5, 4, "#dfb57c41");
    }
  }
  for (const x of [69, 302, 393]) {
    rect(x + 1, 132, 2, 4, iron);
    rect(x + 13, 132, 2, 4, iron);
    rect(x, 129, 16, 2, weather.winter ? "#c6cdca" : "#98765a");
    rect(x, 132, 16, 2, "#825f4c");
  }
}

function drawMoscow(rect, polygon, frame, weather) {
  const stone = weather.winter ? "#cad4d4" : weather.rain ? "#8c8586" : "#aca09a";
  const seams = weather.winter ? "#a8b9bb" : "#897e7c";
  rect(0, 120, 420, 52, stone);
  drawMoscowSkyline(rect, polygon, frame, weather);
  drawMoscowCity(rect, polygon, weather.night);
  drawMoscowUniversity(rect, polygon, weather);
  drawRedSquare(rect, polygon, weather);

  polygon(stone, [[0, 131], [420, 131], [420, 172], [0, 172]]);
  for (const y of [135, 141, 149, 159, 171]) rect(0, y, 420, 1, seams);
  for (let x = -90; x <= 510; x += 27) {
    const horizon = Math.round(210 + (x - 210) * .63);
    polygon(seams, [[horizon, 131], [horizon + 1, 131], [x + 1, 172], [x, 172]]);
  }

  const asphalt = weather.night ? "#414855" : weather.rain ? "#59646c" : "#606b71";
  const curb = weather.winter ? "#dfebe8" : weather.night ? "#898b95" : "#c4c2b8";
  rect(0, 137, 420, 26, asphalt);
  rect(0, 136, 420, 1, curb);
  rect(0, 162, 420, 1, curb);
  for (let x = 7; x < 420; x += 32) rect(x, 151, 17, 1, curb);
  drawMoscowPromenade(rect, polygon, frame, weather);
  for (const car of moscowCars) drawMoscowCar(rect, polygon, frame, car, weather.late);
}

function drawBridges(rect, polygon, scene) {
  if (scene.landmark === "petersburg") {
    rect(9, 119, 139, 4, "#5e625f");
    for (const x of [18, 58, 98, 135]) rect(x, 122, 4, 8, "#5e625f");
    rect(172, 124, 60, 5, "#615d57");
    rect(290, 124, 116, 5, "#615d57");
    polygon("#625b53", [[224, 128], [225, 122], [250, 103], [254, 107], [237, 126]]);
    polygon("#625b53", [[282, 107], [286, 103], [307, 122], [307, 128], [296, 126]]);
    for (const x of [224, 300, 368]) rect(x, 127, 6, 10, "#615d57");
    return;
  }
  if (scene.landmark === "vladivostok") {
    rect(40, 118, 333, 4, "#68757a");
    for (const x of [111, 295]) {
      polygon("#a9b4b3", [[x - 5, 134], [x + 1, 67], [x + 4, 67], [x + 12, 134], [x + 7, 134], [x + 2, 84], [x, 134]]);
      for (const distance of [15, 28, 43, 59]) {
        for (const side of [-1, 1]) {
          polygon("#9daaad", [[x + 2, 75], [x + 3, 75], [x + side * distance + 1, 119], [x + side * distance, 119]]);
        }
      }
    }
    return;
  }
  if ((scene.kind === "river" || scene.kind === "delta")
    && !["timber", "terraces", "oldtown", "metro-bridge", "sailing-bank", "works", "stone-fort", "riverport", "spillway"].includes(scene.district)) {
    const start = 98 + scene.salt % 40;
    const end = 286 + scene.salt % 48;
    polygon("#655f59", [[start, 127], [start, 121], [start + 55, 112], [end - 45, 112],
      [end, 121], [end, 127], [end - 49, 118], [start + 57, 118]]);
    rect(start + 42, 121, 5, 14, "#655f59");
    rect(end - 37, 121, 5, 14, "#655f59");
  }
}

function drawArcticPort(rect, polygon, frame, winter) {
  const pier = winter ? "#a7b6be" : "#7a8a8e";
  rect(228, 108, 192, 8, pier);
  for (const x of [244, 274, 344, 386]) rect(x, 114, 4, 17, "#526771");
  for (const [x, y, reach] of [[267, 60, 37], [347, 52, 46]]) {
    rect(x - 2, y + 3, 5, 110 - y, "#4e626d");
    polygon("#8e9b9d", [[x - 1, y + 3], [x + reach, y - 11], [x + reach + 2, y - 6], [x + 2, y + 9]]);
    rect(x + reach, y - 6, 1, 25, "#556976");
    rect(x + reach - 2, y + 18, 5, 2, "#d2b47e");
    rect(x - 5, y + 4, 11, 7, "#a68e68");
  }
  const ship = 50 + Math.round(Math.sin(frame / 1500) * 5);
  polygon("#394e61", [[ship, 116], [ship + 157, 116], [ship + 142, 132], [ship + 23, 132], [ship + 10, 126]]);
  polygon("#ac6456", [[ship + 12, 125], [ship + 148, 125], [ship + 142, 132], [ship + 23, 132]]);
  rect(ship + 27, 105, 101, 11, "#dbd6bd");
  rect(ship + 68, 91, 44, 14, "#e4dec6");
  rect(ship + 31, 92, 11, 13, "#c58b55");
  rect(ship + 31, 92, 11, 3, "#536670");
  rect(ship + 91, 78, 2, 13, "#65757a");
  rect(ship + 86, 81, 14, 1, "#65757a");
  for (let x = ship + 73; x < ship + 108; x += 7) rect(x, 96, 5, 4, "#526f7e");
  for (let x = ship + 32; x < ship + 124; x += 11) rect(x, 109, 4, 3, "#77929a");
  rect(ship - 14, 132, 30, 1, "#dae5df");
}

function drawTimberHouses(rect, polygon, scene, winter) {
  polygon(winter ? "#b3c6c2" : "#73896b", [[0, 110], [106, 107], [232, 109], [420, 108], [420, 123], [0, 123]]);
  for (const [index, [x, y, width]] of [[20, 79, 76], [120, 71, 97], [258, 83, 70], [342, 75, 72]].entries()) {
    const mid = x + Math.floor(width / 2);
    const eaves = winter ? "#dce8e5" : "#375c59";
    const trim = index % 2 ? "#e5e1c7" : "#9abdad";
    rect(x, y, width, 121 - y, scene.walls[index % scene.walls.length]);
    polygon("#3d595a", [[x - 5, y], [mid, y - 24], [x + width + 6, y]]);
    polygon(eaves, [[x - 5, y], [mid, y - 27], [x + width + 6, y], [x + width - 1, y], [mid, y - 22], [x, y]]);
    rect(mid - 6, y - 14, 12, 13, trim);
    rect(mid - 3, y - 11, 6, 8, "#486d77");
    for (let beam = y + 5; beam < 119; beam += 7) rect(x + 2, beam, width - 4, 1, "#4d646665");
    rect(x + 1, y + 1, width - 2, 3, trim);
    for (let window = x + 9; window + 15 < x + width; window += 24) {
      rect(window, y + 13, 15, 23, trim);
      rect(window + 3, y + 17, 9, 14, "#486e79");
      rect(window + 7, y + 17, 1, 14, trim);
      rect(window - 2, y + 11, 19, 3, trim);
      for (let dx = 1; dx < 15; dx += 4) rect(window + dx, y + 36, 2, 3, trim);
    }
    rect(x - 1, 119, width + 2, 4, "#4f635f");
  }
}

function drawVolgaTerraces(rect, polygon, frame, winter) {
  const stone = winter ? "#d4dcd6" : "#d4bda0";
  const shadow = winter ? "#8fa3a8" : "#978475";
  polygon(shadow, [[0, 102], [66, 91], [139, 94], [192, 108], [274, 105], [350, 92], [420, 98], [420, 121], [0, 121]]);
  rect(0, 101, 148, 5, stone);
  rect(261, 101, 159, 5, stone);
  rect(38, 71, 93, 5, stone);
  rect(34, 68, 101, 3, shadow);
  for (const x of [45, 62, 79, 96, 113]) rect(x, 76, 5, 25, stone);
  for (let step = 0; step < 7; step++) {
    const width = 46 + step * 10;
    rect(208 - width / 2, 100 + step * 4, width, 4, step % 2 ? shadow : stone);
  }
  rect(111, 126, 199, 4, stone);
  for (const x of [112, 145, 276, 307]) rect(x, 129, 3, 5, shadow);
  const ferry = 302 + Math.round(Math.sin(frame / 2100) * 11);
  rect(ferry + 7, 114, 30, 8, "#e1d7bc");
  rect(ferry + 10, 116, 24, 3, "#648893");
  polygon("#607480", [[ferry, 123], [ferry + 46, 123], [ferry + 39, 129], [ferry + 7, 129]]);
}

function drawYaroslavlBank(rect, polygon, winter) {
  const plaster = winter ? "#e5e5d9" : "#eadbb9";
  const roof = winter ? "#899e99" : "#456e61";
  rect(15, 108, 385, 10, winter ? "#bccac2" : "#969c76");
  rect(48, 85, 126, 31, plaster);
  rect(58, 77, 107, 8, roof);
  for (const [x, y, size] of [[68, 78, 10], [90, 78, 11], [112, 70, 15], [136, 78, 11], [157, 78, 10]]) {
    rect(x - 3, y - 5, 6, 9, plaster);
    polygon("#b39450", [[x - size / 2, y - 5], [x - size / 2, y - 10], [x, y - 18], [x + size / 2, y - 10], [x + size / 2, y - 5]]);
    rect(x, y - 22, 1, 5, "#c4a659");
    rect(x - 2, y - 21, 5, 1, "#c4a659");
  }
  for (const x of [61, 80, 103, 126, 149]) rect(x, 94, 7, 15, "#65808a");
  rect(283, 80, 51, 37, plaster);
  rect(295, 58, 27, 22, plaster);
  rect(289, 76, 39, 3, "#b8a486");
  polygon(roof, [[291, 58], [308, 35], [326, 58]]);
  rect(307, 28, 2, 9, "#b79e57");
  rect(300, 63, 5, 10, "#64818c");
  rect(312, 63, 5, 10, "#64818c");
  rect(15, 118, 385, 4, "#aa9c80");
  for (const x of [26, 77, 151, 197, 244, 326, 379]) rect(x, 113, 3, 6, "#c8b89a");
  rect(15, 113, 385, 1, "#bcb99d");
}

function drawMetroBank(rect, polygon, frame, {winter, late}) {
  const deck = winter ? "#c6d6d6" : "#9caca2";
  const steel = "#526e78";
  for (const x of [21, 105, 189, 273, 357]) {
    polygon(steel, [[x, 129], [x + 3, 98], [x + 13, 98], [x + 16, 129]]);
    rect(x + 2, 125, 13, 3, deck);
    polygon(steel, [[x + 6, 99], [x + 44, 81], [x + 84, 99], [x + 78, 100], [x + 44, 85], [x + 12, 100]]);
  }
  rect(0, 97, 420, 7, steel);
  rect(0, 96, 420, 2, deck);
  for (let x = 0; x < 420; x += 17) rect(x, 101, 13, 1, deck);
  const train = (Math.floor(frame / 18) + 43) % 590 - 100;
  for (let i = 0; i < 3; i++) {
    const x = train + i * 32;
    rect(x, 87, 30, 9, "#4f818c");
    rect(x + 2, 85, 26, 2, "#d4ded9");
    rect(x, 93, 30, 1, "#e5b587");
    for (const dx of [3, 10, 17, 24]) rect(x + dx, 88, 4, 4, late ? "#f6d99e" : "#bfdad7");
    if (i < 2) rect(x + 30, 93, 2, 2, steel);
  }
  rect(train + 94, 91, 2, 2, "#ffdfab");
}

function drawSailingBank(rect, polygon, frame, {winter, late}) {
  const stone = winter ? "#d4dfdb" : "#dcc4a0";
  polygon("#a69c85", [[0, 99], [119, 102], [238, 107], [420, 105], [420, 114], [0, 110]]);
  rect(0, 101, 133, 3, stone);
  for (const x of [53, 315]) {
    rect(x - 9, 92, 74, 13, stone);
    polygon("#637b76", [[x - 11, 91], [x + 4, 82], [x + 48, 82], [x + 67, 91]]);
    for (let post = x - 3; post < x + 55; post += 12) rect(post, 94, 7, 8, late ? "#e9be83" : "#788f87");
  }
  if (winter) {
    for (let i = 0; i < 7; i++) {
      const x = (i * 67 + Math.floor(frame / (85 + i * 6))) % 450 - 19;
      const y = 117 + i % 3 * 5;
      polygon("#c7d9da", [[x, y + 2], [x + 6, y], [x + 18, y + 1], [x + 21, y + 3], [x + 12, y + 4]]);
    }
    return;
  }
  for (const [i, paint] of ["#e0b074", "#d98a76", "#eae2c3"].entries()) {
    const x = (i * 157 + 39 + Math.floor(frame / (39 + i * 13))) % 468 - 24;
    const y = 116 + i * 6 + Math.round(Math.sin(frame / 440 + i) * 2);
    const mast = 14 + i * 3;
    rect(x, y - mast, 1, mast, "#516774");
    polygon(paint, [[x - 1, y - mast], [x - 1, y - 2], [x - 11, y - 2]]);
    polygon("#eee0be", [[x + 1, y - mast + 4], [x + 10, y - 2], [x + 1, y - 2]]);
    polygon("#586d78", [[x - 13, y], [x + 14, y], [x + 8, y + 4], [x - 8, y + 4]]);
    rect(x - 23, y + 5, 15, 1, "#d8e6d3a6");
  }
}

function drawWorksBank(rect, polygon, frame, {winter, late}) {
  const brick = winter ? "#9d807b" : "#a87662";
  const roof = winter ? "#d4deda" : "#586c70";
  const smoke = late ? "#aeb7bf64" : "#d8d4c79e";
  for (const [x, y] of [[62, 48], [100, 54], [343, 42]]) {
    polygon(brick, [[x - 7, 103], [x - 4, y], [x + 4, y], [x + 7, 103]]);
    rect(x - 5, y, 11, 3, roof);
    rect(x - 5, y + 11, 10, 2, "#d4a495");
    for (let i = 0; i < 4; i++) {
      const drift = ((frame + i * 920) % 3700) / 3700;
      const dx = Math.round(drift * 39);
      const dy = Math.round(drift * 17);
      rect(x + dx, y - 5 - dy, 4 + i * 3, 3, smoke);
      rect(x + dx - 2, y - 3 - dy, 6 + i * 3, 1, smoke);
    }
  }
  for (const [x, width] of [[10, 143], [159, 87], [268, 134]]) {
    rect(x, 87, width, 23, brick);
    for (let bay = x; bay + 20 <= x + width; bay += 20) {
      polygon(roof, [[bay, 87], [bay + 14, 78], [bay + 20, 87]]);
      rect(bay + 4, 93, 12, 8, late ? "#ecca90" : "#6b8c90");
      rect(bay + 9, 92, 1, 10, brick);
    }
    rect(x, 107, width, 3, roof);
  }
  const barge = 420 - (Math.floor(frame / 42) + 146) % 540;
  rect(barge + 12, 113, 14, 10, "#e4d8b8");
  rect(barge + 13, 115, 9, 3, "#617e85");
  for (const [i, paint] of ["#996251", "#7c8d84", "#ad926c"].entries()) {
    rect(barge + 31 + 18 * i, 116 - i % 2 * 3, 16, 7 + i % 2 * 3, paint);
  }
  polygon("#51656d", [[barge, 123], [barge + 92, 123], [barge + 86, 130], [barge + 11, 130]]);
  rect(barge + 85, 131, 24, 1, "#d2e2d9a3");
}

function drawStoneFort(rect, polygon, frame, {winter, late}) {
  const stone = winter ? "#d6dfd9" : "#c4ba9e";
  const shadow = winter ? "#8c9f9e" : "#8c8874";
  polygon(winter ? "#b4c6bd" : "#809175", [[0, 104], [51, 92], [207, 98], [334, 102], [420, 116], [0, 119]]);
  polygon(stone, [[21, 84], [127, 78], [307, 92], [307, 108], [21, 104]]);
  for (let i = 0; i < 25; i++) {
    const x = 25 + i * 11;
    const y = i < 9 ? 83 - Math.floor(i / 2) : 79 + Math.floor((i - 9) * .75);
    rect(x, y - 4, 6, 8, stone);
    rect(x + 8, y + 10 + i % 3 * 2, 7, 1, shadow);
  }
  for (const [x, y, width] of [[34, 74, 26], [139, 57, 36], [284, 77, 25]]) {
    rect(x, y, width, 105 - y, stone);
    rect(x + width - 5, y, 5, 105 - y, shadow);
    polygon(winter ? "#c6d6d1" : "#666957", [[x - 4, y], [x + width / 2, y - 20], [x + width + 4, y]]);
    rect(x + 4, y + 3, width - 8, 2, shadow);
    rect(x + width / 2 - 1, y + 12, 3, 8, late ? "#edc68c" : "#606b63");
  }
  const flag = Math.round(Math.sin(frame / 235) * 3);
  rect(157, 25, 1, 13, shadow);
  polygon("#ad6a59", [[158, 25], [173, 26 + flag], [173, 30 + flag], [158, 29]]);
  rect(197, 98, 17, 9, shadow);
  polygon(shadow, [[197, 99], [205, 92], [214, 99]]);
  for (const x of [29, 121, 246, 322]) rect(x, 114 + x % 4, 47, 1, "#e7e3ca6a");
}

function drawParkTerrace(rect, polygon, scene, frame, {winter, autumn, late}) {
  const grass = winter ? "#b5cac0" : autumn ? "#9b986b" : "#6d9072";
  const stone = winter ? "#e3e7d7" : "#dbca9e";
  const shadow = winter ? "#879a91" : "#7e7962";
  polygon(grass, [[0, 102], [63, 92], [137, 101], [207, 115], [273, 107], [344, 78], [420, 74], [420, 141], [0, 141]]);
  for (let i = 0; i < 17; i++) {
    const x = i * 26 + 7;
    const y = 95 + Math.round(Math.sin(i * .23) * 25 + cityNoise(scene.salt, 175 + i) * 12);
    const sway = Math.round(Math.sin(frame / 740 + i) * 2);
    rect(x, y - 14, 2, 17, shadow);
    polygon(i % 3 ? grass : "#4d7062", [[x + sway, y - 24], [x - 9, y - 4], [x + 10, y - 4]]);
  }
  const pavilion = 290;
  rect(pavilion, 98, 93, 7, stone);
  rect(pavilion + 3, 74, 87, 4, stone);
  polygon(shadow, [[pavilion - 1, 74], [pavilion + 47, 59], [pavilion + 94, 74]]);
  for (let dx = 8; dx < 86; dx += 13) rect(pavilion + dx, 78, 5, 20, stone);
  for (let step = 0; step < 5; step++) rect(pavilion + 25 - step * 3, 105 + step * 3, 43 + step * 6, 2, stone);
  for (const [x, y] of [[31, 61], [236, 40]]) {
    rect(x - 2, y - 2, 4, 94 - y, shadow);
    rect(x - 5, y - 2, 11, 3, shadow);
  }
  polygon("#4f6266", [[0, 65], [265, 36], [265, 37], [0, 66]]);
  const x = 22 + Math.round((.5 + .5 * Math.sin(frame / 4700 - .7)) * 211);
  const y = Math.round(65 - x * 29 / 265);
  rect(x, y, 1, 8, "#4f6266");
  rect(x - 7, y + 7, 15, 9, "#b56553");
  rect(x - 5, y + 6, 11, 1, "#dac59e");
  rect(x - 5, y + 9, 11, 4, late ? "#f8db94" : "#bed6c8");
  rect(x, y + 8, 1, 7, "#84534a");
}

function drawFair(rect, polygon, frame, {winter, late}) {
  const surface = winter ? "#c2ceca" : "#a99f80";
  polygon(surface, [[0, 111], [100, 106], [211, 114], [325, 107], [420, 111], [420, 135], [0, 135]]);
  const cx = 301;
  const cy = 65;
  polygon("#657679", [[cx, 64], [cx - 22, 123], [cx - 15, 123], [cx, 81], [cx + 16, 123], [cx + 23, 123]]);
  const wheel = Array.from({length: 16}, (_, i) => {
    const angle = i * Math.PI / 8;
    return [cx + Math.round(Math.cos(angle) * 35), cy + Math.round(Math.sin(angle) * 35)];
  });
  for (const [i, [x, y]] of wheel.entries()) {
    const [nx, ny] = wheel[(i + 1) % wheel.length];
    polygon("#50666f", [[x, y], [nx, ny], [nx, ny + 2], [x, y + 2]]);
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4 + frame / 4800;
    const x = cx + Math.round(Math.cos(angle) * 35);
    const y = cy + Math.round(Math.sin(angle) * 35);
    polygon("#9bacaa", [[cx, cy], [x, y], [x + 1, y + 1], [cx + 2, cy + 1]]);
    rect(x - 4, y + 1, 9, 6, i % 2 ? "#b66d68" : "#528881");
    rect(x - 3, y + 2, 7, 2, late ? "#f8d493" : "#e5ccac");
  }
  rect(cx - 2, cy - 2, 5, 5, "#c38c66");
  for (const [i, x] of [18, 94, 168, 363].entries()) {
    const shade = ["#a85d63", "#557d76", "#c08756", "#b77767"][i];
    rect(x, 106, 51, 24, "#84745c");
    rect(x + 4, 108, 43, 13, late ? "#f3cc91" : "#debc8b");
    polygon(shade, [[x - 4, 108], [x + 3, 95], [x + 47, 95], [x + 55, 108]]);
    for (let stripe = 0; stripe < 4; stripe++) {
      const dx = stripe * 12;
      polygon("#eed8b2", [[x + 5 + dx, 95], [x + 10 + dx, 95], [x + 9 + dx, 108], [x + 3 + dx, 108]]);
    }
    rect(x, 120, 51, 2, "#bd9c76");
  }
}

function drawGarden(rect, polygon, frame, {winter, autumn, late}) {
  const turf = winter ? "#bfd3c9" : autumn ? "#8e926b" : "#648872";
  const stone = winter ? "#dbe5df" : "#d4c3a1";
  polygon(turf, [[0, 98], [114, 96], [211, 107], [310, 95], [420, 97], [420, 134], [0, 135]]);
  for (const [i, x] of [24, 65, 104, 316, 355, 396].entries()) {
    const y = 109 + i % 2 * 4;
    const sway = Math.round(Math.sin(frame / 600 + i) * 2);
    rect(x, y - 21, 3, 25, "#625a4e");
    polygon(winter ? "#a4bdb2" : autumn ? "#cc9b65" : "#4b7868", [[x + sway, y - 34], [x + 12, y - 25],
      [x + 15, y - 11], [x + 8, y - 6], [x - 9, y - 7], [x - 13, y - 16], [x - 10, y - 29]]);
  }
  for (const x of [64, 274]) {
    rect(x, 118, 81, 3, "#9e8870");
    for (const dx of [5, 42, 75]) rect(x + dx, 121, 2, 5, "#6d6e5d");
  }
  const basin = [[156, 111], [178, 105], [241, 105], [263, 111], [252, 124], [168, 124]];
  polygon("#929889", basin.map(([x, y]) => [x, y + 3]));
  polygon(stone, basin);
  polygon(winter ? "#b5d0cf" : "#5f9a9e", [[162, 112], [181, 108], [238, 108], [256, 112], [250, 120], [169, 120]]);
  rect(204, 94, 11, 18, stone);
  rect(200, 94, 19, 3, stone);
  if (winter) {
    rect(195, 92, 28, 3, "#e1eade");
    rect(199, 120, 20, 1, "#e6ece2");
  } else {
    const droplets = late ? "#c9ece0" : "#c5e1d98c";
    for (let i = 0; i < 4; i++) {
      const phase = (frame / 690 + i * .25) % 1;
      const height = Math.round(Math.sin(phase * Math.PI) * 24);
      for (const side of [-1, 1]) rect(209 + side * Math.round(phase * 31), 96 + Math.round(phase * 18) - height, 2, 2, droplets);
      rect(208 + i % 2, 95 - Math.floor(phase * 23), 2, 3, droplets);
    }
  }
  for (let i = 0; i < 19; i++) {
    const x = 18 + i * 21;
    rect(x, 129 - i % 3, 8, 2, winter ? "#d3ded0" : i % 2 ? "#d18c73" : "#dfbd80");
  }
}

function drawRailway(rect, polygon, frame, {winter, late}) {
  const stone = winter ? "#c5d2ce" : "#908b7c";
  rect(0, 116, 420, 19, stone);
  rect(0, 126, 420, 1, "#4d6065");
  rect(0, 131, 420, 1, "#4d6065");
  for (let x = 4; x < 420; x += 15) rect(x, 128, 7, 3, "#6b685f");
  rect(65, 84, 199, 34, "#b29174");
  polygon(winter ? "#d4e0db" : "#647674", [[56, 85], [77, 70], [245, 70], [273, 85]]);
  rect(124, 77, 81, 7, "#c4ab87");
  rect(156, 78, 16, 4, "#718683");
  for (let x = 75; x < 253; x += 24) {
    rect(x, 91, 16, 17, late ? "#e7c891" : "#729393");
    rect(x + 7, 91, 1, 17, "#a48871");
  }
  const engine = 480 - (Math.floor(frame / 23) + 107) % 710;
  rect(engine, 112, 45, 13, "#607b74");
  rect(engine + 24, 105, 20, 9, "#6c8a7f");
  rect(engine + 26, 107, 10, 5, late ? "#f1d093" : "#a3c7c3");
  rect(engine, 118, 45, 2, "#e0a575");
  rect(engine - 1, 114, 3, 3, "#f5d493");
  for (const [i, wagon] of ["#aa6b58", "#748582", "#ba995f", "#7e796f"].entries()) {
    const x = engine + 48 + i * 43;
    rect(x, 108, 40, 17, wagon);
    for (let dx = 5; dx < 39; dx += 8) rect(x + dx, 110, 1, 12, "#443e3b48");
    rect(x - 3, 121, 4, 2, "#50545a");
  }
  for (let car = 0; car < 5; car++) {
    const x = engine + (car ? 5 + car * 43 : 0);
    for (const dx of [6, 31]) rect(x + dx, 124, 6, 4, "#424e53");
  }
  rect(39, 96, 2, 37, "#485b61");
  rect(35, 95, 10, 12, "#4b5255");
  const occupied = engine > 40 && engine < 393;
  rect(38, occupied ? 97 : 102, 4, 3, occupied ? "#e7a07d" : "#add1a1");
}

function drawLighthouse(rect, polygon, frame, {winter, late}) {
  const wall = winter ? "#c5d0d0" : "#8f9b99";
  const stone = winter ? "#d6dbd5" : "#ded2b4";
  const scarlet = "#ab645c";
  const sweep = Math.sin(frame / 770);
  if (late) {
    const beam = 91 + Math.round(sweep * 202);
    polygon("#f2e4b34a", [[92, 46], [beam, 24], [beam + 4, 66], [92, 50]]);
    const reflection = 91 + Math.round(sweep * 165);
    for (let ripple = 0; ripple < 3; ripple++) rect(reflection + ripple * 8, 116 + ripple * 4, 26 - ripple * 5, 1, "#f6e2ae91");
  }
  polygon(wall, [[0, 103], [51, 96], [125, 99], [202, 112], [268, 115], [289, 123], [0, 123]]);
  for (let x = 5; x < 276; x += 16) {
    const y = 111 + Math.floor(x / 25);
    rect(x, y, 12, 2, "#607776");
  }
  polygon(stone, [[75, 102], [82, 53], [101, 53], [109, 102]]);
  polygon(scarlet, [[80, 66], [103, 66], [105, 77], [79, 77]]);
  polygon(scarlet, [[77, 87], [107, 87], [109, 96], [76, 96]]);
  rect(79, 52, 25, 3, "#4a6068");
  rect(84, 43, 16, 10, late ? "#f6dba0" : "#adc2bc");
  for (const x of [84, 91, 99]) rect(x, 43, 1, 10, "#576870");
  polygon(scarlet, [[80, 43], [91, 33], [104, 43]]);
  rect(90, 29, 2, 5, "#4a6068");
  rect(89, 94, 6, 8, "#5c6e70");
  const ship = 411 - Math.floor(frame / 55) % 490;
  rect(ship + 12, 110, 16, 7, "#cbb59a");
  rect(ship + 15, 112, 8, 2, late ? "#edd194" : "#6e939b");
  polygon("#596e7b", [[ship, 117], [ship + 38, 117], [ship + 34, 122], [ship + 7, 122]]);
  rect(ship + 29, 123, 21, 1, "#d3e2da96");
}

function drawFishingQuay(rect, polygon, frame, {winter, late}) {
  const deck = winter ? "#b2c1ba" : "#9a8470";
  rect(0, 107, 185, 9, deck);
  rect(283, 108, 137, 7, deck);
  for (const x of [12, 58, 107, 161, 296, 338, 397]) rect(x, 115, 5, 14, "#615e58");
  const x = 75;
  rect(x - 7, 97, 24, 11, "#5b7378");
  polygon("#7e9692", [[x, 101], [x + 13, 61], [x + 18, 61], [x + 7, 101]]);
  polygon("#617c80", [[x + 9, 63], [x + 58, 76], [x + 60, 80], [x + 10, 69]]);
  const load = 85 + Math.round((1 + Math.sin(frame / 840)) * 11);
  rect(x + 55, 78, 1, load - 78, "#4f666d");
  rect(x + 48, load, 15, 8, "#b7935f");
  rect(x + 50, load + 2, 11, 2, "#dcc094");
  for (const [i, hull] of ["#b16b5e", "#70788a", "#9a8764"].entries()) {
    const boat = [32, 212, 329][i] + Math.round(Math.sin(frame / 990 + i) * 4) + (i === 1 ? Math.floor(frame / 103) % 73 : 0);
    const y = 123 + i % 2 * 3 + Math.round(Math.sin(frame / 510 + i) * 2);
    rect(boat + 16, y - 13, 25, 12, "#e1d8bb");
    rect(boat + 21, y - 11, 15, 4, late ? "#eacd91" : "#71939d");
    rect(boat + 22, y - 23, 1, 11, "#637b80");
    rect(boat + 19, y - 20, 8, 1, "#637b80");
    polygon(hull, [[boat, y], [boat + 57, y - 3], [boat + 48, y + 5], [boat + 8, y + 5]]);
    rect(boat + 10, y + 1, 35, 1, "#ded3b4");
  }
}

function drawSpillway(rect, polygon, frame, {winter, late}) {
  const wall = winter ? "#bbcbca" : "#a6aaa0";
  const deck = winter ? "#d8e2dd" : "#cbc3a6";
  polygon(wall, [[0, 88], [420, 83], [420, 118], [0, 124]]);
  polygon("#626f71", [[0, 89], [420, 84], [420, 88], [0, 94]]);
  polygon(deck, [[0, 86], [420, 81], [420, 84], [0, 89]]);
  for (let bay = 0; bay < 6; bay++) {
    const x = 33 + bay * 63;
    const y = 94 - Math.floor(bay / 2);
    rect(x - 4, y - 3, 42, 4, "#687777");
    rect(x, y, 33, 20, "#627e83");
    polygon("#7db0b5", [[x + 3, y + 4], [x + 30, y + 4], [x + 35, y + 24], [x - 3, y + 24]]);
    for (let i = 0; i < 5; i++) {
      const drop = Math.floor(frame / (57 + i * 8) + i * 6 + bay * 2) % 20;
      rect(x + 2 + i * 6, y + 3 + drop, 1 + i % 3, 3, "#c7e2dbb2");
    }
    const foam = Math.floor(frame / 87 + bay * 4) % 13;
    rect(x - 11 + foam, y + 25, 27, 1, "#dae8df");
    rect(x + 6 + foam, y + 30, 21, 1, "#dde6d6a6");
  }
  for (const [x, y] of [[25, 63], [340, 58]]) {
    rect(x, y, 38, 88 - y, deck);
    polygon("#707e7a", [[x - 4, y], [x + 18, y - 9], [x + 42, y]]);
    rect(x + 4, y + 7, 29, 7, late ? "#e6ca96" : "#6c9293");
    for (const dx of [13, 23]) rect(x + dx, y + 7, 2, 7, deck);
  }
}

function drawObservatory(rect, polygon, scene, frame, {winter, late}) {
  const grass = winter ? "#b5c9c4" : "#70907a";
  const stone = winter ? "#dce6df" : "#ded9be";
  polygon(grass, [[0, 109], [72, 83], [134, 82], [210, 101], [286, 74], [357, 88], [420, 105], [420, 139], [0, 139]]);
  for (let i = 0; i < 21; i++) {
    const x = (i * 53) % 420;
    const y = 110 + Math.round(cityNoise(scene.salt, 407 + i) * 18);
    const wind = Math.round(Math.sin(frame / 850 + i) * 2);
    rect(x, y - 13, 2, 17, "#655f53");
    polygon(i % 3 ? "#53776b" : winter ? "#a3bdb2" : "#648b75", [[x + wind, y - 24], [x - 8, y - 3], [x + 9, y - 3]]);
  }
  rect(56, 74, 100, 27, stone);
  rect(54, 74, 105, 4, "#80928a");
  polygon(winter ? "#bccdd0" : "#b4c3bf", [[68, 75], [73, 60], [84, 51], [106, 47], [128, 51], [140, 62], [145, 75]]);
  const aperture = 99 + Math.round(Math.sin(frame / 2100) * 12);
  polygon("#677b82", [[aperture, 50], [aperture + 8, 51], [aperture + 23, 75], [aperture + 13, 75]]);
  rect(aperture + 6, 60, 8, 4, "#9babac");
  for (const x of [67, 85, 103, 121, 139]) rect(x, 84, 8, 7, late ? "#efd095" : "#748f92");
  for (const [x, y, speed] of [[274, 89, 1450], [347, 108, 2200]]) {
    const tilt = Math.round(Math.sin(frame / speed) * 7);
    rect(x, y - 10, 3, 14, "#667b7f");
    polygon(stone, [[x - 14, y - 20 + tilt], [x + 16, y - 20 - tilt], [x + 10, y - 12 - tilt / 2],
      [x + 1, y - 9], [x - 8, y - 12 + tilt / 2]]);
    rect(x, y - 23, 1, 13, "#759097");
    rect(x - 2, y - 24, 5, 2, late ? "#edd699" : "#a7b4ac");
  }
}

function drawFields(rect, polygon, frame, {winter, autumn, late}) {
  const crop = winter ? ["#bdceca", "#cddbd2", "#a8bbb3"] : autumn ? ["#ba9461", "#d0aa6a", "#9f845c"]
    : ["#8c9b66", "#b0a66b", "#718e70"];
  polygon(crop[0], [[0, 89], [111, 88], [234, 99], [350, 86], [420, 89], [420, 139], [0, 139]]);
  for (let i = 0; i < 5; i++) {
    const x = i * 87;
    polygon(crop[1 + i % 2], [[x, 98], [x + 32, 101], [x + 85, 136], [x + 21, 137]]);
    for (let furrow = 0; furrow < 4; furrow++) {
      const y = 108 + furrow * 7;
      rect(x + 3 + furrow * 7, y, 11 + furrow * 4, 1, crop[0]);
    }
  }
  const cx = 328;
  const cy = 77;
  polygon("#ae906b", [[cx - 18, 112], [cx - 12, 69], [cx + 12, 69], [cx + 19, 112]]);
  polygon(winter ? "#e0e6de" : "#635e54", [[cx - 17, 69], [cx, 54], [cx + 18, 69]]);
  rect(cx - 4, 97, 9, 15, late ? "#e4be87" : "#665c51");
  const rotation = frame / 2100;
  for (let i = 0; i < 4; i++) {
    const a = rotation + Math.PI * i / 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    polygon("#e1cb9e", [[cx, cy], [cx + dx * 31, cy + dy * 31], [cx + dx * 31 - dy * 7, cy + dy * 31 + dx * 7],
      [cx + dx * 10 - dy * 4, cy + dy * 10 + dx * 4]]);
  }
  rect(cx - 2, cy - 2, 5, 5, "#716359");
  if (!winter) {
    const tractor = 258 - Math.floor(frame / 55) % 340;
    rect(tractor, 118, 23, 7, "#a76152");
    rect(tractor + 12, 110, 11, 10, "#b97963");
    rect(tractor + 13, 111, 7, 5, "#c1cfc2");
    rect(tractor + 2, 122, 5, 6, "#4b5d57");
    rect(tractor + 14, 120, 9, 9, "#4b5d57");
    rect(tractor + 16 + Math.floor(frame / 150) % 2, 122, 4, 4, "#a58967");
  }
}

const districtPainters = {
  fair: drawFair, garden: drawGarden, railway: drawRailway, lighthouse: drawLighthouse,
  "fishing-quay": drawFishingQuay, spillway: drawSpillway, fields: drawFields,
};

function drawDistrict(rect, polygon, scene, frame, weather) {
  if (Object.hasOwn(districtPainters, scene.district)) {
    districtPainters[scene.district](rect, polygon, frame, weather);
    return;
  }
  const {winter} = weather;
  switch (scene.district) {
    case "observatory":
      drawObservatory(rect, polygon, scene, frame, weather);
      break;
    case "metro-bridge":
      drawMetroBank(rect, polygon, frame, weather);
      break;
    case "sailing-bank":
      drawSailingBank(rect, polygon, frame, weather);
      break;
    case "works":
      drawWorksBank(rect, polygon, frame, weather);
      break;
    case "stone-fort":
      drawStoneFort(rect, polygon, frame, weather);
      break;
    case "park-terrace":
      drawParkTerrace(rect, polygon, scene, frame, weather);
      break;
    case "arctic-port":
      drawArcticPort(rect, polygon, frame, winter);
      break;
    case "timber":
      drawTimberHouses(rect, polygon, scene, winter);
      break;
    case "terraces":
      drawVolgaTerraces(rect, polygon, frame, winter);
      break;
    case "oldtown":
      drawYaroslavlBank(rect, polygon, winter);
      break;
    case "brick":
      for (const [index, x] of [31, 75, 119, 256, 301].entries()) {
        const y = 68 + index % 2 * 10;
        const brick = scene.walls[index % scene.walls.length];
        rect(x, y + 14, 42, 33, brick);
        for (let step = 0; step < 4; step++) rect(x + 3 + step * 5, y + 10 - step * 4, 36 - step * 10, 5, brick);
        rect(x + 3, y + 17, 36, 2, "#dbb598");
        for (const dx of [7, 18, 29]) {
          rect(x + dx, y + 24, 5, 8, "#566c70");
          rect(x + dx, y + 36, 5, 6, "#6d7974");
        }
      }
      break;
    case "ramparts":
      polygon("#65806f", [[0, 123], [0, 88], [53, 73], [124, 80], [173, 91], [217, 112], [269, 124]]);
      polygon("#9d6252", [[25, 82], [111, 81], [189, 96], [189, 109], [111, 96], [25, 96]]);
      for (const [x, y] of [[28, 78], [92, 78], [161, 90]]) {
        rect(x, y - 12, 23, 30, "#aa6a53");
        polygon("#524e4a", [[x - 3, y - 12], [x + 10, y - 27], [x + 25, y - 12]]);
        rect(x + 10, y - 6, 3, 8, "#634f4c");
        rect(x + 3, y + 9, 18, 2, "#c08b72");
      }
      break;
    case "steel":
      for (const [x, y, width] of [[74, 56, 28], [107, 42, 27], [297, 29, 24]]) {
        rect(x, y, width, 112 - y, "#678799");
        rect(x + width - 6, y, 6, 112 - y, "#496776");
        rect(x + 4, y - 4, width - 9, 4, "#a1b4b2");
        for (let floor = y + 8; floor < 108; floor += 7) rect(x + 4, floor, width - 13, 2, "#a7bec0");
      }
      rect(309, 17, 1, 12, "#b9c9be");
      break;
    case "north":
      for (const [index, x] of [32, 110, 255, 343].entries()) {
        const y = 82 + index % 2 * 9;
        rect(x + 5, y + 24, 3, 14, "#495b65");
        rect(x + 48, y + 24, 3, 14, "#495b65");
        rect(x, y, 56, 25, scene.walls[index % scene.walls.length]);
        polygon(winter ? "#e4edf0" : "#65747b", [[x - 3, y], [x + 26, y - 14], [x + 59, y]]);
        for (const dx of [9, 25, 41]) rect(x + dx, y + 8, 6, 7, "#e9c592");
      }
      break;
    case "pier":
      rect(18, 116, 158, 5, "#a08467");
      rect(324, 109, 96, 6, "#a08467");
      for (const x of [23, 55, 110, 156, 334, 390]) rect(x, x < 180 ? 112 : 105, 3, 22, "#6e6256");
      rect(62, 96, 26, 20, "#ac8766");
      polygon("#5d716d", [[58, 96], [75, 85], [92, 96]]);
      break;
    case "riverport": {
      rect(14, 117, 125, 6, "#aa8b73");
      rect(273, 119, 147, 6, "#a38770");
      for (const x of [20, 51, 87, 120, 278, 313, 350, 388]) rect(x, 112, 3, 18, "#615851");
      const ferry = (Math.floor(frame / 95) + 166) % 470 - 45;
      polygon("#5d6674", [[ferry, 127], [ferry + 44, 127], [ferry + 39, 132], [ferry + 7, 132]]);
      rect(ferry + 10, 117, 28, 10, "#eee0c3");
      rect(ferry + 14, 120, 20, 3, "#678d98");
      rect(ferry - 14, 132, 17, 1, "#d4e4d8");
      break;
    }
    case "meadow":
      for (const [x, y] of [[40, 116], [119, 122], [267, 115], [332, 121]]) {
        rect(x, y - 19, 30, 20, "#b18c66");
        polygon("#6a6853", [[x - 3, y - 17], [x + 15, y - 34], [x + 33, y - 17]]);
        rect(x + 7, y - 12, 6, 7, "#afd0c7");
        rect(x + 19, y - 14, 6, 8, "#afd0c7");
      }
      rect(214, 82, 26, 40, "#ded8ba");
      rect(222, 65, 9, 17, "#ded8ba");
      polygon("#7c8f76", [[218, 66], [226, 55], [234, 66]]);
      break;
  }
}

function drawTraffic(rect, polygon, scene, frame, night) {
  if (scene.density < 2 || landscapedDistricts.has(scene.district)) {
    const bike = (Math.floor(frame / 36) + scene.salt % 260) % 460 - 20;
    const pedal = Math.floor(frame / 110) % 2;
    for (const x of [bike, bike + 12]) rect(x, 145, 5, 5, "#394b54");
    polygon("#bcb69b", [[bike + 2, 146], [bike + 7, 138], [bike + 14, 146], [bike + 6, 144]]);
    rect(bike + 6, 131, 4, 4, "#ebbd94");
    rect(bike + 5, 135, 5, 6, "#925e66");
    rect(bike + 7, 141 + pedal, 2, 5, "#405862");
    return;
  }
  const x = 420 - Math.floor(frame / (scene.density === 3 ? 47 : 61)) % 510;
  const body = scene.density === 3 ? "#a45c58" : "#568783";
  rect(x, 137, 48, 11, body);
  rect(x + 2, 134, 44, 4, "#e8c390");
  rect(x + 3, 148, 7, 2, "#383f41");
  rect(x + 38, 148, 7, 2, "#383f41");
  for (let dx = 4; dx < 44; dx += 8) rect(x + dx, 138, 6, 4, night ? "#f1cc99" : "#c2d7cd");
  if (night) rect(x - 3, 145, 5, 2, "#f4d193");
}

function drawTown(rect, polygon, scene, frame, weather) {
  const {winter, autumn, late, rain} = weather;
  const bank = winter ? "#d1deda" : autumn ? "#a8a370" : "#789372";
  const dry = scene.water === "none";
  const landscaped = landscapedDistricts.has(scene.district);
  if (dry) rect(0, 107, 420, 65, bank);
  else drawWater(rect, polygon, scene, frame, winter);
  if (!landscaped) drawSkyline(rect, polygon, scene, dry ? 127 : 109, winter, late);
  drawLandmark(rect, polygon, scene, late);
  const count = [5, 6, 8, 10][scene.density];
  const spacing = 420 / count;
  for (let index = 0; index < count && !landscaped; index++) {
    const shape = cityNoise(scene.salt, index + 130);
    if (scene.district === "cliffs" && index < 2) continue;
    if ((scene.kind === "lake" || scene.kind === "harbor") && shape > .55) continue;
    if (scene.landmark === "petersburg" && index >= 7) continue;
    const x = Math.round(index * spacing + shape * spacing * .23);
    const w = Math.round(spacing * (.59 + shape * .35));
    const h = Math.round(12 + scene.density * 3 + (1 - shape) * 25);
    const y = (dry ? 134 : 111) - h;
    if (scene.density === 0 || scene.landmark === "petersburg" && index % 2 === 0) {
      polygon(winter ? "#e3e9e2" : "#485656", [[x - 2, y], [x + w / 2, y - 8], [x + w + 2, y]]);
    } else {
      rect(x + 3, y - 3, w - 6, 3, winter ? "#e3e9e2" : "#485656");
    }
    rect(x, y, w, h, scene.walls[(index + scene.salt % 3) % scene.walls.length]);
    rect(x, y + h - 3, w, 3, "#3c5455");
    for (let row = y + 5; row < y + h - 5; row += 8) {
      for (let col = x + 6; col < x + w - 4; col += 9) {
        const lit = late && (row + col) % 3 && (Math.floor(frame / 4100) + index + row + col) % 5;
        rect(col, row, 3, 4, lit ? "#f8d18e" : "#58777a");
      }
    }
  }
  drawDistrict(rect, polygon, scene, frame, weather);
  drawBridges(rect, polygon, scene);
  polygon(bank, [[0, 136], [115, 137], [246, 133], [420, 132], [420, 172], [0, 172]]);
  if (landscaped) {
    polygon(winter ? "#b6c7c6" : "#bdac86", [[0, 147], [127, 144], [259, 149], [420, 146],
      [420, 157], [259, 159], [127, 154], [0, 158]]);
  } else {
    rect(0, 146, 420, 14, winter ? "#819497" : "#666e68");
    rect(0, 148, 420, 1, "#bab9a3");
    rect(0, 156, 420, 1, "#a9a18c");
    for (const x of [17, 104, 188, 270, 362, 406]) {
      rect(x, 121, 2, 24, "#3c545a");
      rect(x, 121, 6, 2, "#3c545a");
      if (late) {
        rect(x + 3, 123, 4, 2, "#f7c993");
        if (rain) rect(x - 3, 153 + Math.floor(frame / 550) % 2, 12, 1, "#eac3939a");
      }
    }
  }
  for (const [x, y] of [[36, 138], [71, 134], [129, 137], [289, 135], [349, 136], [395, 136]]) {
    rect(x, y - 12, 2, 17, "#62574b");
    const leaves = winter ? "#92b1a6" : autumn ? "#dfad6e" : "#4d806f";
    const sway = Math.round(Math.sin(frame / 850 + x * .047) * (autumn || rain ? 2 : 1));
    polygon(leaves, [[x + 1 + sway, y - 18], [x - 5, y - 9], [x + 7, y - 9]]);
    polygon(leaves, [[x + 1 + sway, y - 14], [x - 8, y + 1], [x + 10, y + 1]]);
  }

  drawTraffic(rect, polygon, scene, frame, late);
}

function sceneWeather(scene, age) {
  const turn = age + scene.salt % 12;
  const season = turn % 4;
  const winter = scene.north ? season !== 1 : scene.kind !== "beach" && season === 0;
  const autumn = !winter && season === 3;
  const night = turn % 6 === 5;
  const late = night || turn % 6 === 4;
  const rain = !winter && turn % 5 === 2;
  return {winter, autumn, summer: !winter && season === 1, night, late, rain};
}

function drawSky(canvasContext, rect, polygon, scene, frame, weather) {
  const {winter, night, late, rain} = weather;
  const sky = canvasContext.createLinearGradient(0, 0, 0, 117);
  sky.addColorStop(0, night ? "#263955" : rain ? "#546b79" : winter ? "#697f9b" : late ? "#45536d" : "#6396a2");
  sky.addColorStop(1, night ? "#687c91" : rain ? "#9eaeae" : winter ? "#c7d8e1" : late ? "#cf9b8a" : "#d2d5a4");
  rect(0, 0, 420, 172, sky);
  const sun = scene.landmark === "moscow" ? 122 : scene.landmark === "petersburg" ? 60 : 315 + scene.salt % 58;
  if (!rain) {
    const light = night ? "#dadfcd" : late ? "#f3d6a1" : "#f6dfa3";
    rect(sun, 18, 19, 19, light);
    rect(sun + 4, 14, 11, 27, light);
    if (night) rect(sun + 11, 13, 9, 14, "#2b3e59");
  }
  if (night && !rain) {
    for (let i = 0; i < 22; i++) {
      const x = (i * 83 + scene.salt % 193) % 420;
      const y = 7 + i * 23 % 60;
      const shade = (i + Math.floor(frame / 670)) % 3 ? "#e2e5d4a1" : "#e2e5d4";
      rect(x, y, i % 5 === 0 ? 2 : 1, 1, shade);
    }
    if (scene.north) {
      for (let band = 0; band < 2; band++) {
        const curve = Array.from({length: 16}, (_, i) =>
          [i * 28, 26 + band * 10 + Math.sin(i * .48 + frame / 2300 + band) * 8]);
        const edge = curve.slice().reverse().map(([x, y]) => [x, y + 8]);
        polygon(band ? "#7cd2bf45" : "#b7e6a44a", [...curve, ...edge]);
      }
    }
  }
  for (const [i, x] of [30, 132, 279].entries()) {
    const cloud = (x + Math.floor(frame / (rain ? 160 : 230))) % 445 - 12;
    const y = 22 + i * 8;
    const shade = night ? "#899aab62" : rain ? "#bac0bf8a" : "#ecdfc1a0";
    rect(cloud, y + 4, 34, 3, shade);
    rect(cloud + 8, y, 17, 4, shade);
  }
  if (!night && !winter && !rain) {
    const flock = (scene.salt % 260 + Math.floor(frame / 66)) % 465 - 24;
    for (let index = 0; index < (scene.water === "none" ? 3 : 6); index++) {
      const x = flock + index * 10;
      const y = 27 + index % 3 * 6 + Math.round(Math.sin(frame / 950 + index) * 2);
      const wing = (Math.floor(frame / 135) + index) % 3 - 1;
      rect(x, y, 2, 1, "#435761");
      rect(x - 2, y + wing, 2, 1, "#435761");
      rect(x + 2, y + wing, 2, 1, "#435761");
    }
  }
}

function drawWeather(rect, polygon, scene, frame, weather) {
  if (weather.winter) {
    for (let i = 0; i < 42; i++) {
      const x = (i * 109 + Math.floor(frame / (72 + i % 8 * 5))) % 418;
      const y = (i * 67 + Math.floor(frame / (25 + i % 6 * 12))) % 171;
      rect(x, y, i % 4 ? 1 : 2, 1, "#f1f7eac4");
    }
  } else if (weather.rain) {
    for (let i = 0; i < 38; i++) {
      const x = (i * 83 + scene.salt % 41 + Math.floor(frame / 21)) % 416;
      const y = (i * 49 + Math.floor(frame / (12 + i % 5))) % 169 - 4;
      const length = 3 + i % 5;
      polygon("#e3eef25e", [[x, y], [x + 1, y], [x - 2, y + length], [x - 3, y + length]]);
    }
  } else if (weather.autumn) {
    const colors = ["#c98354", "#dbb06d", "#a86c58"];
    for (let i = 0; i < 13; i++) {
      const x = (i * 51 + scene.salt % 19 + Math.floor(frame / 44)) % 416;
      const y = 63 + (i * 21 + Math.floor(frame / (35 + i % 4 * 11))) % 101;
      rect(x, y + Math.round(Math.sin(frame / 470 + i) * 3), 2 + i % 2, 1, colors[i % colors.length]);
    }
  }
}

function drawPuddles(rect, frame) {
  for (const [i, x] of [42, 116, 290, 362].entries()) {
    const y = 163 + i % 2 * 4;
    rect(x - 10, y, 20, 2, "#5e839599");
    const wave = ((frame + i * 245) % 900) / 900;
    if (wave < .74) {
      const width = Math.round(3 + wave * 13);
      rect(x - Math.floor(width / 2), y - 1, width, 1, "#c2dddfac");
      rect(x - Math.floor(width / 2) - 1, y + 2, width + 2, 1, "#abbec591");
    }
  }
}

function drawBackgroundSurprise(rect, polygon, scene, weather, frame, salt, still) {
  const chance = cityNoise(salt, 102);
  if (weather.rain || chance >= .42) return;
  const progress = still ? .48 : momentProgress(frame, 2200, 2450, 14_800);
  if (progress === null) return;

  if (scene.landmark === "moscow" && weather.night) {
    const heart = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
    heart.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") rect(86 + x * 3, 64 + y * 3, 2, 2, "#efa396");
      }
    });
  } else if (scene.district === "timber") {
    const x = 165 + Math.round(Math.sin(progress * 5) * 2);
    rect(x, 63, 7, 5, "#4f4651");
    rect(x, 61, 2, 3, "#4f4651");
    rect(x + 5, 61, 2, 3, "#4f4651");
    if (progress < .7) {
      rect(x + 1, 65, 1, 1, "#ffe7a1");
      rect(x + 5, 65, 1, 1, "#ffe7a1");
    }
  } else if (scene.kind === "beach" && !weather.night) {
    const x = 260 + Math.round(progress * 100);
    const y = 123 - Math.round(Math.sin(progress * Math.PI) * 19);
    polygon("#405c70", [[x - 12, y + 6], [x - 5, y], [x + 1, y - 1], [x + 5, y - 5],
      [x + 7, y], [x + 15, y + 3], [x + 19, y + 6], [x + 8, y + 8], [x - 4, y + 5]]);
    if (progress < .20 || progress > .82) {
      rect(x - 10, 122, 5, 1, "#d3ede7");
      rect(x + 11, 123, 9, 1, "#d3ede7");
    }
  } else if (weather.summer && weather.late && chance < .20) {
    for (let i = 0; i < 10; i++) {
      const pulse = Math.sin(progress * 12 + i * 2.3);
      if (pulse < 0) continue;
      const x = 24 + i * 14 + (i > 4 ? 210 : 0) + Math.round(Math.sin(progress * 7 + i) * 6);
      const y = 157 + i * 11 % 12 + Math.round(Math.cos(progress * 9 + i) * 3);
      if (pulse > .6) rect(x - 1, y - 1, 4, 3, "#e4d98a48");
      rect(x, y, 2, 1, "#f8e8a6");
    }
  } else if (weather.summer && !weather.late) {
    const x = 38 + Math.round(progress * 76);
    const y = 38 - Math.round(progress * 12 + Math.sin(progress * 8) * 3);
    polygon("#ab6370", [[x - 8, y + 3], [x - 7, y - 5], [x, y - 9], [x + 7, y - 5],
      [x + 8, y + 3], [x + 3, y + 9], [x - 3, y + 9]]);
    polygon("#efbc88", [[x - 3, y - 7], [x + 2, y - 8], [x + 4, y + 1], [x + 1, y + 9], [x - 2, y + 9]]);
    rect(x - 3, y + 9, 1, 4, "#725f62");
    rect(x + 2, y + 9, 1, 4, "#725f62");
    rect(x - 3, y + 13, 6, 3, "#a68b68");
  } else if (weather.night) {
    const x = 117 + Math.round(progress * 179);
    const y = 19 + Math.round(progress * 26);
    polygon("#d9e4cbac", [[x - 26, y - 8], [x - 1, y - 2], [x + 3, y + 1]]);
    rect(x + 1, y, 3, 2, "#f2e6c6");
  }
}

function drawNeighbourhood(rect, polygon, phase, frame, {winter, late}, shore) {
  const y = shore ? 151 : 136;
  const grass = winter ? "#bccfcc" : "#8e9a73";
  const dirt = winter ? "#a9bcb9" : "#a49273";
  polygon(grass, [[8, y], [14, y - 10], [92, y - 10], [103, y], [84, y + 1], [21, y + 1]]);
  if (phase === "yard") {
    polygon(dirt, [[17, y - 1], [25, y - 9], [83, y - 9], [94, y - 1]]);
    for (const x of [25, 77]) {
      rect(x, y - 15, 13, 1, "#ece0bf");
      rect(x, y - 15, 1, 13, "#e4d7b6");
      rect(x + 12, y - 15, 1, 13, "#e4d7b6");
      rect(x + 4, y - 11, 1, 7, "#dedbba70");
      rect(x + 8, y - 11, 1, 7, "#dedbba70");
    }
    rect(53, y - 5, 3, 3, "#eee2c3");
  } else if (phase === "building") {
    rect(37, y - 18, 30, 11, "#979c96");
    rect(30, y - 16, 5, 10, "#858e85");
    rect(69, y - 20, 4, 13, "#858e85");
    rect(57, y - 32, 3, 24, "#8a8067");
    rect(46, y - 32, 37, 2, "#ad9169");
    const height = 5 + Math.round((1 + Math.sin(frame / 1100)) * 3);
    rect(76, y - 30, 1, height, "#665e54");
    rect(74, y - 30 + height, 5, 3, "#c2a678");
    rect(16, y - 9, 77, 9, "#778b84");
    for (let x = 20; x < 93; x += 8) rect(x, y - 8, 1, 7, "#a8b7a3");
    rect(16, y - 9, 77, 1, "#b0beab");
  } else if (phase === "park") {
    rect(23, y - 4, 62, 3, "#c9b394");
    rect(51, y - 6, 14, 2, "#906c55");
    rect(52, y - 4, 1, 3, "#576e66");
    rect(63, y - 4, 1, 3, "#576e66");
    for (const [index, x] of [25, 43, 79].entries()) {
      const wind = Math.round(Math.sin(frame / 640 + index) * 2);
      rect(x, y - 9, 2, 8, "#6e6555");
      polygon(winter ? "#9fb9ad" : "#59806b", [[x + wind, y - 20], [x - 6, y - 12], [x - 4, y - 8],
        [x + 6, y - 8], [x + 8, y - 12]]);
    }
  } else {
    for (const [x, height, wall] of [[22, 24, "#b6a58c"], [51, 30, "#bc9d83"], [75, 18, "#a1a99c"]]) {
      const top = y - height;
      rect(x, top, 19, height - 2, wall);
      rect(x, top, 19, 2, winter ? "#d8e2da" : "#647873");
      for (let row = top + 5; row < y - 5; row += 6) {
        for (const col of [x + 3, x + 10]) rect(col, row, 4, 3, late && (row + col) % 4 ? "#edc68d" : "#739295");
      }
      rect(x + 7, y - 8, 5, 6, "#687c74");
    }
  }
}

function drawLifeScene(canvas, age, frame, scene, family, outfit, ended, heroSex,
  {seed = 0, still = false, neighbourhood} = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  if (still) frame = 0;
  const salt = (scene.salt ^ seed ^ Math.imul(age + 1, 0x9e3779b1)) >>> 0;
  const background = townSceneForYear(scene, salt);
  const weather = sceneWeather(scene, age);
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const polygon = (color, points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
    ctx.fill();
  };

  drawSky(ctx, rect, polygon, scene, frame, weather);
  drawRelief(polygon, scene, weather.winter);
  if (scene.landmark === "moscow") {
    drawMoscow(rect, polygon, frame, weather);
  } else if (scene.kind === "beach") {
    if (scene.landmark === "sochi") drawSkyline(rect, polygon, scene, 98, weather.winter, weather.late);
    drawCoast(rect, polygon, frame, scene.salt);
  } else {
    drawTown(rect, polygon, background, frame, weather);
  }
  if (weather.rain && scene.kind !== "beach") drawPuddles(rect, frame);
  if (neighbourhood) drawNeighbourhood(rect, polygon, neighbourhood, frame, weather, scene.kind === "beach");
  drawBackgroundSurprise(rect, polygon, background, weather, frame, salt, still);
  if (!ended) drawPeople(rect, polygon, age, frame, family, scene, weather, outfit, heroSex, salt, still);
  drawWeather(rect, polygon, scene, frame, weather);
}
