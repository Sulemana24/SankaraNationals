"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import ClubForm from "@/components/admin/clubs/ClubForm";
import { addClub } from "@/lib/stores/club-store";

export default function NewClubPage() {
  const router = useRouter();

  async function handleSubmit(club: Parameters<typeof addClub>[0]) {
    const result = await addClub({
      ...club,
      createdAt: new Date().toISOString(),
    });

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    window.alert(result.message);
    router.push(`/admin/clubs/${result.club.id}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/admin/clubs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#02167f]"
        >
          <ArrowLeft size={16} />
          Back to Club Directory
        </Link>

        <h1 className="mt-4 text-2xl font-extrabold text-[#02167f]">
          Register New Club
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a club to the central club directory.
        </p>
      </div>

      <ClubForm onSubmit={handleSubmit} />
    </div>
  );
}
