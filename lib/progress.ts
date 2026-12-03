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
  { id: "01.4", title: "Write the naive booking endpoint", status: "done", note: "POST /api/bookings (no lock, race condition on purpose)" },
  { id: "01.5", title: "Add a dev-only test login (X-Test-User)", status: "todo", note: "Frontend already sends the header; backend middleware not written yet" },
  { id: "01.6", title: "Build the countdown page", status: "todo", note: "Frontend page done (/book); backend GET /api/time not written yet" },
  { id: "01.7", title: "Run A: rush a single-worker server", status: "todo", note: "k6, or the mini rush on /rush" },
  { id: "01.8", title: "Run B: rush a parallel server", status: "todo", note: "Laragon/XAMPP or PHP_CLI_SERVER_WORKERS=8" },
  { id: "01.9", title: "Double-booking audit + baseline", status: "todo", note: "Write both runs in NOTES.md" },
];

// Endpoints that exist in routes/api.php right now.
export const ENDPOINTS = [
  { method: "POST", path: "/api/bookings", auth: "Sanctum token", page: "/book", ready: true },
  { method: "GET", path: "/api/user", auth: "Sanctum token", page: "/login", ready: true },
  { method: "GET", path: "/api/time", auth: "none", page: "/book", ready: false },
];
