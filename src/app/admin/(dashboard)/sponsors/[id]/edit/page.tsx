import { Suspense } from "react";
import EditSponsorClient from "./EditSponsorClient";

interface EditSponsorPageProps {
  params: Promise<{ id: string }>;
}

async function SponsorEditContent({ params }: EditSponsorPageProps) {
  const { id } = await params;

  return <EditSponsorClient sponsorId={id} />;
}

export default function EditSponsorPage({ params }: EditSponsorPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
        </div>
      }
    >
      <SponsorEditContent params={params} />
    </Suspense>
  );
}
