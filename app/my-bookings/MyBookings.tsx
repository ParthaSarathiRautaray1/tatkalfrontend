"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getUser, PageMeta } from "@/lib/api";
import { rupees, trainLabel } from "@/lib/format";
import { Booking } from "@/lib/types";

export default function MyBookings() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();

  const [bookings, setBookings] = useState<Booking[] | null>(null); // this page's bookings
  const [meta, setMeta] = useState<PageMeta | null>(null); // next_cursor / prev_cursor
  const [error, setError] = useState("");
  const [status, setStatus] = useState(""); // "" = all, or CONFIRMED / CANCELLED
  const [cursor, setCursor] = useState(""); // "" = first page (newest bookings)

  // GET /api/v1/bookings?status=...&cursor=... — runs on open, and again whenever status or cursor changes.
  // Cursor pagination: the server hands us the cursor for the next/previous page; we never count pages.
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (cursor) params.set("cursor", cursor);

    callApi<Booking[]>("GET", "/api/v1/bookings?" + params.toString()).then((res) => {
      if (res.ok) {
        setBookings(res.data);
        setMeta(res.meta);
        setError("");
      } else {
        setError(res.error);
      }
    });
  }, [status, cursor]);

  function changeStatus(newStatus: string) {
    setStatus(newStatus);
    setCursor(""); // a new filter starts again from the newest booking
  }

  if (!user) {
    return <LoginRequired />;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">My bookings</h1>

      <div className="mb-4 flex gap-2 text-sm">
        {[
          ["", "All"],
          ["CONFIRMED", "Confirmed"],
          ["CANCELLED", "Cancelled"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => changeStatus(value)}
            className={
              "rounded border px-3 py-1 " +
              (status === value ? "border-orange-600 bg-orange-600 text-white" : "border-slate-300 hover:bg-slate-50")
            }
          >
            {label}
          </button>
        ))}
      </div>

      <ErrorBox message={error} />
      {!bookings && !error && <p className="text-slate-500">Loading bookings...</p>}
      {bookings && bookings.length === 0 && <p className="text-slate-500">No bookings here.</p>}

      {bookings && meta && bookings.length > 0 && (
        <Card title="Bookings, newest first">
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
              {bookings.map((b) => (
                <tr key={b.pnr} className="border-b last:border-0">
                  <td className="py-2 font-mono">
                    <Link href={"/bookings/" + b.pnr} className="text-orange-600 underline">
                      {b.pnr}
                    </Link>
                  </td>
                  <td>{trainLabel(b.journey?.train)}</td>
                  <td>{b.journey?.date}</td>
                  <td>{b.passenger_count}</td>
                  <td>{rupees(b.fare_paise)}</td>
                  <td className={b.status === "CONFIRMED" ? "text-green-700" : "text-red-700"}>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex items-center gap-3 text-sm">
            <button
              onClick={() => setCursor(meta.prev_cursor || "")}
              disabled={!meta.prev_cursor}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              ← Newer
            </button>
            <button
              onClick={() => setCursor(meta.next_cursor || "")}
              disabled={!meta.next_cursor}
              className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
              Older →
            </button>
            <span className="text-slate-500">{meta.per_page} a page · cursor pagination (no total, by design)</span>
          </div>
        </Card>
      )}
    </div>
  );
}
