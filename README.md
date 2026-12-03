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

## How the frontend reaches the backend

The browser calls `/api/...` on port 3000. `next.config.ts` has a **rewrite** that forwards
it to Laravel at `BACKEND_URL` (set in `.env.local`). No CORS setup is needed.

## Pages (file-based routing)

| URL      | File                   | What it does                                                    |
|----------|------------------------|-----------------------------------------------------------------|
| `/`      | `app/page.tsx`         | Roadmap progress of the backend + list of endpoints             |
| `/login` | `app/login/page.tsx`   | Save a Sanctum token / test user number, check `GET /api/user`  |
| `/book`  | `app/book/page.tsx`    | Countdown to 10:00 + booking form → `POST /api/bookings`        |
| `/rush`  | `app/rush/page.tsx`    | Fire N bookings at once, count berths sold twice                |

## Other folders

- `components/` small reusable pieces: `Navbar`, `Card`, `ResultBox`
- `lib/api.ts` the one function (`callApi`) that every page uses to call Laravel
- `lib/progress.ts` which roadmap steps are done. **Update it as the backend grows.**

## Getting a token (until the backend has a login endpoint)

```bash
cd D:\tatkalsim
php artisan tinker
> App\Models\User::find(1)->createToken('dev')->plainTextToken
```

Paste the printed token on the `/login` page.
