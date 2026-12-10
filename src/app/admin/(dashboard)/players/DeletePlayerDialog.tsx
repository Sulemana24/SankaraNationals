"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { Player } from "@/lib/types/player";

interface DeletePlayerDialogProps {
  player: Player | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export default function DeletePlayerDialog({
  player,
  onClose,
  onConfirm,
}: DeletePlayerDialogProps) {
  const [deleting, setDeleting] = useState(false);

  if (!player) return null;

  const playerId = player.id;

  function handleDelete() {
    setDeleting(true);
    onConfirm(playerId);
    setDeleting(false);
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle size={23} />
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <h2 className="mt-5 text-lg font-bold text-slate-900">
          Delete player?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          You are about to remove{" "}
          <strong className="text-slate-800">
            {player.firstName} {player.lastName}
          </strong>{" "}
          from the demonstration squad. This action cannot be undone.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            Delete Player
          </button>
        </div>
      </div>
    </div>
  );
}
