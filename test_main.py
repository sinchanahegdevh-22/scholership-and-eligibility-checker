from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def base_student(**overrides):
    profile = {
        "name": "Test Student",
        "state": "Karnataka",
        "category": "OBC",
        "annual_income": 200000,
        "marks_percentage": 76.0,
        "gender": "Female",
        "has_disability": False,
        "course_level": "UG",
        "age": 19,
        "is_minority": False,
        "branch": "Engineering",
        "sort_by": "amount",
    }
    profile.update(overrides)
    return profile


def test_01_home_health_and_privacy():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["total_schemes_loaded"] >= 10
    assert "never stored" in data["privacy_notice"].lower()


def test_02_eligible_student_matches():
    res = client.post("/api/check-eligibility", json=base_student())
    assert res.status_code == 200
    data = res.json()
    names = [s["name"] for s in data["eligible_schemes"]]
    assert "AICTE Pragati Scholarship Scheme for Girl Students" in names
    assert "Karnataka SSP Post-Matric Scholarship (Backward Classes)" in names


def test_03_near_miss_marks_cutoff():
    # Central Sector requires 80%; 76% should trigger a 4% near-miss
    res = client.post("/api/check-eligibility", json=base_student(marks_percentage=76.0))
    assert res.status_code == 200
    near_names = [s["name"] for s in res.json()["near_miss_schemes"]]
    assert "Central Sector Scheme of Scholarships for College and University Students" in near_names


def test_04_near_miss_income_limit():
    # Karnataka SSP OBC limit is 250,000; 280,000 is within +50,000 tolerance
    res = client.post("/api/check-eligibility", json=base_student(annual_income=280000))
    assert res.status_code == 200
    near_names = [s["name"] for s in res.json()["near_miss_schemes"]]
    assert "Karnataka SSP Post-Matric Scholarship (Backward Classes)" in near_names


def test_05_state_exclusivity():
    # Maharashtra scheme must NOT appear for a Karnataka student
    res = client.post("/api/check-eligibility", json=base_student(state="Karnataka", category="GENERAL", annual_income=300000))
    assert res.status_code == 200
    all_names = [s["name"] for s in res.json()["eligible_schemes"]]
    assert not any("MahaDBT" in name for name in all_names)


def test_06_no_income_limit_scheme():
    # Student with 15,00,000 income and 92% marks should still qualify for no-income-cap merit award
    res = client.post("/api/check-eligibility", json=base_student(annual_income=1500000, marks_percentage=92.0))
    assert res.status_code == 200
    names = [s["name"] for s in res.json()["eligible_schemes"]]
    assert "National Means-cum-Merit / Top Class Merit Award (No Income Cap)" in names


def test_07_no_marks_cutoff_scheme():
    # Karnataka SC/ST scheme has min_marks=null; low marks (38%) should still qualify
    res = client.post("/api/check-eligibility", json=base_student(category="SC", marks_percentage=38.0))
    assert res.status_code == 200
    names = [s["name"] for s in res.json()["eligible_schemes"]]
    assert "Karnataka SSP SC/ST Post-Matric Scholarship (No Marks Cutoff)" in names


def test_08_expired_deadline_filtered_out():
    # UP scheme has deadline 2026-10-31 (expired) and must be excluded
    res = client.post("/api/check-eligibility", json=base_student(state="Uttar Pradesh", annual_income=100000))
    assert res.status_code == 200
    data = res.json()
    assert data["expired_schemes_filtered"] >= 1
    assert not any("Uttar Pradesh" in s["provider"] for s in data["eligible_schemes"])


def test_09_gender_and_branch_filtering():
    # Male Arts student should not get AICTE Pragati (Female + Engineering/Tech)
    res = client.post("/api/check-eligibility", json=base_student(gender="Male", branch="Arts"))
    assert res.status_code == 200
    names = [s["name"] for s in res.json()["eligible_schemes"]]
    assert "AICTE Pragati Scholarship Scheme for Girl Students" not in names


def test_10_sorting_by_amount_and_deadline():
    res_amt = client.post("/api/check-eligibility", json=base_student(sort_by="amount"))
    amounts = [s.get("amount_numeric", 0) for s in res_amt.json()["eligible_schemes"]]
    assert amounts == sorted(amounts, reverse=True)

    res_dl = client.post("/api/check-eligibility", json=base_student(sort_by="deadline"))
    deadlines = [s.get("deadline", "9999-12-31") for s in res_dl.json()["eligible_schemes"]]
    assert deadlines == sorted(deadlines)

def test_11_empty_result_for_high_income_low_marks():
    res = client.post(
        "/api/check-eligibility",
        json=base_student(state="Goa", category="GENERAL", annual_income=2500000, marks_percentage=40.0, gender="Male"),
    )
    assert res.status_code == 200
    data = res.json()
    assert data["eligible_count"] == 0
    assert data["near_miss_count"] == 0


def test_12_invalid_input_returns_422():
    res = client.post("/api/check-eligibility", json=base_student(marks_percentage=150.0, annual_income=-500))
    assert res.status_code == 422