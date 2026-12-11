// Every call to the Laravel backend goes through this file.
// The URL starts with /api/... and next.config.ts forwards it to Laravel (port 8000).

import { User } from "./types";

const TOKEN_KEY = "tatkal_token";
const USER_KEY = "tatkal_user";
const PNRS_KEY = "tatkal_my_pnrs";

// ---------- the logged-in user (saved in the browser's localStorage) ----------
// Only call these from components that run in the browser (see BrowserOnly pattern in README).

export function saveSession(user: User, token: string) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function getUser(): User | null {
  const saved = localStorage.getItem(USER_KEY);
  return saved ? JSON.parse(saved) : null;
}

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || "";
}

// ---------- PNRs booked from this browser ----------
// The backend has no "my bookings" endpoint yet, so we remember them here.

export function getMyPnrs(): string[] {
  const saved = localStorage.getItem(PNRS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function rememberPnr(pnr: string) {
  const list = getMyPnrs().filter((p) => p !== pnr);
  list.unshift(pnr); // newest first
  localStorage.setItem(PNRS_KEY, JSON.stringify(list));
}

// ---------- one function for every request ----------

// Every success from Laravel looks like  { "data": ..., "meta": {...} }   (meta only on paged lists)
// Every error looks like                 { "error": { "status", "code", "message", "fields"? } }
// callApi unwraps both, so pages just use res.data, res.meta and res.error.

// Two kinds of paged list:
//   page pagination   (GET /api/v1/journeys): current_page, last_page, total — jump to any page
//   cursor pagination (GET /api/v1/bookings): next_cursor, prev_cursor — only next/previous, no total
export type PageMeta = {
  per_page: number;
  current_page?: number;
  last_page?: number;
  total?: number;
  next_cursor?: string | null;
  prev_cursor?: string | null;
};

export type ApiError = {
  status: number; // 401, 404, 409, 422...
  code: string; // "unauthenticated", "not_found", "conflict", "validation_failed"...
  message: string;
  fields?: Record<string, string[]>; // only on 422: messages per form field
};

export type ApiResult<T> = {
  ok: boolean; // true for 2xx
  status: number; // HTTP status code. 0 = the backend could not be reached
  ms: number; // how long the request took
  data: T; // the "data" part of the JSON Laravel sent back
  meta: PageMeta | null; // page numbers, only for paged lists like GET /api/v1/bookings
  error: string; // a readable error message ("" when ok)
  errorCode: string; // the error's "code", e.g. "conflict" ("" when ok)
};

// Example:  const res = await callApi<Journey[]>("GET", "/api/v1/journeys?date=2026-12-05");
//           if (res.ok) { res.data is a list of journeys } else { show res.error }
//
// extraHeaders: added to this one request, e.g. { "Idempotency-Key": "..." } for POST /api/v1/bookings
export async function callApi<T>(
  method: "GET" | "POST" | "PATCH",
  path: string,
  body?: object,
  extraHeaders?: Record<string, string>
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    Accept: "application/json", // tells Laravel to answer in JSON, never an HTML page
    "Content-Type": "application/json",
    ...extraHeaders,
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token; // Sanctum token from login/register
  }

  const start = performance.now();

  try {
    const res = await fetch(path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    let json = null;
    try {
      json = await res.json();
    } catch {
      // Laravel always answers /api/* with JSON. A non-JSON 500 comes from the Next.js proxy
      // itself, which happens when it cannot reach Laravel on port 8000.
      json = {
        error: {
          status: res.status,
          code: "no_json",
          message:
            res.status === 500
              ? "Cannot reach the Laravel backend. Start it with: cd D:\\tatkalsim && php artisan serve"
              : "The backend did not answer with JSON (HTTP " + res.status + ")",
        },
      };
    }

    return {
      ok: res.ok,
      status: res.status,
      ms: Math.round(performance.now() - start),
      data: res.ok ? json?.data : (null as T),
      meta: json?.meta || null,
      error: res.ok ? "" : readError(json?.error),
      errorCode: res.ok ? "" : json?.error?.code || "error",
    };
  } catch {
    return {
      ok: false,
      status: 0,
      ms: Math.round(performance.now() - start),
      data: null as T,
      meta: null,
      error: "Cannot reach the backend. Is php artisan serve running?",
      errorCode: "network",
    };
  }
}

// Turn the backend's error into one line to show the user.
// For a 422 we join every field message ("Passenger #1 must be between 5 and 120 ...").
function readError(error: ApiError | undefined): string {
  if (error?.fields) {
    return Object.values(error.fields).flat().join(" ");
  }
  return error?.message || "Something went wrong";
}
