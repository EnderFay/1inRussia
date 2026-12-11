"""Classify city surroundings from an ETOPO1 CSV grid and Natural Earth vectors."""

import argparse
import csv
import json
import math
from collections import defaultdict
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
GRID_STEPS_PER_DEGREE = 10
KM_PER_DEGREE = 111.2
WATER_OVERRIDES = {
    ("Москва", "Москва"): "river",
    ("Казань", "Республика Татарстан"): "river",
    ("Мурманск", "Мурманская область"): "sea",
}


def segments(geometry):
    coordinates = geometry["coordinates"]
    match geometry["type"]:
        case "LineString":
            lines = [coordinates]
        case "MultiLineString" | "Polygon":
            lines = coordinates
        case "MultiPolygon":
            lines = [ring for polygon in coordinates for ring in polygon]
        case _:
            return
    for line in lines:
        for (x1, y1), (x2, y2) in zip(line, line[1:]):
            yield x1 % 360, y1, x2 % 360, y2


def water_index(features):
    cells = defaultdict(list)
    for feature in features:
        if feature["geometry"] is None:
            continue
        for x1, y1, x2, y2 in segments(feature["geometry"]):
            west, east = sorted((x1, x2))
            south, north = sorted((y1, y2))
            if east - west > 180 or north < 38 or south > 76 or east < 17 or west > 194:
                continue
            segment = (x1, y1, x2, y2)
            for lat in range(math.floor(south), math.floor(north) + 1):
                for lon in range(math.floor(west), math.floor(east) + 1):
                    cells[lat, lon].append(segment)
    return cells


def near_water(cells, latitude, longitude, distance):
    longitude_scale = math.cos(math.radians(latitude))
    vertical = distance / KM_PER_DEGREE
    horizontal = vertical / longitude_scale
    for lat in range(math.floor(latitude - vertical), math.floor(latitude + vertical) + 1):
        for lon in range(math.floor(longitude - horizontal), math.floor(longitude + horizontal) + 1):
            for x1, y1, x2, y2 in cells.get((lat, lon), ()):
                a = (x1 - longitude) * longitude_scale
                b = y1 - latitude
                dx = (x2 - x1) * longitude_scale
                dy = y2 - y1
                square = dx * dx + dy * dy
                fraction = min(1, max(0, -(a * dx + b * dy) / square)) if square else 0
                if math.hypot(a + dx * fraction, b + dy * fraction) <= vertical:
                    return True
    return False


def terrain(grid, latitude, longitude):
    scale = math.cos(math.radians(latitude))
    radius = 36 / KM_PER_DEGREE
    y = round(latitude * GRID_STEPS_PER_DEGREE)
    x = round(longitude * GRID_STEPS_PER_DEGREE)
    span = math.ceil(radius * GRID_STEPS_PER_DEGREE)
    width = math.ceil(span / scale)
    heights = sorted(
        height for row in range(y - span, y + span + 1)
        for column in range(x - width, x + width + 1)
        if math.hypot(row / GRID_STEPS_PER_DEGREE - latitude,
                      (column / GRID_STEPS_PER_DEGREE - longitude) * scale) <= radius
        and (height := grid.get((row, column), -999)) >= -30
    )
    if not heights:
        return "plain"
    low, high = heights[len(heights) // 10], heights[len(heights) * 9 // 10]
    if high - low >= 475 or high >= 1100 and high - low >= 300:
        return "mountain"
    return "hills" if high - low >= 115 else "plain"


def build(relief, coastline, lakes, rivers):
    def features(path):
        return json.loads(path.read_text("utf-8"))["features"]

    with relief.open(encoding="utf-8", newline="") as source:
        grid = {(round(float(lat) * GRID_STEPS_PER_DEGREE), round(float(lon) * GRID_STEPS_PER_DEGREE)): int(height)
                for lat, lon, height in csv.reader(source) if height not in {"NaN", ""}}
    lake_features = features(lakes)
    sea_lakes = [lake for lake in lake_features if lake["properties"].get("name") == "Caspian Sea"]
    coast = water_index(features(coastline) + sea_lakes)
    lake_index = water_index(lake for lake in lake_features if lake not in sea_lakes)
    river_index = water_index(features(rivers))
    result = {}
    with (DATA_DIR / "cities.csv").open(encoding="utf-8", newline="") as source:
        for city in csv.DictReader(source):
            lat = float(city["latitude"])
            lon = float(city["longitude"]) % 360
            water = next((kind for kind, index, radius in (
                ("sea", coast, 10), ("lake", lake_index, 8), ("river", river_index, 8)
            ) if near_water(index, lat, lon, radius)), "none")
            # The 1:50m layers simplify some city river sections and narrow bays.
            water = WATER_OVERRIDES.get((city["name"], city["region"]), water)
            result[city["id"]] = {"ground": terrain(grid, lat, lon), "water": water}

    rows = (json.dumps(key) + ":" + json.dumps(value, separators=(",", ":")) for key, value in result.items())
    (DATA_DIR / "city-terrain.json").write_text("{\n" + ",\n".join(rows) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("relief", "coastline", "lakes", "rivers"):
        parser.add_argument(name, type=Path)
    build(**vars(parser.parse_args()))
