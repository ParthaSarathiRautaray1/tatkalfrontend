"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getUser } from "@/lib/api";
import { MyBookingsPage } from "@/lib/types";

export default function MyBookings() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();

  const [result, setResult] = useState<MyBookingsPage | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  // GET /api/v1/bookings?page=N — runs on open, and again whenever page changes
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    callApi<MyBookingsPage>("GET", "/api/v1/bookings?page=" + page).then((res) => {
      if (res.ok) {
        setResult(res.data);
      } else {
        setError(res.error);
      }
    });
  }, [page]);

  if (!user) {
    return <LoginRequired />;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">My bookings</h1>

      <ErrorBox message={error} />
      {!result && !error && <p className="text-slate-500">Loading bookings...</p>}
      {result && result.total === 0 && <p className="text-slate-500">No bookings yet.</p>}

      {result && result.total > 0 && (
        <Card title={`${result.total} bookings`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-2">PNR</th>
                <th>Train</th>
                <th>Date</th>
                <th>Passengers</th>
                <th>Fare</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((b) => (
                <tr key={b.pnr} className="border-b last:border-0">
                  <td className="py-2 font-mono">
                    <Link href={"/bookings/" + b.pnr} className="text-orange-600 underline">
                      {b.pnr}
                    </Link>
                  </td>
                  <td>{b.train}</td>
                  <td>{b.date}</td>
                  <td>{b.passengers}</td>
                  <td>₹{b.fare.toLocaleString("en-IN")}</td>
                  <td className={b.status === "CONFIRMED" ? "text-green-700" : "text-red-700"}>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex items-center gap-3 text-sm">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              ← Newer
            </button>
            <span className="text-slate-600">
              Page {result.current_page} of {result.last_page}
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= result.last_page}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              Older →
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
