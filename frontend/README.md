# Frontend: Scholarship & Eligibility Checker

Plain HTML, CSS and JavaScript. No build step, no installs.

## Files
- `index.html`  page structure (Home, Insights, API Setu, FAQs, login dialog)
- `styles.css`  design, dark mode, responsive layout, print/PDF layout
- `script.js`   form, API calls, results, translations (English, Kannada, Hindi), login and guest mode

## Run it
1. Start your backend:  `uvicorn main:app --reload`   (it must be at http://127.0.0.1:8000)
2. In this folder run:  `python -m http.server 8080`
3. Open http://localhost:8080

Use `localhost`, not a double-clicked file. Password hashing in the login demo needs it.

## The one place to edit: CONFIG at the top of script.js
- `API_BASE`   where your backend runs. Change it after deployment.
- `ENDPOINTS`  the four API paths.
- `VALUES`     the exact spellings your backend expects for category, gender, course level and branch.
- `buildPayload()`  the JSON sent to `/api/check-eligibility`.

## What the frontend expects back
`POST /api/check-eligibility` returns `eligible_schemes` and `near_miss_schemes`.
Each scheme can have: `name`, `provider`, `state`, `amount`, `amount_note` or `amount_text`,
`deadline` (YYYY-MM-DD), `official_url`, `verification`, `last_checked`, `manual_checks`, and for
near-misses `near_miss_reason`. Missing fields are skipped, nothing breaks.

## Login and guest mode
- Demo accounts live in this browser only (localStorage). Passwords are salted and SHA-256 hashed.
  This is for demonstrating the flow, it is not production security.
- Guest mode keeps nothing.
- To use real accounts, add `/api/register` and `/api/login` to main.py and set `AUTH_MODE: "api"`.

## Download as PDF
The button opens the browser's print dialog. Choose "Save as PDF". Only the results are printed.
