from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
import json
import csv
import glob
import os

app = FastAPI(title="Scholarship & Scheme Eligibility Engine")

# Restricted CORS: allow only local frontend origins instead of "*"
ALLOWED_ORIGINS = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:3000",
    "http://localhost:3000",
    "null"  # Allows opening index.html directly via file:// during local demos
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Load structured schemes from schemes.json
with open("schemes.json", "r", encoding="utf-8") as f:
    SCHEMES = json.load(f)


class StudentProfile(BaseModel):
    name: str = Field(..., min_length=1)
    state: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1)          # GENERAL, OBC, SC, ST, EWS, MINORITY
    annual_income: int = Field(..., ge=0)
    marks_percentage: float = Field(..., ge=0, le=100)
    gender: str = Field(..., min_length=1)            # Male, Female, Other
    has_disability: bool = False
    course_level: str = "UG"                          # UG, PG, Diploma
    age: int = Field(default=19, ge=10, le=60)
    is_minority: bool = False
    branch: str = "ALL"                               # Engineering, Medical, Commerce, ALL, etc.
    sort_by: str = "amount"                           # "amount" or "deadline"


@app.get("/")
def home():
    return {
        "status": "Scholarship Eligibility Engine running",
        "total_schemes_loaded": len(SCHEMES),
        "privacy_notice": "Stateless API: student profile inputs are processed in memory and never stored."
    }


def evaluate_deadline(deadline_str: str):
    """Returns (is_expired, closing_soon_7_days, days_left)."""
    try:
        dl_date = datetime.strptime(deadline_str, "%Y-%m-%d").date()
        days_left = (dl_date - date.today()).days
        if days_left < 0:
            return True, False, days_left
        return False, (0 <= days_left <= 7), days_left
    except (ValueError, TypeError):
        return False, False, 999


@app.post("/api/check-eligibility")
def check_eligibility(student: StudentProfile):
    eligible = []
    near_miss = []
    expired_skipped = 0

    for scheme in SCHEMES:
        # 1. Skip schemes whose application deadline has already passed
        is_expired, closing_soon, days_left = evaluate_deadline(scheme.get("deadline", ""))
        if is_expired:
            expired_skipped += 1
            continue

        # 2. Strict non-negotiable filters (State, Category, Gender, Disability, Course, Branch, Age, Minority)
        scheme_state = scheme.get("state", "ALL")
        if scheme_state != "ALL" and scheme_state.lower() != student.state.strip().lower():
            continue

        scheme_categories = [c.upper() for c in scheme.get("categories", [])]
        if student.category.strip().upper() not in scheme_categories:
            continue

        scheme_gender = scheme.get("gender", "ALL")
        if scheme_gender != "ALL" and scheme_gender.lower() != student.gender.strip().lower():
            continue

        if scheme.get("disability_required", False) and not student.has_disability:
            continue

        scheme_levels = [lvl.upper() for lvl in scheme.get("course_levels", ["UG", "PG", "DIPLOMA"])]
        if student.course_level.strip().upper() not in scheme_levels:
            continue

        scheme_branches = [b.lower() for b in scheme.get("branches", ["all"])]
        if "all" not in scheme_branches and student.branch.strip().lower() not in scheme_branches:
            continue

        min_age = scheme.get("min_age")
        max_age = scheme.get("max_age")
        if min_age is not None and student.age < min_age:
            continue
        if max_age is not None and student.age > max_age:
            continue

        if scheme.get("minority_required", False) and not (
            student.is_minority or student.category.strip().upper() == "MINORITY"
        ):
            continue

        # 3. Numeric thresholds (Handle None / null for no marks cutoff or no income limit)
        min_marks = scheme.get("min_marks")
        max_income = scheme.get("max_income")

        marks_gap = 0.0 if min_marks is None else (min_marks - student.marks_percentage)
        income_gap = 0 if max_income is None else (student.annual_income - max_income)

        enriched_scheme = {
            **scheme,
            "closing_in_7_days": closing_soon,
            "days_remaining": days_left
        }

        # 100% Match
        if marks_gap <= 0 and income_gap <= 0:
            eligible.append(enriched_scheme)
        # Near-Miss: Missed marks by <= 5% (with valid income)
        elif min_marks is not None and 0 < marks_gap <= 5 and income_gap <= 0:
            near_miss.append({
                **enriched_scheme,
                "near_miss_reason": f"Missed minimum marks cutoff by {round(marks_gap, 2)}%"
            })
        # Near-Miss: Exceeded income by <= Rs. 50,000 (with valid marks)
        elif max_income is not None and marks_gap <= 0 and 0 < income_gap <= 50000:
            near_miss.append({
                **enriched_scheme,
                "near_miss_reason": f"Annual income exceeds limit by ₹{income_gap:,}"
            })

    # 4. Sort results by amount (highest first) or deadline (earliest first)
    if student.sort_by.lower() == "deadline":
        eligible.sort(key=lambda s: s.get("deadline", "9999-12-31"))
        near_miss.sort(key=lambda s: s.get("deadline", "9999-12-31"))
    else:
        eligible.sort(key=lambda s: s.get("amount_numeric", 0), reverse=True)
        near_miss.sort(key=lambda s: s.get("amount_numeric", 0), reverse=True)

    return {
        "student_name": student.name,
        "eligible_count": len(eligible),
        "eligible_schemes": eligible,
        "near_miss_count": len(near_miss),
        "near_miss_schemes": near_miss,
        "expired_schemes_filtered": expired_skipped,
        "privacy_note": "Your personal details are not saved or logged."
    }


@app.get("/api/csv-analytics")
def get_csv_analytics():
    """Aggregates open government statistics (institution & beneficiary counts) across data/ CSVs."""
    csv_files = sorted(glob.glob("data/*.csv"))
    if not csv_files:
        return {"error": "No CSV files found in data/"}

    total_colleges = 0
    offering_count = 0
    sample_colleges = []
    files_processed = []

    for filepath in csv_files:
        files_processed.append(os.path.basename(filepath))
        with open(filepath, mode="r", encoding="latin-1", errors="ignore") as f:
            reader = csv.DictReader(f)
            for row in reader:
                if "offers_scholarship" in row or "college_name" in row:
                    total_colleges += 1
                    if str(row.get("offers_scholarship", "")).strip().upper() == "TRUE":
                        offering_count += 1
                    if len(sample_colleges) < 5 and row.get("college_name"):
                        sample_colleges.append({
                            "college_name": row.get("college_name", ""),
                            "survey_year": row.get("survey_year", ""),
                            "offers_scholarship": row.get("offers_scholarship", "")
                        })

    return {
        "note": "Statistical context from data.gov.in datasets (not used as eligibility rules).",
        "files_analyzed": files_processed,
        "total_institution_records": total_colleges,
        "colleges_offering_scholarships": offering_count,
        "sample_colleges": sample_colleges
    }


@app.post("/umang/apisetu/dept/cwsnapi/ws1/umangbenefit")
def umang_benefit_mock():
    """Contract-compatible simulation following official API Setu response schema."""
    return {
        "simulation_notice": "Mock endpoint following official API Setu JSON contract (live keys require government entity approval).",
        "rs": "S",
        "rc": "200",
        "rd": "Success",
        "pd": [
            {
                "stcd": "04",
                "fath_name": "SURESH KUMAR",
                "year": "2025-2026",
                "dob": "22/03/2007"
            }
        ]
    }