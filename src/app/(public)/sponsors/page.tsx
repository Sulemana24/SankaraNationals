import { Suspense } from "react";
import SponsorsPageClient from "./SponsorsPageClient";
import { getSponsors } from "@/lib/data/sponsors-server";

async function SponsorsPageWrapper() {
  const sponsors = await getSponsors();

  return <SponsorsPageClient sponsors={sponsors} />;
}

export default function SponsorsPage() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <SponsorsPageWrapper />
    </Suspense>
  );
}