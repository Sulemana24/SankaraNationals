"use client";

import { useRouter } from "next/navigation";
import {
  useCompetitions,
  useCompetitionStoreReady,
  updateCompetition,
} from "@/lib/stores/competition-store";
import CompetitionForm from "@/components/admin/competitions/CompetitionForm";
import type { Competition } from "@/lib/types/competition";

interface EditCompetitionClientProps {
  competitionId: string;
}

export default function EditCompetitionClient({
  competitionId,
}: EditCompetitionClientProps) {
  const router = useRouter();

  const competitions = useCompetitions();
  const ready = useCompetitionStoreReady();

  const competition = competitions.find((item) => item.id === competitionId);

  function handleSubmit(updatedCompetition: Competition) {
    const result = updateCompetition(updatedCompetition);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.push(`/admin/competitions/${competitionId}`);
  }

  if (!ready) {
    return (
      <div className="p-8 text-sm text-slate-500">Loading competition...</div>
    );
  }

  if (!competition) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-bold text-slate-900">
          Competition not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This competition may have been deleted or does not exist.
        </p>
        <button
          onClick={() => router.push("/admin/competitions")}
          className="mt-5 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Competitions
        </button>
      </div>
    );
  }

  return (
    <CompetitionForm
      key={competition.id}
      initialCompetition={competition}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
    />
  );
}
