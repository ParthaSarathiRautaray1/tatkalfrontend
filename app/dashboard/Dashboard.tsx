"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getMyPnrs, getUser } from "@/lib/api";
import { formatDateTime, tomorrow } from "@/lib/format";
import { Availability, Journey } from "@/lib/types";

export default function Dashboard() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();
  const myPnrs = getMyPnrs();
  const router = useRouter();

  const [date, setDate] = useState(tomorrow); // what is typed in the date box
  const [searchDate, setSearchDate] = useState(tomorrow); // the date we actually searched for
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [seatsLeft, setSeatsLeft] = useState<Record<number, number>>({}); // journey_id -> TQ seats left
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pnr, setPnr] = useState("");

  // GET /api/v1/journeys?date=...  — runs when the page opens, and again whenever searchDate changes
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    callApi<Journey[]>("GET", "/api/v1/journeys?date=" + searchDate).then((res) => {
      if (res.ok) {
        setJourneys(res.data);
        setError("");
      } else {
        setJourneys([]);
        setError(res.error);
      }
      setLoading(false);
    });
  }, [searchDate]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSeatsLeft({});
    setSearchDate(date); // this triggers the useEffect above
  }

  // GET /api/v1/journeys/{id}/availability
  async function checkSeats(journeyId: number) {
    const res = await callApi<Availability>("GET", `/api/v1/journeys/${journeyId}/availability`);
    if (res.ok) {
      // keep the counts we already have, add/replace this journey's count
      setSeatsLeft((old) => ({ ...old, [journeyId]: res.data.tatkal_available }));
    }
  }

  function handleFindPnr(e: React.FormEvent) {
    e.preventDefault();
    if (pnr.trim()) {
      router.push("/bookings/" + pnr.trim());
    }
  }

  if (!user) {
    return <LoginRequired />;
  }

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Welcome, {user.name}</h1>
      <p className="mb-6 text-slate-600">Pick a train, wait for the Tatkal window, and book.</p>

      {/* ---------- search trains ---------- */}
      <Card title="Trains">
        <form onSubmit={handleSearch} className="mb-4 flex items-end gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Journey date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2"
            />
          </div>
          <button type="submit" className="rounded bg-orange-600 px-4 py-2 font-medium text-white hover:bg-orange-700">
            Search
          </button>
        </form>

        <ErrorBox message={error} />

        {loading && <p className="text-slate-500">Loading trains...</p>}

        {!loading && journeys.length === 0 && !error && (
          <p className="text-slate-500">
            No trains on this date. TatkalSeeder creates journeys for the 30 days after the day you ran it — if
            they are all in the past, run{" "}
            <code className="font-mono">php artisan migrate:fresh --seed --seeder=TatkalSeeder</code> again.
          </p>
        )}

        {!loading && journeys.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-2">Journey</th>
                <th>Train</th>
                <th>Tatkal opens</th>
                <th>TQ seats left</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {journeys.map((j) => (
                <tr key={j.journey_id} className="border-b last:border-0">
                  <td className="py-2 font-mono">{j.journey_id}</td>
                  <td className="font-medium">{j.train}</td>
                  <td>{formatDateTime(j.tatkal_opens_at)}</td>
                  <td>
                    {seatsLeft[j.journey_id] !== undefined ? (
                      <b>{seatsLeft[j.journey_id]}</b>
                    ) : (
                      <button onClick={() => checkSeats(j.journey_id)} className="text-orange-600 underline">
                        Check
                      </button>
                    )}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/book/${j.journey_id}?train=${encodeURIComponent(j.train)}&opens=${encodeURIComponent(j.tatkal_opens_at)}`}
                      className="rounded bg-slate-900 px-3 py-1 text-white hover:bg-slate-700"
                    >
                      Book
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* ---------- PNR lookup + my bookings ---------- */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card title="Check PNR status">
          <form onSubmit={handleFindPnr} className="flex gap-2">
            <input
              value={pnr}
              onChange={(e) => setPnr(e.target.value)}
              placeholder="10-digit PNR"
              className="flex-1 rounded border border-slate-300 px-3 py-2 font-mono"
            />
            <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">
              Check
            </button>
          </form>
        </Card>

        <Card title="My bookings">
          {myPnrs.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing booked from this browser yet.</p>
          ) : (
            <ul className="space-y-1">
              {myPnrs.map((p) => (
                <li key={p}>
                  <Link href={"/bookings/" + p} className="font-mono text-orange-600 underline">
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Saved in this browser — the backend has no &quot;my bookings&quot; endpoint yet.
          </p>
        </Card>
      </div>
    </div>
  );
}
