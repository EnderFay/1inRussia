# Источники данных

## Каталог городов

- Новый розыгрыш охватывает 1 124 города в 85 регионах. Шансы приблизительны и рассчитываются по оценкам численности населения разных лет. Источники координат и весов записаны отдельно для каждого города в `data/cities.csv`.
- Каталог городов адаптирован из [HFLabs / DaData](https://github.com/hflabs/city) и распространяется по [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Координаты сверены с [GeoNames](https://www.geonames.org/export/) (выгрузка 21 ноября 2026 г., CC BY); часть оценок дополняют [Росстат](https://rosstat.gov.ru/folder/12781) и [Петростат](https://78.rosstat.gov.ru/storage/mediabank/%D0%9B%D0%9E%20%D1%87%D0%B8%D1%81%D0%BB%20%D0%BD%D0%B0%2001.01.2025%20%D0%BF%D0%BE%20%D0%9C%D0%9E%20.pdf). Контур карты предоставлен [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).
- Имена и семейные обстоятельства берутся из `data/birth-seed.json`. Чтобы собрать базу из исходных записей, выполните `py -3 scripts/build_birth_db.py` из корня проекта и перезапустите приложение. На хостинге база открывается только для чтения.

## Рельеф и водоёмы

Для 1 124 городов хранится тип рельефа в окрестностях и вид ближайшей крупной воды. Тип рельефа рассчитан по [NOAA ETOPO1](https://oceanwatch.aoml.noaa.gov/erddap/griddap/etopo360.html) в радиусе 36 км. Берега, реки и озёра взяты из [Natural Earth 1:50m](https://www.naturalearthdata.com/downloads/50m-physical-vectors/). Для участков, пропущенных из-за масштаба карты, есть поправки по официальным описаниям. [Казань](https://kzn.ru/o-kazani/?lang=ru) · [Мурманск](https://www.citymurmansk.ru/img/all/1590_439_a1b.pdf) · [Санкт-Петербург](https://voda.gov.ru/maps/g-sankt-peterburg/)

Готовый каталог `data/city-terrain.json` включён в проект. Для пересборки запустите `py -3 scripts/build_city_terrain.py relief.csv coastline.geojson lakes.geojson rivers.geojson` из корня проекта. Скрипт принимает CSV ETOPO1 без заголовка с широтой, долготой и высотой на сетке 0,1°, а также слои Natural Earth с берегами, озёрами и реками в GeoJSON.
