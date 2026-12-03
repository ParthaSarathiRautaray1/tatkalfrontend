// Every call to the Laravel backend goes through this file.
// The URL starts with /api/... and next.config.ts forwards it to Laravel.

const TOKEN_KEY = "tatkal_token";
const TEST_USER_KEY = "tatkal_test_user";

// ---------- who am I (saved in the browser) ----------

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getTestUser(): string {
  return localStorage.getItem(TEST_USER_KEY) || "";
}

export function saveLogin(token: string, testUser: string) {
  localStorage.setItem(TOKEN_KEY, token.trim());
  localStorage.setItem(TEST_USER_KEY, testUser.trim());
}

// ---------- the shape of what Laravel sends back ----------

export type ApiResult = {
  status: number; // HTTP status code. 0 means the backend could not be reached.
  ms: number; // how long the request took
  data: {
    // success (201) from BookingController@store
    pnr?: string;
    status?: string;
    berths?: string[];
    // errors
    error?: string; // our own errors, e.g. 409 "Not enough seats available"
    message?: string; // Laravel errors, e.g. 401 "Unauthenticated."
    errors?: Record<string, string[]>; // 422 validation errors, per field
    // GET /api/time (step 01.6, not built yet)
    now?: string;
  };
};

// ---------- one function for every request ----------

export async function callApi(
  method: "GET" | "POST",
  path: string,
  body?: object
): Promise<ApiResult> {
  const headers: Record<string, string> = {
    Accept: "application/json", // tells Laravel to answer in JSON, never an HTML page
    "Content-Type": "application/json",
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token; // Sanctum token (works today)
  }

  const testUser = getTestUser();
  if (testUser) {
    headers["X-Test-User"] = testUser; // dev-only login (backend step 01.5)
  }

  const start = performance.now();

  try {
    const res = await fetch(path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    let data = {};
    try {
      data = await res.json();
    } catch {
      data = { error: "The backend did not answer with JSON" };
    }

    return { status: res.status, ms: Math.round(performance.now() - start), data };
  } catch {
    return {
      status: 0,
      ms: Math.round(performance.now() - start),
      data: { error: "Cannot reach the backend. Is php artisan serve running?" },
    };
  }
}

// Turns any error answer into one readable line.
export function errorText(result: ApiResult): string {
  const d = result.data;
  if (d.errors) {
    return Object.values(d.errors).flat().join(" ");
  }
  return d.error || d.message || "Something went wrong";
}
