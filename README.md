# TatkalSim frontend

Next.js + React + Tailwind frontend for the TatkalSim Laravel backend (`D:\tatkalsim`).
It talks to the backend **only through its API**.

## Run it

```bash
# terminal 1: backend
cd D:\tatkalsim
php artisan serve            # http://127.0.0.1:8000

# terminal 2: frontend
cd D:\tatkalfrontend
npm run dev                  # http://localhost:3000
```

Register a new account, or log in with a seeded user: `user1@tatkal.test` / `password`.

## How the frontend reaches the backend

The browser calls `/api/...` on port 3000. `next.config.ts` has a **rewrite** that forwards
it to Laravel at `BACKEND_URL` (set in `.env.local`). No CORS setup is needed.

After login, the Sanctum token is kept in `localStorage` and `lib/api.ts` sends it as
`Authorization: Bearer <token>` on every request.

## Pages (file-based routing)

| URL               | Folder                     | What it does                                        |
|-------------------|----------------------------|-----------------------------------------------------|
| `/`               | `app/`                     | Welcome + roadmap progress + endpoint list          |
| `/register`       | `app/register/`            | Create an account → `POST /api/register`            |
| `/login`          | `app/login/`               | Log in → `POST /api/login`                          |
| `/dashboard`      | `app/dashboard/`           | Trains by date, seats left, PNR lookup, my bookings |
| `/book/5`         | `app/book/[journeyId]/`    | Countdown + passenger form → `POST /api/bookings`   |
| `/bookings/{pnr}` | `app/bookings/[pnr]/`      | Ticket details + cancel                             |
| `/rush`           | `app/rush/`                | Fire N bookings at once, count berths sold twice    |

A folder name in `[brackets]` is a dynamic route: `[journeyId]` matches `/book/1`, `/book/2`, ...

## The "browser-only page" pattern

Pages that need the logged-in user read it from `localStorage`, which only exists in the browser.
They all look the same:

```tsx
// app/dashboard/page.tsx  (server component: just a wrapper)
<Suspense fallback={<Loading />}>
  <Dashboard />
</Suspense>

// app/dashboard/Dashboard.tsx  (client component)
"use client";
use(browser());          // "only render me in the browser"
const user = getUser();  // now localStorage is safe to read
```

## Other folders

- `components/` small reusable pieces: `Navbar`, `NavUser`, `Card`, `ErrorBox`, `Loading`, `LoginRequired`
- `lib/api.ts` `callApi()` (every request goes through it) + login/PNR helpers
- `lib/types.ts` the JSON shape of each endpoint's answer
- `lib/progress.ts` which roadmap steps are done. **Update it as the backend grows.**
