import os
import shutil
import sqlite3
import statistics
from pathlib import Path
from typing import Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="UniResto API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "uniresto.db"
DB_PATH = Path(os.getenv("UNIRESTO_DB_PATH", DEFAULT_DB_PATH))


def prepare_db_path():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH != DEFAULT_DB_PATH and not DB_PATH.exists() and DEFAULT_DB_PATH.exists():
        shutil.copy2(DEFAULT_DB_PATH, DB_PATH)


def init_db():
    prepare_db_path()
    with sqlite3.connect(DB_PATH) as con:
        con.execute(
            """
            CREATE TABLE IF NOT EXISTS responses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                age INTEGER,
                gender TEXT,
                faculty TEXT,
                daily_budget REAL,
                willing_to_spend REAL,
                plates_wanted INTEGER,
                plates_affordable INTEGER,
                meals_per_week INTEGER,
                time_at_resto INTEGER,
                preferred_meal_time TEXT,
                satisfaction INTEGER,
                suggestions TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        con.commit()


init_db()


class SurveyResponse(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    faculty: Optional[str] = None
    daily_budget: Optional[float] = None
    willing_to_spend: Optional[float] = None
    plates_wanted: Optional[int] = None
    plates_affordable: Optional[int] = None
    meals_per_week: Optional[int] = None
    time_at_resto: Optional[int] = None
    preferred_meal_time: Optional[str] = None
    satisfaction: Optional[int] = None
    suggestions: Optional[str] = None


@app.post("/submit")
def submit(data: SurveyResponse):
    with sqlite3.connect(DB_PATH) as con:
        con.execute(
            """
            INSERT INTO responses
            (name, age, gender, faculty, daily_budget, willing_to_spend,
             plates_wanted, plates_affordable, meals_per_week, time_at_resto,
             preferred_meal_time, satisfaction, suggestions)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
            """,
            (
                data.name,
                data.age,
                data.gender,
                data.faculty,
                data.daily_budget,
                data.willing_to_spend,
                data.plates_wanted,
                data.plates_affordable,
                data.meals_per_week,
                data.time_at_resto,
                data.preferred_meal_time,
                data.satisfaction,
                data.suggestions,
            ),
        )
        con.commit()
    return {"status": "ok"}


def safe_avg(values):
    clean = [value for value in values if value is not None]
    return round(statistics.mean(clean), 2) if clean else 0


def distribution(values):
    clean = [value for value in values if value is not None]
    result = {}
    for value in clean:
        key = str(value)
        result[key] = result.get(key, 0) + 1
    return result


@app.get("/stats")
def stats():
    with sqlite3.connect(DB_PATH) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("SELECT * FROM responses").fetchall()

    if not rows:
        return {"total": 0}

    rows = [dict(row) for row in rows]

    def col(key):
        return [row[key] for row in rows]

    return {
        "total": len(rows),
        "avg_age": safe_avg(col("age")),
        "avg_daily_budget": safe_avg(col("daily_budget")),
        "avg_willing_to_spend": safe_avg(col("willing_to_spend")),
        "avg_plates_wanted": safe_avg(col("plates_wanted")),
        "avg_plates_affordable": safe_avg(col("plates_affordable")),
        "avg_meals_per_week": safe_avg(col("meals_per_week")),
        "avg_time_at_resto": safe_avg(col("time_at_resto")),
        "avg_satisfaction": safe_avg(col("satisfaction")),
        "gender_distribution": distribution(col("gender")),
        "meal_time_distribution": distribution(col("preferred_meal_time")),
        "satisfaction_distribution": distribution(col("satisfaction")),
        "faculty_distribution": distribution(col("faculty")),
        "plates_gap": round(safe_avg(col("plates_wanted")) - safe_avg(col("plates_affordable")), 2),
        "budget_gap": round(safe_avg(col("daily_budget")) - safe_avg(col("willing_to_spend")), 2),
    }


@app.get("/responses")
def all_responses():
    with sqlite3.connect(DB_PATH) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("SELECT * FROM responses ORDER BY created_at DESC").fetchall()
    return [dict(row) for row in rows]


def resolve_frontend_dir() -> Optional[Path]:
    candidates = [
        BASE_DIR / "frontend" / "dist",
        BASE_DIR / "frontend",
        BASE_DIR.parent / "frontend" / "dist",
        BASE_DIR.parent / "frontend",
    ]
    for candidate in candidates:
        if (candidate / "index.html").exists():
            return candidate
    return None


frontend_dir = resolve_frontend_dir()
if frontend_dir is not None:
    assets_dir = frontend_dir / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    def serve_frontend_file(full_path: str = ""):
        if full_path:
            candidate = frontend_dir / full_path
            if candidate.is_file():
                return FileResponse(candidate)
        return FileResponse(frontend_dir / "index.html")

    @app.get("/", include_in_schema=False)
    def serve_index():
        return serve_frontend_file()

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        return serve_frontend_file(full_path)
