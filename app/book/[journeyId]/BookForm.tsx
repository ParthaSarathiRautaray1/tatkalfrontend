"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getUser, rememberPnr } from "@/lib/api";
import { formatCountdown, formatDateTime } from "@/lib/format";
import { Availability, Booking } from "@/lib/types";

type PassengerInput = { name: string; age: string };

export default function BookForm() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();

  // From the URL: /book/[journeyId]?train=...&opens=...
  const params = useParams<{ journeyId: string }>();
  const searchParams = useSearchParams();
  const journeyId = params.journeyId;
  const train = searchParams.get("train") || "Journey " + journeyId;
  const opens = searchParams.get("opens"); // null if you typed the URL by hand

  // ---------- clock ----------
  const [now, setNow] = useState(Date.now); // pass the function: React calls it once, on the first render
  const [offset, setOffset] = useState(0); // server time minus browser time
  const [clockSource, setClockSource] = useState("checking...");
  const [skipCountdown, setSkipCountdown] = useState(false);

  // ---------- seats + form ----------
  const [seatsLeft, setSeatsLeft] = useState<number | null>(null);
  const [seatsVersion, setSeatsVersion] = useState(0); // +1 = "load the seat count again"
  const [passengers, setPassengers] = useState<PassengerInput[]>([{ name: "", age: "" }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<Booking | null>(null);
  const [bookMs, setBookMs] = useState(0);

  // Idempotency-Key for the booking attempt in progress ("" = none yet).
  // One key = one attempt: a retry of the same attempt sends the SAME key,
  // so the backend answers with the first result instead of booking twice.
  const [bookingKey, setBookingKey] = useState("");

  // Ask the backend for the time once. Fairness needs ONE clock, not each user's browser clock.
  useEffect(() => {
    callApi<{ epoch_ms: number }>("GET", "/api/v1/time").then((res) => {
      if (res.ok && typeof res.data.epoch_ms === "number") {
        setOffset(res.data.epoch_ms - Date.now());
        setClockSource("server clock (GET /api/v1/time)");
      } else {
        setClockSource("browser clock — GET /api/v1/time is not built yet (backend step 01.6)");
      }
    });
  }, []);

  // GET /api/v1/journeys/{id}/availability — runs on open, and again whenever seatsVersion changes
  useEffect(() => {
    if (!getUser()) {
      return;
    }
    callApi<Availability>("GET", `/api/v1/journeys/${journeyId}/availability`).then((res) => {
      if (res.ok) {
        setSeatsLeft(res.data.tatkal_available);
      }
    });
  }, [journeyId, seatsVersion]);

  // Tick 4 times a second.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() + offset), 250);
    return () => clearInterval(timer);
  }, [offset]);

  const opensAt = opens ? new Date(opens).getTime() : 0;
  const isOpen = skipCountdown || now >= opensAt;

  // ---------- passenger list helpers ----------
  function updatePassenger(index: number, field: "name" | "age", value: string) {
    const copy = [...passengers];
    copy[index] = { ...copy[index], [field]: value };
    setPassengers(copy);
  }

  function addPassenger() {
    if (passengers.length < 4) {
      setPassengers([...passengers, { name: "", age: "" }]);
    }
  }

  function removePassenger(index: number) {
    setPassengers(passengers.filter((_, i) => i !== index));
  }

  // ---------- POST /api/v1/bookings ----------
  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Reuse the key if the last try of this attempt never got a clear answer, else make a new one.
    const key = bookingKey || crypto.randomUUID();
    setBookingKey(key);

    const res = await callApi<Booking>(
      "POST",
      "/api/v1/bookings",
      {
        journey_id: Number(journeyId),
        passengers: passengers.map((p) => ({ name: p.name, age: Number(p.age) })),
      },
      { "Idempotency-Key": key }
    );

    // Keep the key only when we don't know if the booking happened:
    // no answer (network), a server error, or "the first try is still running".
    // Any other answer is final (booked, sold out, fix your input), so the next click is a new attempt.
    const outcomeUnknown = res.status === 0 || res.status >= 500 || res.errorCode === "idempotency_key_in_progress";
    if (!outcomeUnknown) {
      setBookingKey("");
    }

    if (res.ok) {
      rememberPnr(res.data.pnr);
      setBooked(res.data);
      setBookMs(res.ms);
      setSeatsVersion(seatsVersion + 1); // seat count went down, load it again
    } else {
      setError(res.error);
    }
    setLoading(false);
  }

  if (!user) {
    return <LoginRequired />;
  }

  // ---------- success screen ----------
  if (booked) {
    return (
      <Card title="Booking confirmed 🎉">
        <p className="text-sm text-slate-500">{train}</p>
        <p className="my-2 text-lg">
          PNR: <span className="font-mono text-2xl font-bold">{booked.pnr}</span>
        </p>
        <p>Status: {booked.status}</p>
        <p>Berths: {(booked.passengers || []).map((p) => p.berth).join(", ")}</p>
        <p className="mt-1 text-sm text-slate-500">The server answered in {bookMs} ms.</p>
        <div className="mt-4 flex gap-3">
          <Link href={"/bookings/" + booked.pnr} className="rounded bg-orange-600 px-4 py-2 text-white hover:bg-orange-700">
            View ticket
          </Link>
          <Link href="/dashboard" className="rounded border border-slate-300 px-4 py-2 hover:bg-slate-50">
            Back to dashboard
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-orange-600 underline">
        ← Dashboard
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-bold">{train}</h1>
      <p className="mb-6 text-slate-600">
        Journey {journeyId} · TQ seats left: <b>{seatsLeft === null ? "..." : seatsLeft}</b>
      </p>

      {/* ---------- countdown ---------- */}
      <Card>
        <p className="text-sm uppercase tracking-wide text-slate-500">
          {isOpen ? "Tatkal window is OPEN" : "Tatkal window opens in"}
        </p>
        <p className={`font-mono text-5xl font-bold ${isOpen ? "text-green-600" : "text-orange-600"}`}>
          {isOpen ? "BOOK NOW" : formatCountdown(opensAt - now)}
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Opens: {opens ? formatDateTime(opens) : "unknown"} · Now: {new Date(now).toLocaleTimeString()}
        </p>
        <p className="text-sm text-slate-500">Clock: {clockSource}</p>
        {!isOpen && (
          <button
            onClick={() => setSkipCountdown(true)}
            className="mt-3 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50"
          >
            Practice: skip the countdown
          </button>
        )}
      </Card>

      {/* ---------- passenger form ---------- */}
      <Card title="Passengers">
        <form onSubmit={handleBook} className="space-y-4">
          {passengers.map((p, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-6 text-sm text-slate-500">{index + 1}.</span>
              <input
                value={p.name}
                onChange={(e) => updatePassenger(index, "name", e.target.value)}
                placeholder="Name"
                required
                className="flex-1 rounded border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                value={p.age}
                onChange={(e) => updatePassenger(index, "age", e.target.value)}
                placeholder="Age"
                required
                className="w-24 rounded border border-slate-300 px-3 py-2"
              />
              {passengers.length > 1 && (
                <button type="button" onClick={() => removePassenger(index)} className="px-2 text-red-600">
                  ✕
                </button>
              )}
            </div>
          ))}

          {passengers.length < 4 && (
            <button type="button" onClick={addPassenger} className="text-sm text-orange-600 underline">
              + Add passenger (max 4)
            </button>
          )}

          <ErrorBox message={error} />

          <button
            type="submit"
            disabled={!isOpen || loading}
            className="rounded bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? "Booking..." : isOpen ? "Book" : "Locked until the window opens"}
          </button>
        </form>
      </Card>
    </div>
  );
}
