"use client";

import { useRouter } from "next/navigation";
import PlayerForm from "@/components/admin/players/PlayerForm";
import { addPlayer } from "@/lib/stores/player-store";
import type { Player } from "@/lib/types/player";

export default function NewPlayerPage() {
  const router = useRouter();

  function handleSave(player: Player) {
    const result = addPlayer(player);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.push(`/admin/players/${player.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PlayerForm onSubmit={handleSave} submitLabel="Create Player" />
    </div>
  );
}
