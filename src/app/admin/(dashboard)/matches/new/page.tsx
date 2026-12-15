"use client";

import { useRouter } from "next/navigation";
import MatchForm from "@/components/admin/matches/MatchForm";
import { addMatch } from "@/lib/stores/match-store";
import type { Match } from "@/lib/types/match";

export default function NewMatchPage() {
  const router = useRouter();

  async function handleSave(match: Match) {
    const result = await addMatch(match);

    if (!result.success || !result.match) {
      window.alert(result.message);
      return;
    }

    router.push("/admin/fixtures");
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <MatchForm onSubmit={handleSave} submitLabel="Schedule Match" />
    </div>
  );
}
