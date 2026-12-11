"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getMyPnrs, getUser, PageMeta } from "@/lib/api";
import { formatDateTime, tomorrow, trainLabel } from "@/lib/format";
import { Availability, Journey } from "@/lib/types";

export default function Dashboard() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();
  const myPnrs = getMyPnrs();
  const router = useRouter();

  const [date, setDate] = useState(tomorrow); // what is typed in the date box
  const [searchDate, setSearchDate] = useState(tomorrow); // the date we actually searched for
  const [search, setSearch] = useState(""); // what is typed in the train box (name or number)
  const [query, setQuery] = useState(""); // the train text we actually searched for
  const [page, setPage] = useState(1);
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null); // current_page, last_page, total
  const [seatsLeft, setSeatsLeft] = useState<Record<number, number>>({}); // journey_id -> TQ seats left
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pnr, setPnr] = useState("");

  // GET /api/v1/journeys?date=...&q=...&page=N  — runs when the page opens, and again whenever
  // the searched date, the searched train text or the page changes (page pagination, 20 a page)
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    const params = new URLSearchParams({ date: searchDate, page: String(page) });
    if (query) params.set("q", query);

    callApi<Journey[]>("GET", "/api/v1/journeys?" + params.toString()).then((res) => {
      if (res.ok) {
        setJourneys(res.data);
        setMeta(res.meta);
        setError("");
      } else {
        setJourneys([]);
        setMeta(null);
        setError(res.error);
      }
      setLoading(false);
    });
  }, [searchDate, query, page]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSeatsLeft({});
    setSearchDate(date); // these trigger the useEffect above
    setQuery(search.trim());
    setPage(1); // a new search starts on page 1
  }

  function goToPage(newPage: number) {
    setLoading(true);
    setPage(newPage);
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
          <div>
            <label className="mb-1 block text-sm font-medium">Train (name or number)</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. 12001 or Express 5"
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
            No trains found. If you searched by train, try clearing that box. TatkalSeeder creates journeys for the 30 days after the day you ran it — if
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
                <tr key={j.id} className="border-b last:border-0">
                  <td className="py-2 font-mono">{j.id}</td>
                  <td className="font-medium">{trainLabel(j.train)}</td>
                  <td>{formatDateTime(j.tatkal_opens_at)}</td>
                  <td>
                    {seatsLeft[j.id] !== undefined ? (
                      <b>{seatsLeft[j.id]}</b>
                    ) : (
                      <button onClick={() => checkSeats(j.id)} className="text-orange-600 underline">
                        Check
                      </button>
                    )}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/book/${j.id}?train=${encodeURIComponent(trainLabel(j.train))}&opens=${encodeURIComponent(j.tatkal_opens_at)}`}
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

        {!loading && meta && meta.last_page !== undefined && meta.last_page > 1 && (
          <div className="mt-4 flex items-center gap-3 text-sm">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-slate-600">
              Page {meta.current_page} of {meta.last_page} · {meta.total} trains
            </span>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= meta.last_page}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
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
            Saved in this browser. The full list from the server is on{" "}
            <Link href="/my-bookings" className="text-orange-600 underline">
              My bookings
            </Link>
            .
          </p>
        </Card>
      </div>
    </div>
  );
}
