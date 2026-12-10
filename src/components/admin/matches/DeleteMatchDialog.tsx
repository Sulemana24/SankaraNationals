"use client";

import { AlertTriangle, X } from "lucide-react";
import type { Match } from "@/lib/types/match";

interface DeleteMatchDialogProps {
  match: Match | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export default function DeleteMatchDialog({
  match,
  onClose,
  onConfirm,
}: DeleteMatchDialogProps) {
  if (!match) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-match-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle size={24} />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <h2
          id="delete-match-title"
          className="text-lg font-bold text-slate-900"
        >
          Delete this match?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Are you sure you want to delete{" "}
          <strong className="text-slate-800">
            {match.homeTeam} vs {match.awayTeam}
          </strong>
          ? This action cannot be undone.
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(match.id)}
            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Delete Match
          </button>
        </div>
      </div>
    </div>
  );
}
