"use client";

import { useRouter } from "next/navigation";
import CompetitionForm from "@/components/admin/competitions/CompetitionForm";
import { addCompetition } from "@/lib/stores/competition-store";
import type { Competition } from "@/lib/types/competition";

export default function NewCompetitionPage() {
  const router = useRouter();

  function handleSubmit(competition: Competition) {
    const result = addCompetition(competition);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.push(`/admin/competitions/${result.competition.id}`);
  }

  return (
    <CompetitionForm onSubmit={handleSubmit} submitLabel="Create Competition" />
  );
}
