"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import ResultBox from "@/components/ResultBox";
import { ApiResult, callApi } from "@/lib/api";

type PassengerInput = { name: string; age: string };

// Tatkal for AC opens at 10:00:00 (the day before travel).
function todayAt10(nowMs: number): number {
  const d = new Date(nowMs);
  d.setHours(10, 0, 0, 0);
  return d.getTime();
}

// 3725000 ms -> "01:02:05"
function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

// Book page ( /book ): countdown (step 01.6) + booking form for POST /api/bookings (step 01.4).
export default function BookPage() {
  // ---------- clock ----------
  const [now, setNow] = useState(0); // 0 = clock not started yet
  const [offset, setOffset] = useState(0); // server time minus browser time
  const [clockSource, setClockSource] = useState("checking...");
  const [practiceOpensAt, setPracticeOpensAt] = useState(0); // 0 = use the real 10:00 window

  // ---------- form ----------
  const [journeyId, setJourneyId] = useState("1"); // journey 1 = the hot train
  const [passengers, setPassengers] = useState<PassengerInput[]>([{ name: "", age: "" }]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  // Ask the backend for the time once. Fairness needs ONE clock, not each user's browser clock.
  useEffect(() => {
    callApi("GET", "/api/time").then((res) => {
      if (res.status === 200 && res.data.now) {
        setOffset(new Date(res.data.now).getTime() - Date.now());
        setClockSource("server clock (GET /api/time)");
      } else {
        setClockSource("browser clock — GET /api/time is not built yet (backend step 01.6)");
      }
    });
  }, []);

  // Tick 4 times a second.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() + offset), 250);
    return () => clearInterval(timer);
  }, [offset]);

  const opensAt = practiceOpensAt || todayAt10(now);
  const isOpen = now > 0 && now >= opensAt;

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

  // ---------- submit ----------
  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const res = await callApi("POST", "/api/bookings", {
      journey_id: Number(journeyId),
      passengers: passengers.map((p) => ({ name: p.name, age: Number(p.age) })),
    });

    setResult(res);
    setLoading(false);
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Book Tatkal</h1>

      {/* ---------- countdown ---------- */}
      <Card>
        <p className="text-sm uppercase tracking-wide text-slate-500">
          {isOpen ? "Tatkal window is OPEN" : "Tatkal window opens in"}
        </p>
        <p className={`font-mono text-5xl font-bold ${isOpen ? "text-green-600" : "text-orange-600"}`}>
          {now === 0 ? "--:--:--" : isOpen ? "BOOK NOW" : formatTime(opensAt - now)}
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Now: {now === 0 ? "..." : new Date(now).toLocaleTimeString()} · Clock: {clockSource}
        </p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => setPracticeOpensAt(now + 10000)}
            className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50"
          >
            Practice: open in 10 s
          </button>
          {practiceOpensAt > 0 && (
            <button
              onClick={() => setPracticeOpensAt(0)}
              className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50"
            >
              Back to real 10:00 window
            </button>
          )}
        </div>
      </Card>

      {/* ---------- booking form ---------- */}
      <Card title="Passenger details">
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Journey ID</label>
            <input
              type="number"
              value={journeyId}
              onChange={(e) => setJourneyId(e.target.value)}
              className="w-32 rounded border border-slate-300 px-3 py-2"
            />
            <span className="ml-2 text-sm text-slate-500">1 = train 12001 tomorrow (the hot train)</span>
          </div>

          {passengers.map((p, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-6 text-sm text-slate-500">{index + 1}.</span>
              <input
                value={p.name}
                onChange={(e) => updatePassenger(index, "name", e.target.value)}
                placeholder="Name"
                className="flex-1 rounded border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                value={p.age}
                onChange={(e) => updatePassenger(index, "age", e.target.value)}
                placeholder="Age"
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

          <div>
            <button
              type="submit"
              disabled={!isOpen || loading}
              className="rounded bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading ? "Booking..." : isOpen ? "Book" : "Locked until the window opens"}
            </button>
          </div>
        </form>

        {result && <ResultBox result={result} />}
      </Card>
    </div>
  );
}
