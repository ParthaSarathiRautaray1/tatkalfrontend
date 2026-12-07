// The shape of the "data" each Laravel endpoint sends back.
// callApi (lib/api.ts) already took it out of { "data": ... }, so these are the inner shapes.
// If you change a Resource in the backend (app/Http/Resources), change the matching type here.

// POST /api/v1/register and POST /api/v1/login  (UserResource)
export type User = { id: number; name: string; email: string };
export type AuthResponse = { user: User; token: string };

// TrainResource
export type Train = { number: string; name: string }; // { number: "12001", name: "Express 1" }

// GET /api/v1/journeys?date=2026-12-05   (a list of JourneyResource)
export type Journey = {
  id: number;
  date: string; // "2026-12-05"
  tatkal_opens_at: string; // ISO date-time, e.g. "2026-12-04T10:00:00+00:00"
  train: Train;
};

// GET /api/v1/journeys/{id}/availability
export type Availability = { journey_id: number; tatkal_available: number };

// PassengerResource
export type Passenger = {
  name: string;
  age: number;
  berth: string | null; // "S3-17", null if no berth
  berth_type: string | null; // LB, MB, UB, SL, SU
};

// BookingResource. The same shape from every booking endpoint:
//   POST /api/v1/bookings, GET /api/v1/bookings/{pnr}, POST /api/v1/bookings/{pnr}/cancel  -> journey + passengers
//   GET /api/v1/bookings (my bookings list)                                                -> journey + passenger_count
export type Booking = {
  pnr: string;
  status: string; // CONFIRMED or CANCELLED
  fare_paise: number; // 150000 = ₹1,500. Money comes as whole paise, never a decimal
  booked_at: string; // ISO date-time
  journey?: Journey;
  passengers?: Passenger[];
  passenger_count?: number;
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
