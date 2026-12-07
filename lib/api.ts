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

export type ApiResult<T> = {
  ok: boolean; // true for 2xx
  status: number; // HTTP status code. 0 = the backend could not be reached
  ms: number; // how long the request took
  data: T; // the JSON Laravel sent back
  error: string; // a readable error message ("" when ok)
};

// Example:  const res = await callApi<Journey[]>("GET", "/api/v1/journeys?date=2026-12-05");
//           if (res.ok) { res.data is a list of journeys } else { show res.error }
export async function callApi<T>(
  method: "GET" | "POST" | "PATCH",
  path: string,
  body?: object
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    Accept: "application/json", // tells Laravel to answer in JSON, never an HTML page
    "Content-Type": "application/json",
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
        error:
          res.status === 500
            ? "Cannot reach the Laravel backend. Start it with: cd D:\\tatkalsim && php artisan serve"
            : "The backend did not answer with JSON (HTTP " + res.status + ")",
      };
    }

    return {
      ok: res.ok,
      status: res.status,
      ms: Math.round(performance.now() - start),
      data: json,
      error: res.ok ? "" : readError(json),
    };
  } catch {
    return {
      ok: false,
      status: 0,
      ms: Math.round(performance.now() - start),
      data: null as T,
      error: "Cannot reach the backend. Is php artisan serve running?",
    };
  }
}

// Laravel sends errors in a few shapes. Turn any of them into one line.
//   409 from our controllers:   { "error": "Not enough seats available" }
//   401 / 404 from Laravel:     { "message": "Unauthenticated." }
//   422 validation:             { "message": "...", "errors": { "email": ["..."] } }
function readError(json: { error?: string; message?: string; errors?: Record<string, string[]> }): string {
  if (json?.errors) {
    return Object.values(json.errors).flat().join(" ");
  }
  return json?.error || json?.message || "Something went wrong";
}
