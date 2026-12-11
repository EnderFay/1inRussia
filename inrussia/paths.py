"""Paths to the game's checked-in assets and data."""

from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = PROJECT_ROOT / "data"
STORY_DIR = DATA_DIR / "stories"
WEB_DIR = PROJECT_ROOT / "web"
