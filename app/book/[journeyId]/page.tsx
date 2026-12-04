import { Suspense } from "react";
import Loading from "@/components/Loading";
import BookForm from "./BookForm";

// /book/5?train=12001%20Express%201&opens=2026-12-04T10:00:00+00:00
// [journeyId] in the folder name makes this a dynamic route: /book/1, /book/2, ...
export default function BookPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BookForm />
    </Suspense>
  );
}
