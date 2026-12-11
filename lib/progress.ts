// Which roadmap steps the BACKEND (D:\tatkalsim) has finished.
// When you finish a step in Laravel, change its status here and the home page updates.

export type Step = {
  id: string;
  title: string;
  status: "done" | "todo";
  note: string;
};

export const CURRENT_STATION = "M02 · API Design";

export const M01_STEPS: Step[] = [
  { id: "01.1", title: "Create a plain Laravel project", status: "done", note: "Laravel + MySQL, Sanctum installed" },
  { id: "01.2", title: "Create the schema", status: "done", note: "trains, journeys, seats, bookings, booking_seats, passengers" },
  { id: "01.3", title: "Seed realistic data", status: "done", note: "TatkalSeeder: trains × 30 dates, 5,000 users, journey 1 = hot train" },
  { id: "01.4", title: "Write the endpoints", status: "done", note: "Journeys, availability, naive booking (race on purpose), PNR, cancel" },
  { id: "01.5", title: "Add a dev-only test login (X-Test-User)", status: "done", note: "For k6 only (APP_ENV=local). The web app uses real register/login instead" },
  { id: "01.6", title: "Build the countdown page", status: "done", note: "Countdown on /book/… uses the server clock from GET /api/time (epoch_ms) — now /api/v1/time" },
  { id: "01.7", title: "Run A: rush a single-worker server", status: "done", note: "k6, or the mini rush on /rush" },
  { id: "01.8", title: "Run B: rush a parallel server", status: "done", note: "Laragon/XAMPP or PHP_CLI_SERVER_WORKERS=8" },
  { id: "01.9", title: "Double-booking audit + baseline", status: "done", note: "Write both runs in NOTES.md" },
];

export const M02_STEPS: Step[] = [
  { id: "02.1", title: "Version the API", status: "done", note: "Every route now lives under /api/v1/..., with route names (v1.bookings.index ...)" },
  { id: "02.2", title: "Resource-oriented routes", status: "done", note: "Cancel = POST /bookings/{pnr}/cancel (an action, so POST); new GET /bookings (my bookings)" },
  { id: "02.3", title: "Validation with Form Requests", status: "done", note: "StoreBookingRequest (1–4 passengers, age 5–120, berth preference), SearchJourneysRequest, Register/LoginRequest" },
  { id: "02.4", title: "Consistent responses (API Resources)", status: "done", note: "Every success is { data }, every error is { error: { status, code, message, fields? } }" },
  { id: "02.5", title: "Correct status codes", status: "done", note: "201, 404, 409, 422, and 429 from per-user rate limits on booking and login" },
  { id: "02.6", title: "Ownership checks (Policy)", status: "done", note: "Only the owner can see or cancel a PNR; anyone else gets 404" },
  { id: "02.7", title: "Idempotency-Key on POST /bookings", status: "done", note: "Same key = same answer (replayed, header Idempotent-Replayed). Missing key 400, reused with another body 422, still running 409" },
  { id: "02.8", title: "Pagination and filtering", status: "done", note: "Journeys: page pagination + train_no / q filters. My bookings: cursor pagination + status / journey_id filters. per_page 1–50 (default 20)" },
  { id: "02.9", title: "API contract + tests", status: "done", note: "API.md in the backend repo + ApiContractTest (exact JSON shapes, one error shape, login on every protected endpoint). 72 tests" },
];

// Endpoints in routes/api.php right now, and which page uses each one.
export const ENDPOINTS = [
  { method: "GET", path: "/api/v1/time", auth: "public", page: "/book/{id}" },
  { method: "POST", path: "/api/v1/register", auth: "public", page: "/register" },
  { method: "POST", path: "/api/v1/login", auth: "public", page: "/login" },
  { method: "POST", path: "/api/v1/logout", auth: "token", page: "navbar" },
  { method: "GET", path: "/api/v1/journeys?date=&train_no=&q=&page=&per_page=", auth: "token", page: "/dashboard" },
  { method: "GET", path: "/api/v1/journeys/{id}/availability", auth: "token", page: "/dashboard, /book/{id}" },
  { method: "GET", path: "/api/v1/journeys/{id}/audit", auth: "token", page: "/audit" },
  { method: "GET", path: "/api/v1/bookings?status=&journey_id=&cursor=&per_page=", auth: "token", page: "/my-bookings" },
  { method: "POST", path: "/api/v1/bookings", auth: "token + Idempotency-Key", page: "/book/{id}, /rush" },
  { method: "GET", path: "/api/v1/bookings/{pnr}", auth: "token", page: "/bookings/{pnr}" },
  { method: "POST", path: "/api/v1/bookings/{pnr}/cancel", auth: "token", page: "/bookings/{pnr}" },
];
