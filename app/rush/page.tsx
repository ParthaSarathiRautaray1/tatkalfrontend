import { Suspense } from "react";
import Loading from "@/components/Loading";
import RushPanel from "./RushPanel";

// /rush — a tiny in-browser version of the k6 rush (steps 01.7 and 01.8)
export default function RushPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RushPanel />
    </Suspense>
  );
}
