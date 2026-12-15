"use client";

import { useState } from "react";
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const competitions = useCompetitions();
  const ready = useCompetitionStoreReady();

  const competition = competitions.find((item) => item.id === competitionId);

  async function handleSubmit(updatedCompetition: Competition) {
    const result = await updateCompetition(updatedCompetition);

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    router.push(`/admin/competitions`);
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
    <>
      <CompetitionForm
        key={competition.id}
        initialCompetition={competition}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />

      {errorMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="error-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setErrorMessage(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2
              id="error-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Could not save changes
            </h2>
            <p className="mt-2 text-sm text-slate-600">{errorMessage}</p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#02167f]/90"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
