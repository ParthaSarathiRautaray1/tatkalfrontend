// Small helpers for showing dates and times.

// "2026-12-04T10:00:00+00:00" -> "4 Dec 2026, 3:30 pm" (in your computer's time zone)
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

// 3725000 ms -> "01:02:05"
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

// { number: "12001", name: "Express 1" } -> "12001 Express 1"
export function trainLabel(train: { number: string; name: string } | undefined): string {
  return train ? train.number + " " + train.name : "";
}

// 150000 paise -> "₹1,500"
export function rupees(paise: number): string {
  return "₹" + (paise / 100).toLocaleString("en-IN");
}

// Tomorrow as "YYYY-MM-DD" (the format <input type="date"> and the backend use)
export function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}
