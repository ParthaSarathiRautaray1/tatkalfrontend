import { Suspense } from "react";
import Loading from "@/components/Loading";
import AuditPanel from "./AuditPanel";

// /audit — shows, berth by berth, which seats were sold to more than one person (step 01.9)
export default function AuditPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AuditPanel />
    </Suspense>
  );
}
