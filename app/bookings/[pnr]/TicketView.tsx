"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getUser } from "@/lib/api";
import { rupees, trainLabel } from "@/lib/format";
import { Booking } from "@/lib/types";

export default function TicketView() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();
  const pnr = useParams<{ pnr: string }>().pnr;

  const [ticket, setTicket] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0); // +1 = "load the ticket again"

  // GET /api/v1/bookings/{pnr} — runs on open, and again whenever version changes
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    callApi<Booking>("GET", "/api/v1/bookings/" + pnr).then((res) => {
      if (res.ok) {
        setTicket(res.data);
      } else {
        setError(res.errorCode === "not_found" ? "No booking found with PNR " + pnr : res.error);
      }
    });
  }, [pnr, version]);

  // POST /api/v1/bookings/{pnr}/cancel
  async function handleCancel() {
    if (!window.confirm("Cancel this booking? The berths go back to the Tatkal quota.")) {
      return;
    }
    setCancelling(true);
    setError("");

    const res = await callApi<Booking>("POST", `/api/v1/bookings/${pnr}/cancel`);
    if (res.ok) {
      setMessage("Booking " + res.data.pnr + " is now " + res.data.status + ".");
      setVersion(version + 1); // load the ticket again to show the new status
    } else {
      setError(res.error);
    }
    setCancelling(false);
  }

  if (!user) {
    return <LoginRequired />;
  }

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-orange-600 underline">
        ← Dashboard
      </Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold">
        PNR <span className="font-mono">{pnr}</span>
      </h1>

      <ErrorBox message={error} />
      {message && <p className="my-3 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {!ticket && !error && <p className="text-slate-500">Loading ticket...</p>}

      {ticket && (
        <Card>
          <div className="mb-4 flex items-start justify-between">
            <div>
              <p className="text-xl font-semibold">{trainLabel(ticket.journey?.train)}</p>
              <p className="text-slate-600">Journey date: {ticket.journey?.date}</p>
              <p className="text-slate-600">Fare: {rupees(ticket.fare_paise)}</p>
            </div>
            <span
              className={`rounded px-3 py-1 text-sm font-semibold ${
                ticket.status === "CONFIRMED" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {ticket.status}
            </span>
          </div>

          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-2">#</th>
                <th>Name</th>
                <th>Age</th>
                <th>Berth</th>
              </tr>
            </thead>
            <tbody>
              {(ticket.passengers || []).map((p, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2">{i + 1}</td>
                  <td>{p.name}</td>
                  <td>{p.age}</td>
                  <td className="font-mono">{p.berth ? p.berth + " (" + p.berth_type + ")" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {ticket.status === "CONFIRMED" && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="mt-5 rounded border border-red-300 px-4 py-2 font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel booking"}
            </button>
          )}
        </Card>
      )}
    </div>
  );
}
