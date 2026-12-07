// The shape of the JSON each Laravel endpoint sends back.
// If you change a response in the backend, change the matching type here.

// POST /api/v1/register and POST /api/v1/login
export type User = { id: number; name: string; email: string };
export type AuthResponse = { user: User; token: string };

// GET /api/v1/journeys?date=2026-12-05   (returns a list of these)
export type Journey = {
  journey_id: number;
  train: string; // "12001 Express 1"
  tatkal_opens_at: string; // ISO date-time, e.g. "2026-12-04T10:00:00+00:00"
};

// GET /api/v1/journeys/{id}/availability
export type Availability = { journey_id: number; tatkal_available: number };

// POST /api/v1/bookings
export type BookingCreated = { pnr: string; status: string; berths: string[] };

// GET /api/v1/bookings/{pnr}
export type Ticket = {
  pnr: string;
  status: string; // CONFIRMED or CANCELLED
  train: string;
  date: string;
  fare: number; // rupees
  passengers: { name: string; age: number; berth: string | null }[];
};

// GET /api/v1/journeys/{id}/audit  (the double-booking audit, for the /audit page)
export type AuditBooking = { pnr: string; user: string | null; booked_at: string };
export type AuditBerth = {
  seat_id: number;
  berth: string; // "S3-17"
  coach: string; // "S3"
  berth_type: string; // LB, MB, UB, SL, SU
  status: string; // AVAILABLE or BOOKED
  times_sold: number; // how many confirmed bookings hold this berth. More than 1 = race condition!
  bookings: AuditBooking[];
};
export type Audit = {
  journey_id: number;
  train: string;
  journey_date: string;
  summary: {
    tq_berths: number;
    available: number;
    confirmed_bookings: number;
    berths_sold: number;
    berths_sold_twice: number;
    worst_times_sold: number;
    passengers_without_own_berth: number;
  };
  berths: AuditBerth[];
};

// PATCH /api/v1/bookings/{pnr}  body: {"status": "CANCELLED"}
export type CancelResponse = { message: string; pnr: string; status: string };

// GET /api/v1/bookings?page=1  (my own bookings, newest first, 20 a page)
export type MyBooking = {
  pnr: string;
  status: string; // CONFIRMED or CANCELLED
  train: string;
  date: string;
  passengers: number;
  fare: number; // rupees
};
export type MyBookingsPage = {
  data: MyBooking[];
  current_page: number;
  last_page: number;
  total: number;
};
