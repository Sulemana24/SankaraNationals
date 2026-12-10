import { Suspense } from "react";
import ClubDetailsClient from "./ClubDetailsClient";

interface ClubDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ClubDetailsPage({
  params,
}: ClubDetailsPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f] border-t-transparent" />
        </div>
      }
    >
      <ClubDetailsClient clubId={id} />
    </Suspense>
  );
}
