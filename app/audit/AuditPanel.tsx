"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import LoginRequired from "@/components/LoginRequired";
import { callApi, getUser } from "@/lib/api";
import { Audit, AuditBerth } from "@/lib/types";

// The double-booking audit as a picture: every Tatkal berth of one journey, coloured by
// how many people it was sold to. Run it after a k6 rush (Run B) to show the race condition.
export default function AuditPanel() {
  use(browser()); // render only in the browser (we read localStorage)
  const user = getUser();

  const [journeyId, setJourneyId] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [audit, setAudit] = useState<Audit | null>(null);
  const [selected, setSelected] = useState<AuditBerth | null>(null); // the berth the user clicked
  const [ms, setMs] = useState(0);

  async function runAudit() {
    setLoading(true);
    setError("");
    setSelected(null);

    const res = await callApi<Audit>("GET", "/api/v1/journeys/" + journeyId + "/audit");

    setMs(res.ms);
    if (res.ok) {
      setAudit(res.data);
    } else {
      setAudit(null);
      setError(res.error);
    }
    setLoading(false);
  }

  if (!user) {
    return <LoginRequired />;
  }

  // Group the berths by coach, so we can draw one row per coach: { S1: [...], S2: [...] }
  const coaches: Record<string, AuditBerth[]> = {};
  if (audit) {
    audit.berths.forEach((berth) => {
      if (!coaches[berth.coach]) {
        coaches[berth.coach] = [];
      }
      coaches[berth.coach].push(berth);
    });
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Double-booking Audit</h1>

      <Card title="Which berths were sold to more than one person?">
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
          <button
            onClick={runAudit}
            disabled={loading}
            className="rounded bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700 disabled:bg-slate-400"
          >
            {loading ? "Running audit... (about 5 s)" : "Run audit"}
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Run this after a k6 rush. It reads the database, so it sees every booking, not just the ones made from this
          browser. It takes a few seconds because the seats table has no index yet (fixed in M06).
        </p>
        <ErrorBox message={error} />
      </Card>

      {audit && (
        <>
          {/* ---------- the headline numbers ---------- */}
          <Card title={audit.train + " · " + audit.journey_date}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Stat label="Tatkal berths on the train" value={audit.summary.tq_berths} />
              <Stat
                label="Confirmed tickets issued"
                value={audit.summary.confirmed_bookings}
                color={audit.summary.confirmed_bookings > audit.summary.tq_berths ? "text-red-600" : "text-green-600"}
              />
              <Stat
                label="Berths sold more than once"
                value={audit.summary.berths_sold_twice}
                color={audit.summary.berths_sold_twice > 0 ? "text-red-600" : "text-green-600"}
              />
              <Stat
                label="Worst berth: sold to this many people"
                value={audit.summary.worst_times_sold}
                color={audit.summary.worst_times_sold > 1 ? "text-red-600" : ""}
              />
            </div>

            {audit.summary.berths_sold_twice > 0 ? (
              <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">
                <b>
                  {audit.summary.confirmed_bookings.toLocaleString("en-IN")} tickets were confirmed for only{" "}
                  {audit.summary.tq_berths} berths.
                </b>{" "}
                {audit.summary.passengers_without_own_berth.toLocaleString("en-IN")} passengers hold a confirmed ticket
                for a berth that someone else also holds. On the day of travel, they would all arrive at the same seat.
              </p>
            ) : (
              <p className="mt-4 rounded bg-green-50 p-3 text-sm text-green-700">
                No berth was sold twice. Every confirmed ticket has its own berth.
              </p>
            )}
            <p className="mt-2 text-xs text-slate-400">Audit took {ms} ms.</p>
          </Card>

          {/* ---------- the berth map ---------- */}
          <Card title="Berth map · click a red berth to see who holds it">
            <Legend />
            <div className="mt-4 space-y-2">
              {Object.keys(coaches).map((coach) => (
                <div key={coach} className="flex items-start gap-3">
                  <span className="w-8 pt-1 font-mono text-sm font-semibold text-slate-500">{coach}</span>
                  <div className="flex flex-wrap gap-1">
                    {coaches[coach].map((berth) => (
                      <BerthBox
                        key={berth.seat_id}
                        berth={berth}
                        isSelected={selected?.seat_id === berth.seat_id}
                        onClick={() => setSelected(berth)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* ---------- details of the clicked berth ---------- */}
          {selected && (
            <Card title={"Berth " + selected.berth + " (" + selected.berth_type + ")"}>
              <p
                className={`mb-3 text-sm font-medium ${selected.times_sold > 1 ? "text-red-600" : "text-slate-600"}`}
              >
                {selected.times_sold === 0 && "Nobody booked this berth."}
                {selected.times_sold === 1 && "Sold once. Correct."}
                {selected.times_sold > 1 &&
                  "Sold to " + selected.times_sold + " different bookings. All of them got a confirmed PNR."}
              </p>
              {selected.times_sold > 0 && (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="py-2">#</th>
                      <th>PNR</th>
                      <th>Booked by</th>
                      <th>Booked at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.bookings.map((booking, i) => (
                      <tr key={booking.pnr} className="border-b last:border-0">
                        <td className="py-1">{i + 1}</td>
                        <td className="font-mono">{booking.pnr}</td>
                        <td>{booking.user || "—"}</td>
                        <td>{booking.booked_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}

// One small square on the berth map. The colour says how many people got this berth.
function BerthBox({ berth, isSelected, onClick }: { berth: AuditBerth; isSelected: boolean; onClick: () => void }) {
  let colour = "bg-green-100 text-green-800 border-green-300"; // 0: still free
  if (berth.times_sold === 1) {
    colour = "bg-blue-100 text-blue-800 border-blue-300"; // 1: sold once, correct
  } else if (berth.times_sold > 1 && berth.times_sold < 10) {
    colour = "bg-red-200 text-red-900 border-red-400"; // 2-9: sold twice or more
  } else if (berth.times_sold >= 10) {
    colour = "bg-red-600 text-white border-red-700"; // 10+: very bad
  }

  return (
    <button
      onClick={onClick}
      title={berth.berth + ": sold " + berth.times_sold + " time(s)"}
      className={`flex h-10 w-10 flex-col items-center justify-center rounded border text-[10px] leading-tight ${colour} ${
        isSelected ? "ring-2 ring-slate-900" : ""
      }`}
    >
      <span>{berth.berth.split("-")[1]}</span>
      {berth.times_sold > 1 && <span className="font-bold">×{berth.times_sold}</span>}
    </button>
  );
}

// What each colour means.
function Legend() {
  const items = [
    { colour: "bg-green-100 border-green-300", text: "Free" },
    { colour: "bg-blue-100 border-blue-300", text: "Sold once (correct)" },
    { colour: "bg-red-200 border-red-400", text: "Sold 2–9 times" },
    { colour: "bg-red-600 border-red-700", text: "Sold 10+ times" },
  ];
  return (
    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
      {items.map((item) => (
        <span key={item.text} className="flex items-center gap-1">
          <span className={`inline-block h-3 w-3 rounded border ${item.colour}`} />
          {item.text}
        </span>
      ))}
    </div>
  );
}

// One number with a small label under it.
function Stat({ label, value, color = "" }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <p className={`text-2xl font-bold ${color}`}>{value.toLocaleString("en-IN")}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
