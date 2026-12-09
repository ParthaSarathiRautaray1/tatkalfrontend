"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import LoginRequired from "@/components/LoginRequired";
import { ApiResult, callApi, getUser } from "@/lib/api";
import { Booking } from "@/lib/types";

// The berths a booking got, e.g. ["S1-1", "S1-2"]
function berthsOf(booking: Booking): string[] {
  return (booking.passengers || []).map((p) => p.berth || "?");
}

// Fires many booking requests at the SAME moment, then checks if any berth was sold twice.
export default function RushPanel() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();

  const [journeyId, setJourneyId] = useState("1");
  const [count, setCount] = useState("20");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<ApiResult<Booking>[]>([]);
  const [totalMs, setTotalMs] = useState(0);

  async function startRush() {
    setRunning(true);
    setResults([]);
    const start = performance.now();

    // Build N requests and send them all at once (not one after another).
    const requests = [];
    for (let i = 1; i <= Number(count); i++) {
      requests.push(
        callApi<Booking>(
          "POST",
          "/api/v1/bookings",
          {
            journey_id: Number(journeyId),
            passengers: [{ name: "Rush " + i, age: 30 }],
          },
          // each request is a different booking attempt, so each gets its own key
          { "Idempotency-Key": crypto.randomUUID() }
        )
      );
    }
    const all = await Promise.all(requests); // wait until every request has answered

    setTotalMs(Math.round(performance.now() - start));
    setResults(all);
    setRunning(false);
  }

  if (!user) {
    return <LoginRequired />;
  }

  // ---------- summary ----------
  const booked = results.filter((r) => r.status === 201).length;
  const noSeats = results.filter((r) => r.status === 409).length;
  const failed = results.length - booked - noSeats;

  // Count how many times each berth was handed out. More than 1 = sold twice!
  const berthCount: Record<string, number> = {};
  results.forEach((r) => {
    if (r.ok) {
      berthsOf(r.data).forEach((berth) => {
        berthCount[berth] = (berthCount[berth] || 0) + 1;
      });
    }
  });
  const soldTwice = Object.keys(berthCount).filter((berth) => berthCount[berth] > 1);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Mini Rush</h1>

      <Card title="Fire many bookings at once">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Journey ID</label>
            <input
              type="number"
              value={journeyId}
              onChange={(e) => setJourneyId(e.target.value)}
              className="w-28 rounded border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Requests at the same time</label>
            <input
              type="number"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-28 rounded border border-slate-300 px-3 py-2"
            />
          </div>
          <button
            onClick={startRush}
            disabled={running}
            className="rounded bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700 disabled:bg-slate-400"
          >
            {running ? "Rushing..." : "Start rush"}
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          With <code className="font-mono">php artisan serve</code> (one request at a time) expect <b>0</b> berths sold
          twice — that is Run A. Serve the backend with many PHP workers (Run B) and the race condition shows up here.
          Every request is sent as <b>{user.name}</b>.
        </p>
      </Card>

      {results.length > 0 && (
        <>
          <Card title="Summary">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <Stat label="Total time" value={totalMs + " ms"} />
              <Stat label="Booked (201)" value={String(booked)} color="text-green-600" />
              <Stat label="No seats (409)" value={String(noSeats)} />
              <Stat label="Errors" value={String(failed)} color={failed > 0 ? "text-red-600" : ""} />
              <Stat
                label="Berths sold twice"
                value={String(soldTwice.length)}
                color={soldTwice.length > 0 ? "text-red-600" : "text-green-600"}
              />
            </div>
            {soldTwice.length > 0 && (
              <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">
                Race condition! These berths were given to more than one booking: {soldTwice.join(", ")}
              </p>
            )}
          </Card>

          <Card title="Every request">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="py-2">#</th>
                  <th>HTTP</th>
                  <th>Time</th>
                  <th>PNR</th>
                  <th>Berths / error</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-1">{i + 1}</td>
                    <td className={r.ok ? "text-green-600" : "text-red-600"}>{r.status}</td>
                    <td>{r.ms} ms</td>
                    <td className="font-mono">{r.ok ? r.data.pnr : "—"}</td>
                    <td>
                      {r.ok
                        ? berthsOf(r.data).map((berth) => (
                            <span key={berth} className={berthCount[berth] > 1 ? "font-bold text-red-600" : ""}>
                              {berth}{" "}
                            </span>
                          ))
                        : r.error}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}

// One number with a small label under it.
function Stat({ label, value, color = "" }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
