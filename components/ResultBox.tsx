import { ApiResult, errorText } from "@/lib/api";

// Shows the answer of one API call: green for success, red for an error,
// plus the raw JSON so you can see exactly what Laravel sent.
export default function ResultBox({ result }: { result: ApiResult }) {
  const ok = result.status >= 200 && result.status < 300;

  return (
    <div className={`mt-4 rounded-md border p-4 ${ok ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
      <p className="font-semibold">
        HTTP {result.status === 0 ? "—" : result.status} · {result.ms} ms
      </p>

      {ok && result.data.pnr && (
        <div className="mt-2">
          <p>
            PNR: <span className="font-mono text-lg font-bold">{result.data.pnr}</span>
          </p>
          <p>Status: {result.data.status}</p>
          <p>Berths: {result.data.berths?.join(", ")}</p>
        </div>
      )}

      {!ok && <p className="mt-2 text-red-700">{errorText(result)}</p>}

      <pre className="mt-3 overflow-x-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
        {JSON.stringify(result.data, null, 2)}
      </pre>
    </div>
  );
}
