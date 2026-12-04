import { Suspense } from "react";
import Loading from "@/components/Loading";
import Dashboard from "./Dashboard";

// /dashboard
// Dashboard reads the logged-in user from localStorage, which only exists in the browser.
// <Suspense> shows <Loading /> until the browser takes over.
export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard />
    </Suspense>
  );
}
