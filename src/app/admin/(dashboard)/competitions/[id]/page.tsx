import { Suspense } from "react";
import CompetitionPageWrapper from "./CompetitionPageWrapper";

export default function CompetitionDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading competition details...
        </div>
      }
    >
      <CompetitionPageWrapper />
    </Suspense>
  );
}
