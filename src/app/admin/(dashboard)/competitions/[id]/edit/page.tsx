import { Suspense } from "react";
import EditCompetitionClient from "./EditCompetitionClient";

interface EditCompetitionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCompetitionPage({
  params,
}: EditCompetitionPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f] border-t-transparent" />
        </div>
      }
    >
      <EditCompetitionClient competitionId={id} />
    </Suspense>
  );
}
