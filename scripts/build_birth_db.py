"""Build the checked-in SQLite catalog from the editable JSON fixture."""

import csv
import json
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import NamedTemporaryFile

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
SCHEMA = """
CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE region (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL,
    longitude REAL NOT NULL, latitude REAL NOT NULL, births INTEGER NOT NULL CHECK(births > 0),
    life_expectancy REAL NOT NULL CHECK(life_expectancy > 0)
);
CREATE TABLE city (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL,
    latitude REAL NOT NULL CHECK(latitude BETWEEN -90 AND 90),
    longitude REAL NOT NULL CHECK(longitude BETWEEN -180 AND 180),
    population INTEGER NOT NULL CHECK(population > 0),
    coordinate_source TEXT NOT NULL, population_source TEXT NOT NULL
);
CREATE TABLE given_name (sex TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY (sex, name));
CREATE TABLE surname (female TEXT NOT NULL, male TEXT NOT NULL, PRIMARY KEY (female, male));
CREATE TABLE household (label TEXT PRIMARY KEY, parents INTEGER NOT NULL, older_children INTEGER NOT NULL);
CREATE TABLE job (label TEXT PRIMARY KEY);
CREATE TABLE parent_job (
    mother_title TEXT NOT NULL, father_title TEXT NOT NULL,
    mother_weight INTEGER NOT NULL CHECK(mother_weight > 0),
    father_weight INTEGER NOT NULL CHECK(father_weight > 0),
    PRIMARY KEY (mother_title, father_title)
);
CREATE TABLE income (label TEXT PRIMARY KEY);
"""


def build():
    data = json.loads((DATA_DIR / "birth-seed.json").read_text("utf-8"))
    with NamedTemporaryFile(dir=DATA_DIR, suffix=".sqlite3", delete=False) as temp:
        temporary_path = Path(temp.name)
    try:
        with closing(sqlite3.connect(temporary_path)) as db:
            db.executescript(SCHEMA)
            db.executemany("INSERT INTO metadata VALUES (?, ?)", (
                (key, str(data[key])) for key in ("year", "births_source", "life_expectancy_source")
            ))
            db.executemany("INSERT INTO region VALUES (?, ?, ?, ?, ?, ?, ?)", data["regions"])
            with (DATA_DIR / "cities.csv").open(encoding="utf-8", newline="") as cities:
                db.executemany(
                    """INSERT INTO city VALUES (
                        :id, :name, :region, :latitude, :longitude, :population,
                        :coordinate_source, :population_source
                    )""",
                    csv.DictReader(cities),
                )
            db.executemany("INSERT INTO given_name VALUES (?, ?)", (
                (sex, name) for sex, names in data["given_names"].items() for name in names
            ))
            db.executemany("INSERT INTO surname VALUES (?, ?)", data["surnames"])
            db.executemany("INSERT INTO household VALUES (?, ?, ?)", data["households"])
            db.executemany("INSERT INTO job VALUES (?)", ((job,) for job in data["jobs"]))
            db.executemany("INSERT INTO parent_job VALUES (?, ?, ?, ?)", data["parent_jobs"])
            db.executemany("INSERT INTO income VALUES (?)", ((income,) for income in data["incomes"]))
            db.commit()
        temporary_path.replace(DATA_DIR / "births.sqlite3")
    finally:
        temporary_path.unlink(missing_ok=True)


if __name__ == "__main__":
    build()
