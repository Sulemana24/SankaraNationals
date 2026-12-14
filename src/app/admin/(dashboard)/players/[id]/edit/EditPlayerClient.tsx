"use client";

import { useRouter } from "next/navigation";
import PlayerForm from "@/components/admin/players/PlayerForm";
import {
  updatePlayer,
  usePlayers,
  usePlayerStoreReady,
} from "@/lib/stores/player-store";
import type { Player } from "@/lib/types/player";

interface EditPlayerClientProps {
  playerId: string;
}

export default function EditPlayerClient({ playerId }: EditPlayerClientProps) {
  const router = useRouter();

  const players = usePlayers();
  const isReady = usePlayerStoreReady();

  const player = players.find((item) => item.id === playerId);

  async function handleSave(updatedPlayer: Player) {
    const result = await updatePlayer(updatedPlayer);

    if (!result.success) {
      throw new Error(result.message);
    }

    if (!result.player) {
      throw new Error(
        "Player was updated, but the returned record is missing.",
      );
    }

    router.push(`/admin/players/${result.player.id}`);
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading player information...</p>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Player not found</h1>

        <p className="mt-2 text-sm text-slate-500">
          This player may have been deleted or the link may be incorrect.
        </p>

        <button
          onClick={() => router.push("/admin/players")}
          className="mt-5 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00115f]"
        >
          Back to Players
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PlayerForm
        key={player.id}
        initialPlayer={player}
        onSubmit={handleSave}
        submitLabel="Save Changes"
      />
    </div>
  );
}
