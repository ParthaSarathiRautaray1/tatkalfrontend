import Link from "next/link";
import Card from "@/components/Card";
import { CURRENT_STATION, ENDPOINTS, M01_STEPS } from "@/lib/progress";

// Home page ( / ). Shows how far the backend has come on the roadmap.
// The data lives in lib/progress.ts — edit that file as you finish steps.
export default function HomePage() {
  const doneCount = M01_STEPS.filter((step) => step.status === "done").length;

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Backend progress</h1>
      <p className="mb-6 text-slate-600">
        Current station: <b>{CURRENT_STATION}</b> · {doneCount} of {M01_STEPS.length} steps done
      </p>

      <Card title="M01 steps">
        <ul className="space-y-3">
          {M01_STEPS.map((step) => (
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
              <th>Status</th>
              <th>Used on</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((ep) => (
              <tr key={ep.path} className="border-b last:border-0">
                <td className="py-2 font-mono">{ep.method}</td>
                <td className="font-mono">{ep.path}</td>
                <td>{ep.auth}</td>
                <td>{ep.ready ? "✅ ready" : "⏳ not built"}</td>
                <td>
                  <Link href={ep.page} className="text-orange-600 underline">
                    {ep.page}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="How to start">
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>
            Backend: <code className="font-mono">cd D:\tatkalsim</code> then{" "}
            <code className="font-mono">php artisan serve</code>
          </li>
          <li>
            Frontend: <code className="font-mono">cd D:\tatkalfrontend</code> then{" "}
            <code className="font-mono">npm run dev</code> and open http://localhost:3000
          </li>
          <li>
            Go to <Link href="/login" className="text-orange-600 underline">Login</Link> and paste a Sanctum token
          </li>
          <li>
            Book a berth on <Link href="/book" className="text-orange-600 underline">Book Tatkal</Link>, then try the{" "}
            <Link href="/rush" className="text-orange-600 underline">Mini Rush</Link>
          </li>
        </ol>
      </Card>
    </div>
  );
}
