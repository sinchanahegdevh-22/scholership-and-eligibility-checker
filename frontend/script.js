"use strict";
/* ==========================================================
   Scholarship & Eligibility Checker - frontend logic
   Plain JavaScript, no build step.
   1) Edit CONFIG below to match your backend.
   2) Open index.html with a local server (see README).
   ========================================================== */

const CONFIG = {
  API_BASE: "http://127.0.0.1:8000",
  ENDPOINTS: {
    health: "/",
    check: "/api/check-eligibility",
    analytics: "/api/csv-analytics",
    apisetu: "/umang/apisetu/dept/cwsnapi/ws1/umangbenefit",
    register: "/api/register",   // only used if AUTH_MODE = "api"
    login: "/api/login",         // only used if AUTH_MODE = "api"
  },
  AUTH_MODE: "local",            // "local" = demo accounts in this browser, "api" = your backend
  URGENT_DAYS: 7,
  REQUEST_TIMEOUT_MS: 15000,

  // Change these values if your backend expects different spellings.
  VALUES: {
    categories: ["General", "OBC", "SC", "ST", "EWS"],
    genders: { male: "Male", female: "Female", other: "Other" },
    levels: ["11", "12", "Diploma", "UG", "PG", "PhD"],
    branches: ["Engineering", "Medical", "Pharmacy", "Management", "Law", "Architecture", "Science", "Arts", "Commerce", "Other"],
  },

  // Turns the form values into the JSON your API receives.
  buildPayload(f) {
    return {
      name: f.name,
      state: f.state,
      category: f.category,
      annual_income: f.annual_income,
      marks_percentage: f.marks_percentage,
      gender: f.gender,
      has_disability: f.has_disability,
      course_level: f.course_level,
      age: f.age,
      is_minority: f.is_minority,
      branch: f.branch,
      stream: f.branch,          // sent under both names so either backend field works
    };
  },
};

const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];

/* ---------------------------------------------------------- translations */
const I18N = {
  en: {
    skip: "Skip to content", privacy: "Your eligibility details are processed in memory and never saved.",
    brand_1: "Scholarship &", brand_2: "Eligibility Checker", brand_full: "Scholarship & Eligibility Checker",
    nav_home: "Home", nav_insights: "Insights", nav_apisetu: "API Setu", nav_faq: "FAQs", lang_label: "Language",
    login: "Login", register: "Register", logout: "Log out", guest: "Continue as guest (no data saved)", guest_mode: "Guest mode",
    hero_chip: "Central and State government schemes", h1_a: "Find your", h1_b: "scholarship", h1_c: "today",
    hero_sub: "Check your eligibility for Central and State government scholarships in a few clicks.",
    pill_1: "Rule-based, explainable results", pill_2: "Scheme data loaded from the API", pill_3: "Near-miss insights",
    schemes_loaded: "{n} schemes loaded", api_offline: "API offline",
    form_title: "Check your scholarship eligibility", form_sub: "Fields marked * are required.",
    f_name: "Name", f_state: "State", f_category: "Category", f_income: "Annual family income (₹)", f_marks: "Marks percentage (%)",
    f_gender: "Gender", f_level: "Course level", f_age: "Age", f_branch: "Branch / stream", f_disability: "Do you have a disability?",
    f_minority: "Minority community?", f_sort: "Sort results by",
    ph_name: "Enter your name", ph_income: "Enter annual income", ph_marks: "Enter marks", ph_age: "Enter age",
    select: "Select", yes: "Yes", no: "No", male: "Male", female: "Female", other: "Other",
    sort_amount: "Highest amount", sort_deadline: "Earliest deadline",
    form_hint: "Your answers are sent to the checker only to compute results.", btn_check: "Check eligibility", btn_pdf: "Download results as PDF",
    err_required: "This field is required.", err_range: "Enter a value between {min} and {max}.",
    res_title: "Your results", res_eligible: "You are eligible", res_near: "Almost eligible", res_summary: "{e} eligible, {n} near-miss",
    res_none: "No matching schemes yet. Try adjusting your income, course level or category, or check the near-miss list.",
    res_for: "Results for {name}, {date}",
    apply: "Apply on official portal", docs: "Required documents", confirm: "Please confirm before applying",
    amount: "Amount", deadline: "Deadline", varies: "Varies by course", check_portal: "Check portal",
    closing: "Closing in {n} days", closes_today: "Closes today", all_india: "All India", level_state: "State", level_central: "Central",
    verified: "Verified source", unverified: "Confirm on portal", last_checked: "Last checked {d}",
    missing: "What is missing", err_title: "Could not get results", err_net: "The checker could not be reached at {url}. Start the backend (uvicorn main:app --reload) and try again.",
    err_server: "The server returned an error ({code}).",
    doc_aadhaar: "Aadhaar card", doc_bank: "Bank passbook linked to Aadhaar", doc_marks: "Latest marksheet", doc_photo: "Passport-size photo",
    doc_income: "Income certificate", doc_caste: "Caste certificate", doc_disability: "Disability certificate (UDID)", doc_minority: "Minority community certificate",
    doc_domicile: "Domicile or residence certificate", doc_fee: "Admission proof and fee receipt",
    disclaimer: "Always confirm criteria, amounts and dates on the official portal before applying. Scheme details can change.",
    strip_1: "Central and State schemes", strip_2: "Built on government datasets", strip_3: "Official links on every scheme", strip_4: "Guidance on documents",
    info1_t: "What you get", info1_a: "Schemes you qualify for, with reasons", info1_b: "Near-miss suggestions and what is missing", info1_c: "Deadlines, with closing-soon alerts", info1_d: "A document checklist for each scheme",
    info2_t: "Our data sources", info2_p: "Eligibility rules come from official scheme guidelines. Statistics on the Insights page come from data.gov.in datasets.", info2_btn: "View datasets",
    info3_t: "Our mission", info3_p: "To make scholarship access simple, transparent and open to every student in India.",
    ins_title: "Insights from government datasets", ins_note: "These are macro statistics from data.gov.in CSV files. They describe institutions and beneficiaries and are not used as eligibility rules.",
    reload: "Reload", ins_empty: "No statistics were returned.", ins_err: "Could not load statistics from {url}.",
    api_title: "API Setu simulation", api_note: "This calls a mock endpoint that follows the API Setu response format. It is not connected to a live government service.",
    api_req: "Request body (JSON)", api_res: "Response", api_run: "Send test request", api_badjson: "The request body is not valid JSON.",
    faq_title: "Frequently asked questions",
    faq_q1: "Is this the official scholarship portal?", faq_a1: "No. This site suggests schemes that match your details. You apply on the official portal linked on each result.",
    faq_q2: "What does near-miss mean?", faq_a2: "A near-miss scheme is one you narrowly fail on marks or income. The card shows exactly how far off you are.",
    faq_q3: "Do you save my details?", faq_a3: "No. Your answers are processed in memory to calculate results and are not stored. Demo accounts keep only a name, email and hashed password in your own browser.",
    faq_q4: "Why do some results say to confirm on the portal?", faq_a4: "Some scheme rules have not yet been checked against the official guideline. Those cards ask you to confirm before you apply.",
    faq_q5: "Can I apply for more than one scholarship?", faq_a5: "Often yes, but many schemes do not allow a second scholarship for the same course. Check each scheme's rules on its official page.",
    auth_title: "Welcome", email: "Email", password: "Password", or: "or",
    auth_fine: "Demo accounts live only in this browser. Passwords are hashed before storing.",
    auth_bad: "Email or password is incorrect.", auth_exists: "An account with this email already exists.", auth_fill: "Enter a valid email and a password of at least 6 characters.",
    auth_secure: "Open this page through http://localhost so the browser can hash passwords.", auth_done: "Account created. You are logged in.",
  },
  kn: {
    skip: "ವಿಷಯಕ್ಕೆ ಹೋಗಿ", privacy: "ನಿಮ್ಮ ಅರ್ಹತಾ ವಿವರಗಳನ್ನು ಮೆಮೊರಿಯಲ್ಲಿ ಮಾತ್ರ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ; ಎಂದಿಗೂ ಉಳಿಸುವುದಿಲ್ಲ.",
    brand_1: "ವಿದ್ಯಾರ್ಥಿವೇತನ &", brand_2: "ಅರ್ಹತಾ ಪರಿಶೀಲಕ", brand_full: "ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಅರ್ಹತಾ ಪರಿಶೀಲಕ",
    nav_home: "ಮುಖಪುಟ", nav_insights: "ಒಳನೋಟಗಳು", nav_apisetu: "API ಸೇತು", nav_faq: "ಪ್ರಶ್ನೋತ್ತರ", lang_label: "ಭಾಷೆ",
    login: "ಲಾಗಿನ್", register: "ನೋಂದಣಿ", logout: "ಲಾಗ್ ಔಟ್", guest: "ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಸಿ (ಏನನ್ನೂ ಉಳಿಸುವುದಿಲ್ಲ)", guest_mode: "ಅತಿಥಿ ಮೋಡ್",
    hero_chip: "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರದ ಯೋಜನೆಗಳು", h1_a: "ನಿಮ್ಮ", h1_b: "ವಿದ್ಯಾರ್ಥಿವೇತನವನ್ನು", h1_c: "ಇಂದೇ ಹುಡುಕಿ",
    hero_sub: "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರದ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳಿಗೆ ನಿಮ್ಮ ಅರ್ಹತೆಯನ್ನು ಕೆಲವೇ ಕ್ಲಿಕ್‌ಗಳಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    pill_1: "ನಿಯಮ ಆಧಾರಿತ, ವಿವರಿಸಬಹುದಾದ ಫಲಿತಾಂಶ", pill_2: "API ಯಿಂದ ಯೋಜನೆಗಳ ಮಾಹಿತಿ", pill_3: "ಸ್ವಲ್ಪದರಲ್ಲಿ ತಪ್ಪಿದ ಯೋಜನೆಗಳ ಒಳನೋಟ",
    schemes_loaded: "{n} ಯೋಜನೆಗಳು ಲೋಡ್ ಆಗಿವೆ", api_offline: "API ಲಭ್ಯವಿಲ್ಲ",
    form_title: "ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", form_sub: "* ಗುರುತಿರುವ ಕ್ಷೇತ್ರಗಳು ಕಡ್ಡಾಯ.",
    f_name: "ಹೆಸರು", f_state: "ರಾಜ್ಯ", f_category: "ವರ್ಗ", f_income: "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)", f_marks: "ಅಂಕಗಳ ಶೇಕಡಾ (%)",
    f_gender: "ಲಿಂಗ", f_level: "ಕೋರ್ಸ್ ಹಂತ", f_age: "ವಯಸ್ಸು", f_branch: "ವಿಭಾಗ / ಶಾಖೆ", f_disability: "ನಿಮಗೆ ಅಂಗವೈಕಲ್ಯ ಇದೆಯೇ?",
    f_minority: "ಅಲ್ಪಸಂಖ್ಯಾತ ಸಮುದಾಯವೇ?", f_sort: "ಫಲಿತಾಂಶ ವಿಂಗಡಣೆ",
    ph_name: "ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ", ph_income: "ವಾರ್ಷಿಕ ಆದಾಯ ನಮೂದಿಸಿ", ph_marks: "ಅಂಕಗಳನ್ನು ನಮೂದಿಸಿ", ph_age: "ವಯಸ್ಸು ನಮೂದಿಸಿ",
    select: "ಆಯ್ಕೆಮಾಡಿ", yes: "ಹೌದು", no: "ಇಲ್ಲ", male: "ಪುರುಷ", female: "ಮಹಿಳೆ", other: "ಇತರೆ",
    sort_amount: "ಅತ್ಯಧಿಕ ಮೊತ್ತ", sort_deadline: "ಹತ್ತಿರದ ಕೊನೆಯ ದಿನಾಂಕ",
    form_hint: "ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಫಲಿತಾಂಶ ಲೆಕ್ಕಹಾಕಲು ಮಾತ್ರ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.", btn_check: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", btn_pdf: "ಫಲಿತಾಂಶವನ್ನು PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    err_required: "ಈ ಕ್ಷೇತ್ರ ಕಡ್ಡಾಯ.", err_range: "{min} ಮತ್ತು {max} ನಡುವಿನ ಮೌಲ್ಯ ನಮೂದಿಸಿ.",
    res_title: "ನಿಮ್ಮ ಫಲಿತಾಂಶ", res_eligible: "ನೀವು ಅರ್ಹರಾಗಿರುವ ಯೋಜನೆಗಳು", res_near: "ಸ್ವಲ್ಪದರಲ್ಲಿ ತಪ್ಪಿದ ಯೋಜನೆಗಳು", res_summary: "{e} ಅರ್ಹ, {n} ಸ್ವಲ್ಪದರಲ್ಲಿ ತಪ್ಪಿದ",
    res_none: "ಹೊಂದುವ ಯೋಜನೆಗಳು ಸಿಗಲಿಲ್ಲ. ಆದಾಯ, ಕೋರ್ಸ್ ಹಂತ ಅಥವಾ ವರ್ಗವನ್ನು ಬದಲಿಸಿ ನೋಡಿ.",
    res_for: "{name} ಅವರ ಫಲಿತಾಂಶ, {date}",
    apply: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ", docs: "ಅಗತ್ಯ ದಾಖಲೆಗಳು", confirm: "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ದೃಢಪಡಿಸಿ",
    amount: "ಮೊತ್ತ", deadline: "ಕೊನೆಯ ದಿನಾಂಕ", varies: "ಕೋರ್ಸ್ ಪ್ರಕಾರ ಬದಲಾಗುತ್ತದೆ", check_portal: "ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಡಿ",
    closing: "{n} ದಿನಗಳಲ್ಲಿ ಮುಕ್ತಾಯ", closes_today: "ಇಂದು ಮುಕ್ತಾಯ", all_india: "ಇಡೀ ಭಾರತ", level_state: "ರಾಜ್ಯ", level_central: "ಕೇಂದ್ರ",
    verified: "ಪರಿಶೀಲಿತ ಮೂಲ", unverified: "ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಿ", last_checked: "ಕೊನೆಯ ಪರಿಶೀಲನೆ {d}",
    missing: "ಏನು ಕೊರತೆ ಇದೆ", err_title: "ಫಲಿತಾಂಶ ಪಡೆಯಲಾಗಲಿಲ್ಲ", err_net: "{url} ನಲ್ಲಿ ಪರಿಶೀಲಕವನ್ನು ತಲುಪಲಾಗಲಿಲ್ಲ. ಬ್ಯಾಕೆಂಡ್ ಪ್ರಾರಂಭಿಸಿ (uvicorn main:app --reload) ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    err_server: "ಸರ್ವರ್ ದೋಷ ಹಿಂತಿರುಗಿಸಿದೆ ({code}).",
    doc_aadhaar: "ಆಧಾರ್ ಕಾರ್ಡ್", doc_bank: "ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", doc_marks: "ಇತ್ತೀಚಿನ ಅಂಕಪಟ್ಟಿ", doc_photo: "ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಫೋಟೋ",
    doc_income: "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ", doc_caste: "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ", doc_disability: "ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ (UDID)", doc_minority: "ಅಲ್ಪಸಂಖ್ಯಾತ ಸಮುದಾಯ ಪ್ರಮಾಣಪತ್ರ",
    doc_domicile: "ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ", doc_fee: "ಪ್ರವೇಶ ಪುರಾವೆ ಮತ್ತು ಶುಲ್ಕ ರಸೀದಿ",
    disclaimer: "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಮಾನದಂಡ, ಮೊತ್ತ ಮತ್ತು ದಿನಾಂಕಗಳನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಿ. ಯೋಜನೆಯ ವಿವರಗಳು ಬದಲಾಗಬಹುದು.",
    strip_1: "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳು", strip_2: "ಸರ್ಕಾರಿ ಡೇಟಾಸೆಟ್‌ಗಳ ಆಧಾರ", strip_3: "ಪ್ರತಿ ಯೋಜನೆಗೂ ಅಧಿಕೃತ ಲಿಂಕ್", strip_4: "ದಾಖಲೆಗಳ ಮಾರ್ಗದರ್ಶನ",
    info1_t: "ನಿಮಗೆ ಸಿಗುವುದು", info1_a: "ನೀವು ಅರ್ಹರಾದ ಯೋಜನೆಗಳು, ಕಾರಣಗಳೊಂದಿಗೆ", info1_b: "ಸ್ವಲ್ಪದರಲ್ಲಿ ತಪ್ಪಿದ ಯೋಜನೆಗಳು ಮತ್ತು ಕೊರತೆ", info1_c: "ಕೊನೆಯ ದಿನಾಂಕಗಳು, ಶೀಘ್ರ ಮುಕ್ತಾಯದ ಎಚ್ಚರಿಕೆಯೊಂದಿಗೆ", info1_d: "ಪ್ರತಿ ಯೋಜನೆಗೆ ದಾಖಲೆಗಳ ಪಟ್ಟಿ",
    info2_t: "ನಮ್ಮ ಡೇಟಾ ಮೂಲಗಳು", info2_p: "ಅರ್ಹತಾ ನಿಯಮಗಳು ಅಧಿಕೃತ ಯೋಜನಾ ಮಾರ್ಗಸೂಚಿಗಳಿಂದ ಬರುತ್ತವೆ. ಒಳನೋಟಗಳ ಪುಟದ ಅಂಕಿಅಂಶಗಳು data.gov.in ಡೇಟಾಸೆಟ್‌ಗಳಿಂದ ಬರುತ್ತವೆ.", info2_btn: "ಡೇಟಾಸೆಟ್ ನೋಡಿ",
    info3_t: "ನಮ್ಮ ಧ್ಯೇಯ", info3_p: "ಭಾರತದ ಪ್ರತಿಯೊಬ್ಬ ವಿದ್ಯಾರ್ಥಿಗೂ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪಡೆಯುವುದನ್ನು ಸರಳ ಮತ್ತು ಪಾರದರ್ಶಕವಾಗಿಸುವುದು.",
    ins_title: "ಸರ್ಕಾರಿ ಡೇಟಾಸೆಟ್‌ಗಳ ಒಳನೋಟಗಳು", ins_note: "ಇವು data.gov.in CSV ಕಡತಗಳ ಒಟ್ಟು ಅಂಕಿಅಂಶಗಳು. ಇವು ಸಂಸ್ಥೆಗಳು ಮತ್ತು ಫಲಾನುಭವಿಗಳನ್ನು ವಿವರಿಸುತ್ತವೆ; ಅರ್ಹತಾ ನಿಯಮಗಳಾಗಿ ಬಳಸುವುದಿಲ್ಲ.",
    reload: "ಮರುಲೋಡ್", ins_empty: "ಯಾವುದೇ ಅಂಕಿಅಂಶ ಸಿಗಲಿಲ್ಲ.", ins_err: "{url} ನಿಂದ ಅಂಕಿಅಂಶ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ.",
    api_title: "API ಸೇತು ಸಿಮ್ಯುಲೇಶನ್", api_note: "ಇದು API ಸೇತು ಪ್ರತಿಕ್ರಿಯೆ ರೂಪವನ್ನು ಅನುಸರಿಸುವ ಮಾಕ್ ಎಂಡ್‌ಪಾಯಿಂಟ್ ಅನ್ನು ಕರೆಯುತ್ತದೆ. ಇದು ನೇರ ಸರ್ಕಾರಿ ಸೇವೆಗೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.",
    api_req: "ವಿನಂತಿ ಬಾಡಿ (JSON)", api_res: "ಪ್ರತಿಕ್ರಿಯೆ", api_run: "ಪರೀಕ್ಷಾ ವಿನಂತಿ ಕಳುಹಿಸಿ", api_badjson: "ವಿನಂತಿ ಬಾಡಿ ಮಾನ್ಯ JSON ಅಲ್ಲ.",
    faq_title: "ಪದೇ ಪದೇ ಕೇಳುವ ಪ್ರಶ್ನೆಗಳು",
    faq_q1: "ಇದು ಅಧಿಕೃತ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ ಆಗಿದೆಯೇ?", faq_a1: "ಇಲ್ಲ. ಈ ತಾಣ ನಿಮ್ಮ ವಿವರಗಳಿಗೆ ಹೊಂದುವ ಯೋಜನೆಗಳನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಪ್ರತಿ ಫಲಿತಾಂಶದಲ್ಲಿರುವ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    faq_q2: "ಸ್ವಲ್ಪದರಲ್ಲಿ ತಪ್ಪಿದ ಎಂದರೇನು?", faq_a2: "ಅಂಕ ಅಥವಾ ಆದಾಯದಲ್ಲಿ ಸ್ವಲ್ಪದರಲ್ಲಿ ಅರ್ಹತೆ ತಪ್ಪಿದ ಯೋಜನೆ. ಕಾರ್ಡ್ ನೀವು ಎಷ್ಟು ಹಿಂದಿದ್ದೀರಿ ಎಂದು ತೋರಿಸುತ್ತದೆ.",
    faq_q3: "ನನ್ನ ವಿವರಗಳನ್ನು ಉಳಿಸುತ್ತೀರಾ?", faq_a3: "ಇಲ್ಲ. ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಫಲಿತಾಂಶ ಲೆಕ್ಕಹಾಕಲು ಮೆಮೊರಿಯಲ್ಲಿ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ಡೆಮೊ ಖಾತೆಗಳು ಹೆಸರು, ಇಮೇಲ್ ಮತ್ತು ಹ್ಯಾಶ್ ಮಾಡಿದ ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇಡುತ್ತವೆ.",
    faq_q4: "ಕೆಲವು ಫಲಿತಾಂಶಗಳು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಲು ಏಕೆ ಹೇಳುತ್ತವೆ?", faq_a4: "ಕೆಲವು ಯೋಜನೆಗಳ ನಿಯಮಗಳನ್ನು ಇನ್ನೂ ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಯೊಂದಿಗೆ ಹೋಲಿಸಿಲ್ಲ. ಅಂತಹ ಕಾರ್ಡ್‌ಗಳು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ದೃಢಪಡಿಸಲು ಕೇಳುತ್ತವೆ.",
    faq_q5: "ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದೇ?", faq_a5: "ಹೆಚ್ಚಾಗಿ ಹೌದು, ಆದರೆ ಅನೇಕ ಯೋಜನೆಗಳು ಒಂದೇ ಕೋರ್ಸ್‌ಗೆ ಎರಡನೇ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅನುಮತಿಸುವುದಿಲ್ಲ. ಪ್ರತಿ ಯೋಜನೆಯ ನಿಯಮಗಳನ್ನು ಅಧಿಕೃತ ಪುಟದಲ್ಲಿ ನೋಡಿ.",
    auth_title: "ಸ್ವಾಗತ", email: "ಇಮೇಲ್", password: "ಪಾಸ್‌ವರ್ಡ್", or: "ಅಥವಾ",
    auth_fine: "ಡೆಮೊ ಖಾತೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇರುತ್ತವೆ. ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಉಳಿಸುವ ಮೊದಲು ಹ್ಯಾಶ್ ಮಾಡಲಾಗುತ್ತದೆ.",
    auth_bad: "ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.", auth_exists: "ಈ ಇಮೇಲ್‌ನ ಖಾತೆ ಈಗಾಗಲೇ ಇದೆ.", auth_fill: "ಮಾನ್ಯ ಇಮೇಲ್ ಮತ್ತು ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.",
    auth_secure: "ಬ್ರೌಸರ್ ಪಾಸ್‌ವರ್ಡ್ ಹ್ಯಾಶ್ ಮಾಡಲು ಈ ಪುಟವನ್ನು http://localhost ಮೂಲಕ ತೆರೆಯಿರಿ.", auth_done: "ಖಾತೆ ರಚಿಸಲಾಗಿದೆ. ನೀವು ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ.",
  },
  hi: {
    skip: "मुख्य सामग्री पर जाएँ", privacy: "आपकी पात्रता संबंधी जानकारी केवल मेमोरी में प्रोसेस होती है और कभी सहेजी नहीं जाती।",
    brand_1: "छात्रवृत्ति &", brand_2: "पात्रता जाँचकर्ता", brand_full: "छात्रवृत्ति और पात्रता जाँचकर्ता",
    nav_home: "होम", nav_insights: "इनसाइट्स", nav_apisetu: "API सेतु", nav_faq: "सामान्य प्रश्न", lang_label: "भाषा",
    login: "लॉगिन", register: "रजिस्टर", logout: "लॉग आउट", guest: "अतिथि के रूप में जारी रखें (कुछ सहेजा नहीं जाएगा)", guest_mode: "अतिथि मोड",
    hero_chip: "केंद्र और राज्य सरकार की योजनाएँ", h1_a: "अपनी", h1_b: "छात्रवृत्ति", h1_c: "आज ही खोजें",
    hero_sub: "केंद्र और राज्य सरकार की छात्रवृत्तियों के लिए अपनी पात्रता कुछ ही क्लिक में जाँचें।",
    pill_1: "नियम-आधारित, समझाने योग्य परिणाम", pill_2: "API से योजनाओं का डेटा", pill_3: "नियर-मिस इनसाइट्स",
    schemes_loaded: "{n} योजनाएँ लोड हुईं", api_offline: "API उपलब्ध नहीं",
    form_title: "अपनी छात्रवृत्ति पात्रता जाँचें", form_sub: "* वाले क्षेत्र अनिवार्य हैं।",
    f_name: "नाम", f_state: "राज्य", f_category: "श्रेणी", f_income: "वार्षिक पारिवारिक आय (₹)", f_marks: "अंक प्रतिशत (%)",
    f_gender: "लिंग", f_level: "पाठ्यक्रम स्तर", f_age: "आयु", f_branch: "शाखा / स्ट्रीम", f_disability: "क्या आपको कोई दिव्यांगता है?",
    f_minority: "अल्पसंख्यक समुदाय?", f_sort: "परिणाम क्रमबद्ध करें",
    ph_name: "अपना नाम दर्ज करें", ph_income: "वार्षिक आय दर्ज करें", ph_marks: "अंक दर्ज करें", ph_age: "आयु दर्ज करें",
    select: "चुनें", yes: "हाँ", no: "नहीं", male: "पुरुष", female: "महिला", other: "अन्य",
    sort_amount: "सबसे अधिक राशि", sort_deadline: "सबसे नज़दीकी अंतिम तिथि",
    form_hint: "आपके उत्तर केवल परिणाम निकालने के लिए भेजे जाते हैं।", btn_check: "पात्रता जाँचें", btn_pdf: "परिणाम PDF में डाउनलोड करें",
    err_required: "यह क्षेत्र अनिवार्य है।", err_range: "{min} से {max} के बीच मान दर्ज करें।",
    res_title: "आपके परिणाम", res_eligible: "आप इन योजनाओं के पात्र हैं", res_near: "थोड़े अंतर से चूकी योजनाएँ", res_summary: "{e} पात्र, {n} नियर-मिस",
    res_none: "अभी कोई मेल खाती योजना नहीं मिली। आय, पाठ्यक्रम स्तर या श्रेणी बदलकर देखें।",
    res_for: "{name} के परिणाम, {date}",
    apply: "आधिकारिक पोर्टल पर आवेदन करें", docs: "आवश्यक दस्तावेज़", confirm: "आवेदन से पहले पुष्टि करें",
    amount: "राशि", deadline: "अंतिम तिथि", varies: "पाठ्यक्रम के अनुसार बदलती है", check_portal: "पोर्टल देखें",
    closing: "{n} दिन में बंद", closes_today: "आज बंद हो रहा है", all_india: "पूरा भारत", level_state: "राज्य", level_central: "केंद्र",
    verified: "सत्यापित स्रोत", unverified: "पोर्टल पर पुष्टि करें", last_checked: "अंतिम जाँच {d}",
    missing: "क्या कमी है", err_title: "परिणाम नहीं मिल सके", err_net: "{url} पर चेकर से संपर्क नहीं हो सका। बैकएंड चालू करें (uvicorn main:app --reload) और फिर कोशिश करें।",
    err_server: "सर्वर ने त्रुटि लौटाई ({code})।",
    doc_aadhaar: "आधार कार्ड", doc_bank: "आधार से जुड़ी बैंक पासबुक", doc_marks: "नवीनतम अंकपत्र", doc_photo: "पासपोर्ट साइज़ फ़ोटो",
    doc_income: "आय प्रमाण पत्र", doc_caste: "जाति प्रमाण पत्र", doc_disability: "दिव्यांगता प्रमाण पत्र (UDID)", doc_minority: "अल्पसंख्यक समुदाय प्रमाण पत्र",
    doc_domicile: "निवास प्रमाण पत्र", doc_fee: "प्रवेश प्रमाण और फीस रसीद",
    disclaimer: "आवेदन से पहले मानदंड, राशि और तिथियाँ आधिकारिक पोर्टल पर अवश्य जाँचें। योजना की जानकारी बदल सकती है।",
    strip_1: "केंद्र और राज्य की योजनाएँ", strip_2: "सरकारी डेटासेट पर आधारित", strip_3: "हर योजना पर आधिकारिक लिंक", strip_4: "दस्तावेज़ों पर मार्गदर्शन",
    info1_t: "आपको क्या मिलेगा", info1_a: "आप जिन योजनाओं के पात्र हैं, कारण सहित", info1_b: "नियर-मिस सुझाव और क्या कमी है", info1_c: "अंतिम तिथियाँ, जल्द बंद होने की चेतावनी सहित", info1_d: "हर योजना के लिए दस्तावेज़ सूची",
    info2_t: "हमारे डेटा स्रोत", info2_p: "पात्रता नियम आधिकारिक योजना दिशानिर्देशों से लिए गए हैं। इनसाइट्स पेज के आँकड़े data.gov.in डेटासेट से हैं।", info2_btn: "डेटासेट देखें",
    info3_t: "हमारा उद्देश्य", info3_p: "भारत के हर विद्यार्थी के लिए छात्रवृत्ति पाना सरल, पारदर्शी और सुलभ बनाना।",
    ins_title: "सरकारी डेटासेट से इनसाइट्स", ins_note: "ये data.gov.in CSV फ़ाइलों के समग्र आँकड़े हैं। ये संस्थानों और लाभार्थियों का विवरण देते हैं और पात्रता नियम के रूप में उपयोग नहीं होते।",
    reload: "रीलोड", ins_empty: "कोई आँकड़ा नहीं मिला।", ins_err: "{url} से आँकड़े लोड नहीं हो सके।",
    api_title: "API सेतु सिमुलेशन", api_note: "यह API सेतु के प्रतिक्रिया प्रारूप वाले मॉक एंडपॉइंट को कॉल करता है। यह किसी लाइव सरकारी सेवा से जुड़ा नहीं है।",
    api_req: "रिक्वेस्ट बॉडी (JSON)", api_res: "प्रतिक्रिया", api_run: "टेस्ट रिक्वेस्ट भेजें", api_badjson: "रिक्वेस्ट बॉडी मान्य JSON नहीं है।",
    faq_title: "अक्सर पूछे जाने वाले प्रश्न",
    faq_q1: "क्या यह आधिकारिक छात्रवृत्ति पोर्टल है?", faq_a1: "नहीं। यह साइट आपकी जानकारी से मेल खाती योजनाएँ सुझाती है। आवेदन हर परिणाम पर दिए आधिकारिक पोर्टल पर करें।",
    faq_q2: "नियर-मिस का क्या मतलब है?", faq_a2: "नियर-मिस वह योजना है जिसमें आप अंकों या आय में थोड़े अंतर से चूक जाते हैं। कार्ड दिखाता है कि अंतर कितना है।",
    faq_q3: "क्या आप मेरी जानकारी सहेजते हैं?", faq_a3: "नहीं। आपके उत्तर केवल परिणाम निकालने के लिए मेमोरी में प्रोसेस होते हैं। डेमो खाते आपके अपने ब्राउज़र में सिर्फ़ नाम, ईमेल और हैश किया पासवर्ड रखते हैं।",
    faq_q4: "कुछ परिणाम पोर्टल पर पुष्टि करने को क्यों कहते हैं?", faq_a4: "कुछ योजनाओं के नियम अभी आधिकारिक दिशानिर्देश से मिलाए नहीं गए हैं। ऐसे कार्ड आवेदन से पहले पुष्टि करने को कहते हैं।",
    faq_q5: "क्या मैं एक से अधिक छात्रवृत्ति के लिए आवेदन कर सकता हूँ?", faq_a5: "अक्सर हाँ, लेकिन कई योजनाएँ एक ही पाठ्यक्रम के लिए दूसरी छात्रवृत्ति की अनुमति नहीं देतीं। हर योजना के नियम उसके आधिकारिक पेज पर देखें।",
    auth_title: "स्वागत है", email: "ईमेल", password: "पासवर्ड", or: "या",
    auth_fine: "डेमो खाते केवल इसी ब्राउज़र में रहते हैं। पासवर्ड सहेजने से पहले हैश किए जाते हैं।",
    auth_bad: "ईमेल या पासवर्ड गलत है।", auth_exists: "इस ईमेल से खाता पहले से मौजूद है।", auth_fill: "मान्य ईमेल और कम से कम 6 अक्षर का पासवर्ड दर्ज करें।",
    auth_secure: "ब्राउज़र पासवर्ड हैश कर सके, इसके लिए यह पेज http://localhost से खोलें।", auth_done: "खाता बन गया। आप लॉगिन हैं।",
  },
};

/* ---------------------------------------------------------- helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, area = localStorage) { try { return area.getItem(k); } catch { return null; } },
  set(k, v, area = localStorage) { try { area.setItem(k, v); } catch { /* storage blocked */ } },
  del(k, area = localStorage) { try { area.removeItem(k); } catch { /* ignore */ } },
};
const state = { lang: "en", results: null, form: null, insightsLoaded: false };
const t = (key, vars = {}) => {
  const s = (I18N[state.lang] && I18N[state.lang][key]) ?? I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
};
const url = (p) => CONFIG.API_BASE.replace(/\/$/, "") + p;

async function api(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CONFIG.REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url(path), { ...options, signal: ctrl.signal, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
    let data = null;
    try { data = await res.json(); } catch { /* non-JSON body */ }
    return { ok: res.ok, status: res.status, data };
  } finally { clearTimeout(timer); }
}

/* ---------------------------------------------------------- language */
function fillSelect(sel, options, placeholder = true) {
  const prev = sel.value;
  sel.innerHTML = (placeholder ? `<option value="">${esc(t("select"))}</option>` : "") +
    options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("");
  if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
}
function buildSelects() {
  fillSelect($("#f-state"), STATES.map((s) => ({ value: s, label: s })));
  fillSelect($("#f-category"), CONFIG.VALUES.categories.map((c) => ({ value: c, label: c })));
  const g = CONFIG.VALUES.genders;
  fillSelect($("#f-gender"), [{ value: g.male, label: t("male") }, { value: g.female, label: t("female") }, { value: g.other, label: t("other") }]);
  fillSelect($("#f-level"), CONFIG.VALUES.levels.map((l) => ({ value: l, label: l === "11" ? "Class 11" : l === "12" ? "Class 12" : l })));
  fillSelect($("#f-branch"), CONFIG.VALUES.branches.map((b) => ({ value: b, label: b })));
  fillSelect($("#f-disability"), [{ value: "no", label: t("no") }, { value: "yes", label: t("yes") }]);
  fillSelect($("#f-minority"), [{ value: "no", label: t("no") }, { value: "yes", label: t("yes") }]);
  fillSelect($("#f-sort"), [{ value: "amount", label: t("sort_amount") }, { value: "deadline", label: t("sort_deadline") }], false);
}
function applyLang(lang) {
  state.lang = I18N[lang] ? lang : "en";
  document.documentElement.lang = state.lang;
  store.set("sec_lang", state.lang);
  $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $("#lang").value = state.lang;
  document.title = t("brand_full");
  buildSelects();
  renderAuthArea();
  setHealth(state.health);
  if (state.results) renderResults();
  if (state.insightsLoaded && state.insightsData) renderInsights(state.insightsData);
}

/* ---------------------------------------------------------- theme */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  store.set("sec_theme", theme);
}

/* ---------------------------------------------------------- routing */
function showView(name) {
  const views = ["home", "insights", "apisetu", "faq"];
  if (!views.includes(name)) name = "home";
  views.forEach((v) => { $("#view-" + v).hidden = v !== name; });
  $$(".nav a").forEach((a) => {
    if (a.dataset.viewLink === name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (name === "insights" && !state.insightsLoaded) loadInsights();
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", () => showView(location.hash.slice(1)));

/* ---------------------------------------------------------- health */
function setHealth(h) {
  state.health = h;
  const el = $("#schemes-count");
  if (!el) return;
  if (h && h.ok) el.textContent = t("schemes_loaded", { n: h.n ?? "–" });
  else if (h && !h.ok) el.textContent = t("api_offline");
  else el.textContent = t("pill_2");
}
async function pingHealth() {
  try {
    const r = await api(CONFIG.ENDPOINTS.health);
    const n = r.data && (r.data.total_schemes_loaded ?? r.data.schemes_loaded);
    setHealth({ ok: r.ok, n });
  } catch { setHealth({ ok: false }); }
}

/* ---------------------------------------------------------- auth (demo) */
const Auth = {
  session() { try { return JSON.parse(store.get("sec_session", sessionStorage) || "null"); } catch { return null; } },
  users() { try { return JSON.parse(store.get("sec_users") || "{}"); } catch { return {}; } },
  async hash(text, salt) {
    if (!(window.crypto && crypto.subtle)) throw new Error("no-subtle");
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  },
  async register(name, email, pass) {
    if (CONFIG.AUTH_MODE === "api") {
      const r = await api(CONFIG.ENDPOINTS.register, { method: "POST", body: JSON.stringify({ name, email, password: pass }) });
      if (!r.ok) throw new Error("auth_exists");
      return { name: (r.data && r.data.name) || name, email };
    }
    const users = this.users();
    if (users[email]) throw new Error("auth_exists");
    const salt = crypto.getRandomValues(new Uint8Array(8)).join("");
    users[email] = { name: name || email.split("@")[0], salt, hash: await this.hash(pass, salt) };
    store.set("sec_users", JSON.stringify(users));
    return { name: users[email].name, email };
  },
  async login(email, pass) {
    if (CONFIG.AUTH_MODE === "api") {
      const r = await api(CONFIG.ENDPOINTS.login, { method: "POST", body: JSON.stringify({ email, password: pass }) });
      if (!r.ok) throw new Error("auth_bad");
      return { name: (r.data && r.data.name) || email, email };
    }
    const u = this.users()[email];
    if (!u || (await this.hash(pass, u.salt)) !== u.hash) throw new Error("auth_bad");
    return { name: u.name, email };
  },
  start(session) { store.set("sec_session", JSON.stringify(session), sessionStorage); renderAuthArea(); prefillName(); },
  end() { store.del("sec_session", sessionStorage); renderAuthArea(); },
};
function prefillName() {
  const s = Auth.session();
  const input = $("#f-name");
  if (s && s.name && !s.guest && !input.value) input.value = s.name;
}
function renderAuthArea() {
  const s = Auth.session();
  const box = $("#auth-area");
  if (!s) {
    box.innerHTML = `<button id="open-auth" class="btn btn-solid btn-sm" type="button"><svg class="ico"><use href="#i-user"/></svg><span>${esc(t("login"))}</span></button>`;
    $("#open-auth").addEventListener("click", openAuth);
    return;
  }
  const label = s.guest ? t("guest_mode") : s.name;
  box.innerHTML = `<span class="who ${s.guest ? "guest" : ""}">${esc(label)}</span><button id="logout" class="btn btn-ghost btn-sm" type="button">${esc(s.guest ? t("login") : t("logout"))}</button>`;
  $("#logout").addEventListener("click", () => { if (s.guest) { Auth.end(); openAuth(); } else Auth.end(); });
}
let authMode = "login";
function setAuthMode(mode) {
  authMode = mode;
  $$("#auth-dialog [role=tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === mode)));
  $("#auth-name-row").hidden = mode !== "register";
  const label = t(mode === "login" ? "login" : "register");
  $("#auth-submit").textContent = label;
  $("#a-pass").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("#auth-msg").textContent = "";
}
function openAuth() { setAuthMode("login"); $("#auth-dialog").showModal(); $("#a-email").focus(); }

/* ---------------------------------------------------------- form */
const RULES = { "f-income": [0, 100000000], "f-marks": [0, 100], "f-age": [5, 100] };
function validateForm(form) {
  let first = null;
  $$(".field", form).forEach((f) => {
    f.classList.remove("invalid");
    const old = $(".err", f); if (old) old.remove();
  });
  $$("input, select", form).forEach((el) => {
    if (!el.required && !RULES[el.id]) return;
    let msg = "";
    if (el.required && !String(el.value).trim()) msg = t("err_required");
    else if (RULES[el.id]) {
      const [min, max] = RULES[el.id]; const v = Number(el.value);
      if (Number.isNaN(v) || v < min || v > max) msg = t("err_range", { min, max });
    }
    if (msg) {
      const field = el.closest(".field");
      field.classList.add("invalid");
      field.insertAdjacentHTML("beforeend", `<span class="err">${esc(msg)}</span>`);
      first = first || el;
    }
  });
  if (first) first.focus();
  return !first;
}
function readForm(form) {
  const v = (id) => $("#" + id, form).value;
  return {
    name: v("f-name").trim(), state: v("f-state"), category: v("f-category"),
    annual_income: Number(v("f-income")), marks_percentage: Number(v("f-marks")),
    gender: v("f-gender"), has_disability: v("f-disability") === "yes",
    course_level: v("f-level"), age: Number(v("f-age")),
    is_minority: v("f-minority") === "yes", branch: v("f-branch"),
  };
}
async function onSubmit(e) {
  e.preventDefault();
  const form = e.currentTarget;
  if (!validateForm(form)) return;
  const btn = $("#submit-btn");
  const values = readForm(form);
  state.form = values;
  btn.classList.add("loading"); btn.disabled = true;
  showResultsSkeleton();
  try {
    const r = await api(CONFIG.ENDPOINTS.check, { method: "POST", body: JSON.stringify(CONFIG.buildPayload(values)) });
    if (!r.ok) { showError(r); return; }
    state.results = {
      eligible: (r.data && (r.data.eligible_schemes || r.data.recommended)) || [],
      near: (r.data && (r.data.near_miss_schemes || r.data.almost_eligible)) || [],
    };
    renderResults();
    $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch {
    showError(null);
  } finally {
    btn.classList.remove("loading"); btn.disabled = false;
  }
}

/* ---------------------------------------------------------- results */
function showResultsSkeleton() {
  state.results = null;
  const box = $("#results"); box.hidden = false;
  $("#results-body").innerHTML = `<div class="cards"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>`;
  $("#results-summary").textContent = "";
}
function showError(r) {
  let detail = "";
  if (!r) detail = t("err_net", { url: `<code>${esc(CONFIG.API_BASE)}</code>` });
  else if (r.status === 422 && r.data && Array.isArray(r.data.detail)) {
    detail = r.data.detail.map((d) => `${esc((d.loc || []).slice(1).join("."))}: ${esc(d.msg)}`).join("<br>");
  } else detail = esc(t("err_server", { code: r.status }));
  $("#results-body").innerHTML = `<div class="error-box" role="alert"><strong>${esc(t("err_title"))}</strong>${detail}</div>`;
}
function norm(s) {
  const amountNum = Number(s.amount);
  const state_ = s.state ?? "ALL";
  return {
    id: s.scheme_id || s.id || s.name || s.scheme_name,
    name: s.name || s.scheme_name || "Scheme",
    provider: s.provider || s.ministry || "",
    state: state_,
    central: String(state_).toUpperCase() === "ALL" || /central|all india/i.test(String(s.level || "")),
    amountNum: Number.isFinite(amountNum) && amountNum > 0 ? amountNum : 0,
    amountNote: s.amount_text || s.amount_note || (typeof s.amount === "string" && !/^\d+$/.test(s.amount) ? s.amount : ""),
    deadline: s.deadline || null,
    deadlineNote: s.deadline_note || "",
    url: s.official_url || s.apply_url || s.url || s.link || "",
    verification: s.verification || "",
    lastChecked: s.last_checked || "",
    manual: Array.isArray(s.manual_checks) ? s.manual_checks : [],
    docs: Array.isArray(s.documents) ? s.documents : [],
    reason: s.near_miss_reason || "",
  };
}
function daysLeft(iso) {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);   // whole days from today to the deadline
}
function sortSchemes(list) {
  const mode = $("#f-sort").value || "amount";
  const arr = list.map(norm);
  if (mode === "deadline") {
    arr.sort((a, b) => (a.deadline ? new Date(a.deadline) : Infinity) - (b.deadline ? new Date(b.deadline) : Infinity));
  } else {
    arr.sort((a, b) => b.amountNum - a.amountNum);
  }
  return arr;
}
function docsFor(s) {
  const f = state.form || {};
  const keys = ["doc_aadhaar", "doc_bank", "doc_marks", "doc_photo", "doc_income", "doc_fee"];
  if (["SC", "ST", "OBC"].includes(String(f.category).toUpperCase())) keys.push("doc_caste");
  if (f.has_disability) keys.push("doc_disability");
  if (f.is_minority) keys.push("doc_minority");
  if (!s.central) keys.push("doc_domicile");
  return [...keys.map((k) => t(k)), ...s.docs];
}
function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const locale = state.lang === "kn" ? "kn-IN" : state.lang === "hi" ? "hi-IN" : "en-IN";
  return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}
function cardHTML(s, kind) {
  window.updateDocProgress = function (checkbox) {
  const box = checkbox.closest(".doc-checklist-box");
  if (!box) return;
  const all = box.querySelectorAll(".doc-checkbox");
  const checked = box.querySelectorAll(".doc-checkbox:checked").length;
  const total = all.length;
  const pct = total ? Math.round((checked / total) * 100) : 0;
  const textEl = box.querySelector(".doc-progress-text");
  const fillEl = box.querySelector(".doc-progress-fill");
  if (textEl) {
    textEl.textContent = checked === total
      ? `Readiness: ${checked}/${total} Docs Ready ✓`
      : `Readiness: ${checked}/${total} Docs Ready`;
  }
  if (fillEl) {
    fillEl.style.width = `${pct}%`;
    fillEl.style.background = checked === total ? "#16a34a" : "#2563eb";
  }
};
  const dl = daysLeft(s.deadline);
  const urgent = dl !== null && dl >= 0 && dl <= CONFIG.URGENT_DAYS;
  const amount = s.amountNum ? "₹" + s.amountNum.toLocaleString("en-IN") : t("varies");
  const amountSub = s.amountNote ? `<small>${esc(s.amountNote)}</small>` : "";
  const dead = s.deadline ? esc(fmtDate(s.deadline)) : esc(t("check_portal"));
  const deadSub = !s.deadline && s.deadlineNote ? `<small>${esc(s.deadlineNote)}</small>` : "";
  const ver = s.verification === "official"
    ? `<span class="tag ok">${esc(t("verified"))}</span>`
    : s.verification ? `<span class="tag warn">${esc(t("unverified"))}</span>` : "";
  const urgentTag = urgent ? `<span class="tag urgent">${esc(dl === 0 ? t("closes_today") : t("closing", { n: dl }))}</span>` : "";
  const level = s.central ? t("level_central") : s.state;
  const manual = s.manual.length
    ? `<details><summary>${esc(t("confirm"))}</summary><ul>${s.manual.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></details>` : "";
  const portalUrl =
    s.url ||
    s.official_url ||
    s.apply_url ||
    (s.state === "Karnataka" || (s.provider || "").includes("Karnataka")
      ? "https://ssp.postmatric.karnataka.gov.in/"
      : s.state === "Maharashtra"
      ? "https://mahadbt.maharashtra.gov.in/"
      : "https://scholarships.gov.in/");
  const link = portalUrl
    ? `<a class="btn solid btn-sm no-print-link" href="${esc(portalUrl)}" target="_blank" rel="noopener noreferrer"><span>${esc(t("apply"))}</span></a>`
    : "";
    return `<article class="scheme ${kind}">
    <div>
      <div class="tags"><span class="tag">${esc(level)}</span>${ver}${urgentTag}</div>
      <h3>${esc(s.name)}</h3>
      ${s.provider ? `<p class="provider">${esc(s.provider)}</p>` : ""}
    </div>
    <dl class="facts">
      <div><dt>${esc(t("amount"))}</dt><dd>${esc(amount)}${amountSub}</dd></div>
      <div><dt>${esc(t("deadline"))}</dt><dd>${dead}${deadSub}</dd></div>
    </dl>
    ${kind === "near" && s.reason ? `<div class="gap-box"><svg class="ico"><use href="#i-alert"/></svg><div><strong>${esc(t("missing"))}:</strong> ${esc(s.reason)}</div></div>` : ""}
    
${docsFor(s).length ? `
    <details class="doc-checklist-box" open>
      <summary>${esc(t("docs"))} — <span class="doc-progress-text">Readiness: 0/${docsFor(s).length} Docs Ready</span></summary>
      <div class="doc-progress-track"><div class="doc-progress-fill" style="width: 0%"></div></div>
      <div class="doc-check-items">
        ${docsFor(s).map((d) => `
          <label class="doc-check-label">
            <input type="checkbox" class="doc-checkbox" onchange="updateDocProgress(this)" />
            <span>${esc(d)}</span>
          </label>
        `).join("")}
      </div>
    </details>` : ""}
    <footer>${link}${s.lastChecked ? `<small>${esc(t("last_checked", { d: fmtDate(s.lastChecked) }))}</small>` : ""}</footer>
  </article>`;
}
function copySopSummary(btn) {
  const r = state.results;
  const f = state.form || {};
  if (!r || !r.eligible || !r.eligible.length) return;

  const schemeNames = r.eligible
    .slice(0, 5)
    .map((s, i) => `${i + 1}. ${s.name}`)
    .join("\n");

 const marksVal = f.percentage ?? f.marks;
  const marksProfile = marksVal ? `${marksVal}% Marks` : "Merit Eligible";
  const marksSentence = marksVal
    ? `${marksVal}% academic marks`
    : "strong academic standing";

  const summaryText = `SCHOLARSHIP APPLICATION SUMMARY (AY 2026–27)
Applicant: ${f.name || "Student"} | Age: ${f.age || "N/A"} | Gender: ${f.gender || "N/A"}
Academic Profile: ${f.level || "UG"} (${f.stream || "General"}) — ${marksProfile}
Domicile & Category: ${f.state || "India"} | Category: ${f.category || "General"} | Annual Family Income: ₹${Number(f.annual_income || 0).toLocaleString("en-IN")}

Statement of Need:
I am a ${f.level || "UG"} student in ${f.stream || "my chosen stream"} from ${f.state || "India"} with ${marksSentence} and an annual family income of ₹${Number(f.annual_income || 0).toLocaleString("en-IN")}. Financial assistance will directly support my tuition, books, and academic continuity.

Matched Eligible Schemes (${r.eligible.length}):
${schemeNames}`;

  navigator.clipboard.writeText(summaryText).then(() => {
    const orig = btn.textContent;
    btn.textContent = "✓ Copied SOP & Profile!";
    btn.classList.add("copied");
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove("copied");
    }, 2200);
  });
}
function buildFinancialBanner(eligibleList) {
  if (!eligibleList || !eligibleList.length) return "";

 const totalAmount = eligibleList.reduce((sum, s) => {
    if (Number(s.amount_numeric) > 0) return sum + Number(s.amount_numeric);
    const rupeeMatches = JSON.stringify(s).match(/₹\s*[\d,]+/g);
    if (!rupeeMatches) return sum;
    const nums = rupeeMatches.map((m) => Number(m.replace(/[^\d]/g, "")));
    return sum + Math.max(...nums);
  }, 0);

  const formattedTotal = totalAmount.toLocaleString("en-IN");
  const headlineAmount =
    totalAmount > 0
      ? `₹${formattedTotal}/year`
      : "Varies by course & fee structure";
  const hasCentral = eligibleList.some((s) => s.central);
  const hasState = eligibleList.some((s) => !s.central);
  const isMerit = (s) =>
    /pragati|saksham|swanath|merit|yasasvi|top class|inspire|nmmss|central sector/i.test(
      s.name || ""
    );
  const meritCount = eligibleList.filter(isMerit).length;
  const welfareCount = eligibleList.length - meritCount;

  let badgeText = "Stackable (AY 2026–27 NSP Rule)";
  let badgeClass = "stack-ok";
  let ruleNote =
    "Under AY 2026–27 NSP guidelines, you can combine 1 Merit-based scheme with eligible Welfare schemes (subject to each portal's fee-reimbursement clause).";

  if (eligibleList.length === 1) {
    badgeText = "Single Eligible Scheme";
    badgeClass = "stack-ok";
    ruleNote =
      "You qualify for 1 direct scholarship—no competing Central vs. State overlap to worry about.";
  } else if (meritCount > 1 || (hasCentral && hasState && welfareCount > 1)) {
    badgeText = "Mutually Exclusive / Overlap Alert";
    badgeClass = "stack-warn";
    ruleNote =
      "You matched multiple Merit or Central + State Post-Matric schemes. Under AY 2026–27 rules, you may hold at most 1 Merit scheme and cannot claim duplicate tuition reimbursement across NSP and State portals—pick the highest-value option.";
  }

  return `
    <div class="aid-summary-banner">
      <div class="aid-banner-top">
        <div>
          <span class="aid-eyebrow">Estimated Financial Aid Potential</span>
          <h3 class="aid-headline">
           You qualify for up to <strong>${headlineAmount}</strong> across <strong>${eligibleList.length} ${eligibleList.length === 1 ? "scheme" : "schemes"}</strong>
          </h3>
        </div>
        <span class="stack-pill ${badgeClass}">${badgeText}</span>
      </div>
     <p class="aid-rule-note">${ruleNote}</p>
      <div class="aid-banner-actions">
        <button type="button" class="copy-sop-btn" onclick="copySopSummary(this)">
          📋 Copy Profile &amp; SOP Summary
        </button>
      </div>
    </div>
  `;
}
function renderResults() {
  

  const r = state.results; if (!r) return;
  const eligible = sortSchemes(r.eligible), near = sortSchemes(r.near);
  $("#results").hidden = false;
  $("#results-summary").textContent = t("res_summary", { e: eligible.length, n: near.length });
  const f = state.form || {};
  $("#print-meta").textContent = t("res_for", { name: f.name || "", date: new Date().toLocaleDateString("en-IN") });
  let html = "";
  if (!eligible.length && !near.length) html = `<div class="empty">${esc(t("res_none"))}</div>`;
  else {
   html += buildFinancialBanner(eligible);
    html += `<section class="group"><h3 class="group-title">${esc(t("res_eligible"))} <span class="count">${eligible.length}</span></h3>` +
      (eligible.length ? `<div class="cards">${eligible.map((s) => cardHTML(s, "ok")).join("")}</div>` : `<div class="empty">${esc(t("res_none"))}</div>`) + `</section>`;
    if (near.length) html += `<section class="group near"><h3 class="group-title">${esc(t("res_near"))} <span class="count">${near.length}</span></h3><div class="cards">${near.map((s) => cardHTML(s, "near")).join("")}</div></section>`;
  }
  $("#results-body").innerHTML = html;
}

/* PDF: open every section, print, then restore */
let openedBefore = [];
window.addEventListener("beforeprint", () => {
  openedBefore = $$("#results details").map((d) => d.open);
  $$("#results details").forEach((d) => { d.open = true; });
});
window.addEventListener("afterprint", () => { $$("#results details").forEach((d, i) => { d.open = openedBefore[i] ?? false; }); });

/* ---------------------------------------------------------- insights */
function humanize(k) { return String(k).replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()); }
function renderInsights(data) {
  const body = $("#ins-body");
  const stats = [], bars = [], tables = [];
  const walk = (obj, label) => {
    Object.entries(obj).forEach(([k, v]) => {
      if (typeof v === "number") stats.push([humanize(k), v]);
      else if (Array.isArray(v) && v.length && typeof v[0] === "object") tables.push([humanize(k), v]);
      else if (v && typeof v === "object" && !Array.isArray(v)) {
        const entries = Object.entries(v);
        if (entries.length && entries.every(([, x]) => typeof x === "number")) bars.push([humanize(k), entries]);
        else walk(v, k);
      }
    });
  };
  walk(data);
  let html = "";
  if (stats.length) html += `<div class="stats">${stats.map(([k, v]) => `<div class="stat"><b>${esc(v.toLocaleString("en-IN"))}</b><span>${esc(k)}</span></div>`).join("")}</div>`;
  bars.forEach(([title, entries]) => {
    const top = entries.sort((a, b) => b[1] - a[1]).slice(0, 12), max = top[0] ? top[0][1] || 1 : 1;
    html += `<div class="bars"><h3>${esc(title)}</h3>${top.map(([k, v]) => `<div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, (v / max) * 100)}%"></div></div><b>${esc(v.toLocaleString("en-IN"))}</b></div>`).join("")}</div>`;
  });
  tables.forEach(([title, rows]) => {
    const cols = Object.keys(rows[0]).slice(0, 6);
    html += `<div class="table-wrap"><h3>${esc(title)}</h3><table><thead><tr>${cols.map((c) => `<th>${esc(humanize(c))}</th>`).join("")}</tr></thead><tbody>${rows.slice(0, 8).map((r) => `<tr>${cols.map((c) => `<td>${esc(r[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  });
  body.innerHTML = html || `<div class="empty">${esc(t("ins_empty"))}</div>`;
}
async function loadInsights() {
  const body = $("#ins-body");
  body.innerHTML = `<div class="skeleton"></div>`;
  try {
    const r = await api(CONFIG.ENDPOINTS.analytics);
    if (!r.ok || !r.data) throw new Error("bad");
    state.insightsData = r.data; state.insightsLoaded = true;
    renderInsights(r.data);
  } catch {
    body.innerHTML = `<div class="error-box" role="alert"><strong>${esc(t("err_title"))}</strong>${esc(t("ins_err", { url: url(CONFIG.ENDPOINTS.analytics) }))}</div>`;
  }
}

/* ---------------------------------------------------------- API Setu tester */
function initApiTester() {
  $("#api-url").textContent = "POST " + url(CONFIG.ENDPOINTS.apisetu);
  $("#api-body").value = JSON.stringify({ txnId: "demo-001", format: "json", certificateParameters: { name: "Demo Student", state: "Karnataka" } }, null, 2);
  $("#api-run").addEventListener("click", async () => {
    const out = $("#api-out"), status = $("#api-status"), btn = $("#api-run");
    let body;
    try { body = JSON.parse($("#api-body").value); } catch { status.className = "status bad"; status.textContent = "400"; out.textContent = t("api_badjson"); return; }
    btn.classList.add("loading"); btn.disabled = true;
    const started = performance.now();
    try {
      const r = await api(CONFIG.ENDPOINTS.apisetu, { method: "POST", body: JSON.stringify(body) });
      status.className = "status " + (r.ok ? "ok" : "bad");
      status.textContent = `${r.status} · ${Math.round(performance.now() - started)} ms`;
      out.textContent = JSON.stringify(r.data, null, 2);
    } catch {
      status.className = "status bad"; status.textContent = "offline";
      out.textContent = t("err_net", { url: CONFIG.API_BASE });
    } finally { btn.classList.remove("loading"); btn.disabled = false; }
  });
}

/* ---------------------------------------------------------- init */
function init() {
  $("#year").textContent = new Date().getFullYear();
  applyTheme(store.get("sec_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("#theme-btn").addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  $("#lang").addEventListener("change", (e) => applyLang(e.target.value));
  $("#check-form").addEventListener("submit", onSubmit);
  $("#f-sort").addEventListener("change", () => { if (state.results) renderResults(); });
  $("#print-btn").addEventListener("click", () => window.print());
  $("#ins-reload").addEventListener("click", () => { state.insightsLoaded = false; loadInsights(); });

  // dialog
  const dlg = $("#auth-dialog");
  $$("#auth-dialog [role=tab]").forEach((b) => b.addEventListener("click", () => setAuthMode(b.dataset.tab)));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  $("#guest-btn").addEventListener("click", () => { Auth.start({ guest: true }); dlg.close(); });
  $("#auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#auth-msg"); msg.className = "msg"; msg.textContent = "";
    const email = $("#a-email").value.trim().toLowerCase(), pass = $("#a-pass").value, name = $("#a-name").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email) || pass.length < 6) { msg.textContent = t("auth_fill"); return; }
    try {
      const session = authMode === "register" ? await Auth.register(name, email, pass) : await Auth.login(email, pass);
      Auth.start(session);
      if (authMode === "register") { msg.className = "msg ok"; msg.textContent = t("auth_done"); setTimeout(() => dlg.close(), 700); } else dlg.close();
      $("#auth-form").reset();
    } catch (err) {
      msg.textContent = err.message === "no-subtle" ? t("auth_secure") : t(String(err.message).startsWith("auth_") ? err.message : "auth_bad");
    }
  });

  initApiTester();
  $$("[data-view-link]").forEach((a) => a.addEventListener("click", () => { /* hashchange handles it */ }));
  applyLang(store.get("sec_lang") || "en");
  prefillName();
  showView(location.hash.slice(1) || "home");
  pingHealth();
}
document.addEventListener("DOMContentLoaded", init);
