"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MatchForm from "@/components/admin/matches/MatchForm";
import { addMatch } from "@/lib/stores/match-store";
import type { Match } from "@/lib/types/match";

export default function NewFixturePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSave(match: Match) {
    const result = await addMatch(match);

    if (!result.success || !result.match) {
      window.alert(result.message);
      return;
    }

    router.push("/admin/fixtures");
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div>
        <p className="text-sm font-medium text-[#02167f]">
          Football Operations
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Schedule Fixture
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Add an upcoming fixture to the club schedule.
        </p>
      </div>

      <MatchForm onSubmit={handleSave} submitLabel="Save Fixture" />
    </div>
  );
}
