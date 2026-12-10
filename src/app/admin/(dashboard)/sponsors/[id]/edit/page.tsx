"use client";

import { useParams } from "next/navigation";
import SponsorForm from "@/components/admin/sponsors/SponsorForm";
import { useSponsors, useSponsorStoreReady } from "@/lib/stores/sponsor-store";

export default function EditSponsorPage() {
  const params = useParams<{ id: string }>();
  const sponsors = useSponsors();
  const ready = useSponsorStoreReady();

  const sponsor = sponsors.find((item) => item.id === params.id);

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  if (!sponsor) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900">Sponsor Not Found</h2>
        <p className="mt-2 text-sm text-gray-500">
          This sponsor may have been deleted or does not exist.
        </p>
        <a
          href="/admin/sponsors"
          className="mt-5 inline-flex rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Sponsors
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <SponsorForm mode="edit" sponsor={sponsor} />
    </div>
  );
}
