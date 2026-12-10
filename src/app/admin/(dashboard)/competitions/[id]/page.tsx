import { Suspense } from "react";
import CompetitionDetailClient from "./CompetitionDetailClient";

interface CompetitionDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function CompetitionDetailsPage({
  params,
}: CompetitionDetailsPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading competition details...
        </div>
      }
    >
      <CompetitionDetailClient competitionId={id} />
    </Suspense>
  );
}
