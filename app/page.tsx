import Link from "next/link";
import Card from "@/components/Card";
import { CURRENT_STATION, ENDPOINTS, M02_STEPS } from "@/lib/progress";

// Home page ( / ): a welcome box, then how far the backend has come on the roadmap.
// The roadmap data lives in lib/progress.ts — edit that file as you finish steps.
export default function HomePage() {
  const doneCount = M02_STEPS.filter((step) => step.status === "done").length;

  return (
    <div>
      {/* ---------- welcome ---------- */}
      <section className="mb-8 rounded-lg bg-slate-900 p-8 text-white">
        <h1 className="mb-2 text-4xl font-bold">
          Tatkal opens at <span className="text-orange-400">10:00:00</span>.
        </h1>
        <p className="mb-6 max-w-xl text-slate-300">
          Thousands of people, a few hundred berths, one second. Log in, pick a train and race for a Tatkal ticket.
        </p>
        <div className="flex gap-3">
          <Link href="/dashboard" className="rounded bg-orange-600 px-5 py-2 font-semibold hover:bg-orange-700">
            Start booking
          </Link>
          <Link href="/register" className="rounded border border-slate-500 px-5 py-2 font-semibold hover:bg-slate-800">
            Create an account
          </Link>
        </div>
      </section>

      {/* ---------- roadmap progress ---------- */}
      <h2 className="mb-1 text-2xl font-bold">Backend progress</h2>
      <p className="mb-4 text-slate-600">
        Current station: <b>{CURRENT_STATION}</b> · {doneCount} of {M02_STEPS.length} steps done
      </p>

      <Card title="M02 steps">
        <ul className="space-y-3">
          {M02_STEPS.map((step) => (
            <li key={step.id} className="flex gap-3">
              <span
                className={`mt-0.5 h-5 w-5 shrink-0 rounded-full ${
                  step.status === "done" ? "bg-green-500" : "border-2 border-slate-300"
                }`}
              />
              <div>
                <p className="font-medium">
                  <span className="font-mono text-sm text-slate-500">{step.id}</span> {step.title}
                </p>
                <p className="text-sm text-slate-500">{step.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Backend API endpoints">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              <th className="py-2">Method</th>
              <th>Path</th>
              <th>Auth</th>
              <th>Used on</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((ep) => (
              <tr key={ep.method + ep.path} className="border-b last:border-0">
                <td className="py-2 font-mono">{ep.method}</td>
                <td className="font-mono">{ep.path}</td>
                <td>{ep.auth}</td>
                <td className="text-slate-600">{ep.page}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
