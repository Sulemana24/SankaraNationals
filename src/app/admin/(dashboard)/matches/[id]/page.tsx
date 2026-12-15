import { Suspense } from "react";
import MatchDetailsClient from "./MatchDetailsClient";

interface MatchDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function MatchDetailsContent({ params }: MatchDetailsPageProps) {
  const { id } = await params;

  return <MatchDetailsClient matchId={id} />;
}

export default function MatchDetailsPage({ params }: MatchDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f] border-t-transparent" />
        </div>
      }
    >
      <MatchDetailsContent params={params} />
    </Suspense>
  );
}
