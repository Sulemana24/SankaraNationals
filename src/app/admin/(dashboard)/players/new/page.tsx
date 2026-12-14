"use client";

import { useRouter } from "next/navigation";
import PlayerForm from "@/components/admin/players/PlayerForm";
import { addPlayer } from "@/lib/stores/player-store";
import type { Player } from "@/lib/types/player";

export default function NewPlayerPage() {
  const router = useRouter();

  async function handleSave(player: Player) {
    const result = await addPlayer(player);

    if (!result.success) {
      throw new Error(result.message);
    }

    if (!result.player) {
      throw new Error(
        "Player was created, but the returned player record is missing.",
      );
    }

    router.push(`/admin/players/${result.player.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PlayerForm onSubmit={handleSave} submitLabel="Create Player" />
    </div>
  );
}
