import { Suspense } from "react";
import SponsorDetailsClient from "./SponsorDetailsClient";

interface SponsorDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function SponsorDetailsPage({
  params,
}: SponsorDetailsPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
        </div>
      }
    >
      <SponsorDetailsClient sponsorId={id} />
    </Suspense>
  );
}
