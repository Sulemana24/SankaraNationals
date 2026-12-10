"use client";

import { useRouter } from "next/navigation";
import MatchForm from "@/components/admin/matches/MatchForm";
import { addMatch } from "@/lib/stores/match-store";
import type { Match } from "@/lib/types/match";

export default function NewMatchPage() {
  const router = useRouter();

  function handleSave(match: Match) {
    const result = addMatch(match);

    if (!result.success || !result.match) {
      window.alert(result.message);
      return;
    }

    router.push(`/admin/matches/${result.match.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <MatchForm onSubmit={handleSave} submitLabel="Schedule Match" />
    </div>
  );
}
