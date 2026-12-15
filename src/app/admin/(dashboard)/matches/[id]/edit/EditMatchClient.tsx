"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import MatchForm from "@/components/admin/matches/MatchForm";

import {
  updateMatch,
  useMatches,
  useMatchStoreReady,
} from "@/lib/stores/match-store";

import type { Match } from "@/lib/types/match";

interface EditMatchClientProps {
  matchId: string;
}

export default function EditMatchClient({ matchId }: EditMatchClientProps) {
  const router = useRouter();

  const matches = useMatches();
  const isReady = useMatchStoreReady();

  const match = matches.find((item) => item.id === matchId);

  async function handleSave(updatedMatch: Match) {
    const result = await updateMatch(updatedMatch);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.push(`/admin/matches/${updatedMatch.id}`);
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-[#02167f]" size={30} />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Match not found</h1>

        <p className="mt-2 text-sm text-slate-500">
          This match may have been deleted or the link may be incorrect.
        </p>

        <Link
          href="/admin/matches"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to Matches
        </Link>
      </div>
    );
  }

  return (
    <MatchForm
      key={match.id}
      initialMatch={match}
      onSubmit={handleSave}
      submitLabel="Save Changes"
    />
  );
}
