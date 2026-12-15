"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CompetitionForm from "@/components/admin/competitions/CompetitionForm";
import { addCompetition } from "@/lib/stores/competition-store";
import type { Competition } from "@/lib/types/competition";

export default function NewCompetitionPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(competition: Competition) {
    const result = await addCompetition(competition);

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    if (result.competition) {
      router.push(`/admin/competitions`);
    }
  }

  return (
    <>
      <CompetitionForm
        onSubmit={handleSubmit}
        submitLabel="Create Competition"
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
              Could not create competition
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
