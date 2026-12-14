"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import ClubForm from "@/components/admin/clubs/ClubForm";
import {
  useClubs,
  useClubStoreReady,
  updateClub,
} from "@/lib/stores/club-store";

import type { Club } from "@/lib/types/club";

interface EditClubClientProps {
  clubId: string;
}

export default function EditClubClient({ clubId }: EditClubClientProps) {
  const router = useRouter();

  const clubs = useClubs();
  const isReady = useClubStoreReady();

  const club = clubs.find((item) => item.id === clubId);

  async function handleSubmit(values: Omit<Club, "id">) {
    if (!club) return;

    const result = await updateClub(club.id, values);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    window.alert(result.message);
    router.push(`/admin/clubs/${club.id}`);
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">Loading club information...</p>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-900">Club not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The club may have been deleted or the link is incorrect.
        </p>
        <Link
          href="/admin/clubs"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          Back to Clubs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href={`/admin/clubs/${club.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#02167f]"
        >
          <ArrowLeft size={16} />
          Back to Club Profile
        </Link>

        <h1 className="mt-4 text-2xl font-extrabold text-[#02167f]">
          Edit Club
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update the information for {club.name}.
        </p>
      </div>

      <ClubForm
        key={club.id}
        initialClub={club}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />
    </div>
  );
}
