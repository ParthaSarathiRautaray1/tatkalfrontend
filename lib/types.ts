// The shape of the JSON each Laravel endpoint sends back.
// If you change a response in the backend, change the matching type here.

// POST /api/register and POST /api/login
export type User = { id: number; name: string; email: string };
export type AuthResponse = { user: User; token: string };

// GET /api/journeys?date=2026-12-05   (returns a list of these)
export type Journey = {
  journey_id: number;
  train: string; // "12001 Express 1"
  tatkal_opens_at: string; // ISO date-time, e.g. "2026-12-04T10:00:00+00:00"
};

// GET /api/journeys/{id}/availability
export type Availability = { journey_id: number; tatkal_available: number };

// POST /api/bookings
export type BookingCreated = { pnr: string; status: string; berths: string[] };

// GET /api/bookings/{pnr}
export type Ticket = {
  pnr: string;
  status: string; // CONFIRMED or CANCELLED
  train: string;
  date: string;
  fare: number; // rupees
  passengers: { name: string; age: number; berth: string | null }[];
};

// PATCH /api/bookings/{pnr}/cancel
export type CancelResponse = { message: string; pnr: string; status: string };
