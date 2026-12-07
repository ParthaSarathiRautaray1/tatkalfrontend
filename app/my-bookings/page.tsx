import { Suspense } from "react";
import Loading from "@/components/Loading";
import MyBookings from "./MyBookings";

// /my-bookings  — every booking of the logged-in user
export default function MyBookingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <MyBookings />
    </Suspense>
  );
}
