import { Suspense } from "react";
import Loading from "@/components/Loading";
import TicketView from "./TicketView";

// /bookings/4829103756  — one ticket, found by its PNR
export default function TicketPage() {
  return (
    <Suspense fallback={<Loading />}>
      <TicketView />
    </Suspense>
  );
}
