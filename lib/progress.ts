// Which roadmap steps the BACKEND (D:\tatkalsim) has finished.
// When you finish a step in Laravel, change its status here and the home page updates.

export type Step = {
  id: string;
  title: string;
  status: "done" | "todo";
  note: string;
};

export const CURRENT_STATION = "M01 · The Naive Booking Counter";

export const M01_STEPS: Step[] = [
  { id: "01.1", title: "Create a plain Laravel project", status: "done", note: "Laravel + MySQL, Sanctum installed" },
  { id: "01.2", title: "Create the schema", status: "done", note: "trains, journeys, seats, bookings, booking_seats, passengers" },
  { id: "01.3", title: "Seed realistic data", status: "done", note: "TatkalSeeder: trains × 30 dates, 5,000 users, journey 1 = hot train" },
  { id: "01.4", title: "Write the endpoints", status: "done", note: "Journeys, availability, naive booking (race on purpose), PNR, cancel" },
  { id: "01.5", title: "Add a dev-only test login (X-Test-User)", status: "done", note: "For k6 only (APP_ENV=local). The web app uses real register/login instead" },
  { id: "01.6", title: "Build the countdown page", status: "done", note: "Countdown on /book/… uses the server clock from GET /api/time (epoch_ms)" },
  { id: "01.7", title: "Run A: rush a single-worker server", status: "done", note: "k6, or the mini rush on /rush" },
  { id: "01.8", title: "Run B: rush a parallel server", status: "done", note: "Laragon/XAMPP or PHP_CLI_SERVER_WORKERS=8" },
  { id: "01.9", title: "Double-booking audit + baseline", status: "done", note: "Write both runs in NOTES.md" },
];

// Endpoints in routes/api.php right now, and which page uses each one.
export const ENDPOINTS = [
  { method: "POST", path: "/api/register", auth: "public", page: "/register" },
  { method: "POST", path: "/api/login", auth: "public", page: "/login" },
  { method: "POST", path: "/api/logout", auth: "token", page: "navbar" },
  { method: "GET", path: "/api/journeys?date=", auth: "token", page: "/dashboard" },
  { method: "GET", path: "/api/journeys/{id}/availability", auth: "token", page: "/dashboard, /book/{id}" },
  { method: "GET", path: "/api/journeys/{id}/audit", auth: "token", page: "/audit" },
  { method: "POST", path: "/api/bookings", auth: "token", page: "/book/{id}, /rush" },
  { method: "GET", path: "/api/bookings/{pnr}", auth: "token", page: "/bookings/{pnr}" },
  { method: "PATCH", path: "/api/bookings/{pnr}/cancel", auth: "token", page: "/bookings/{pnr}" },
];
