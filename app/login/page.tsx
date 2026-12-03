"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import ResultBox from "@/components/ResultBox";
import { ApiResult, callApi, getTestUser, getToken, saveLogin } from "@/lib/api";

// Login page ( /login ).
// The backend has no login endpoint yet, so there are two ways to say who you are:
//   1. A Sanctum token (works today)
//   2. X-Test-User: N  (works once backend step 01.5 is done)
export default function LoginPage() {
  const [token, setToken] = useState("");
  const [testUser, setTestUser] = useState("");
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  // When the page opens, fill the inputs with what was saved before.
  // (localStorage only exists in the browser, so we must read it after the page loads.)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from localStorage
    setToken(getToken());
    setTestUser(getTestUser());
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveLogin(token, testUser);
    setSaved(true);
  }

  async function checkWhoAmI() {
    setResult(null);
    const res = await callApi("GET", "/api/user");
    setResult(res);
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Login</h1>

      <Card title="Who am I?">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Sanctum token</label>
            <input
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                setSaved(false);
              }}
              placeholder="1|abc123..."
              className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Test user number (X-Test-User)</label>
            <input
              value={testUser}
              onChange={(e) => {
                setTestUser(e.target.value);
                setSaved(false);
              }}
              placeholder="e.g. 7  (only works after backend step 01.5)"
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="rounded bg-orange-600 px-4 py-2 font-medium text-white hover:bg-orange-700">
              Save
            </button>
            <button
              type="button"
              onClick={checkWhoAmI}
              className="rounded border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50"
            >
              Check: GET /api/user
            </button>
            {saved && <span className="text-sm text-green-700">Saved in this browser ✓</span>}
          </div>
        </form>

        {result && <ResultBox result={result} />}
      </Card>

      <Card title="How to get a token (until the backend has a login endpoint)">
        <p className="mb-2 text-sm">In the backend folder run:</p>
        <pre className="overflow-x-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
{`cd D:\\tatkalsim
php artisan tinker
> App\\Models\\User::find(1)->createToken('dev')->plainTextToken`}
        </pre>
        <p className="mt-2 text-sm text-slate-600">
          Copy the text it prints (like <code className="font-mono">1|Xyz...</code>), paste it above and press Save.
          User 1 is <code className="font-mono">user1@tatkal.test</code> from TatkalSeeder.
        </p>
      </Card>
    </div>
  );
}
