"use client";

import { useState, type FormEvent } from "react";
import { X, Save } from "lucide-react";
import type { Player, PlayerPosition, PlayerStatus } from "@/lib/types/player";

interface PlayerFormModalProps {
  player?: Player | null;
  onClose: () => void;
  onSave: (player: Player) => void;
}

const emptyPlayer: Omit<Player, "id"> = {
  firstName: "",
  lastName: "",
  squadNumber: 1,
  position: "Midfielder",
  nationality: "Ghana",
  dateOfBirth: "",
  preferredFoot: "Right",
  appearances: 0,
  goals: 0,
  assists: 0,
  status: "Active",
  joinedDate: new Date().toISOString().slice(0, 10),
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export default function PlayerFormModal({
  player,
  onClose,
  onSave,
}: PlayerFormModalProps) {
  const [form, setForm] = useState<Omit<Player, "id">>(() => {
    if (!player) return { ...emptyPlayer };

    const { id, ...playerData } = player;
    return playerData;
  });

  const updateField = <K extends keyof Omit<Player, "id">>(
    field: K,
    value: Omit<Player, "id">[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSave({
      ...form,
      id: player?.id ?? `PLY-${Date.now()}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {player ? "Edit Player" : "Add New Player"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the player&apos;s squad and profile information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
          <section>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">
              Personal information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>First name *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. Ibrahim"
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>Last name *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. Sulemana"
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>Date of birth</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.dateOfBirth}
                  onChange={(e) => updateField("dateOfBirth", e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>Nationality</label>
                <input
                  className={inputClass}
                  value={form.nationality}
                  onChange={(e) => updateField("nationality", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">
              Squad information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Squad number *</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="99"
                  className={inputClass}
                  value={form.squadNumber}
                  onChange={(e) =>
                    updateField("squadNumber", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Position *</label>
                <select
                  className={inputClass}
                  value={form.position}
                  onChange={(e) =>
                    updateField("position", e.target.value as PlayerPosition)
                  }
                >
                  <option value="Goalkeeper">Goalkeeper</option>
                  <option value="Defender">Defender</option>
                  <option value="Midfielder">Midfielder</option>
                  <option value="Forward">Forward</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Preferred foot</label>
                <select
                  className={inputClass}
                  value={form.preferredFoot}
                  onChange={(e) =>
                    updateField(
                      "preferredFoot",
                      e.target.value as "Right" | "Left" | "Both",
                    )
                  }
                >
                  <option value="Right">Right</option>
                  <option value="Left">Left</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Joined club</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.joinedDate}
                  onChange={(e) => updateField("joinedDate", e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Player status</label>
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(e) =>
                    updateField("status", e.target.value as PlayerStatus)
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Injured">Injured</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Transferred">Transferred</option>
                  <option value="Loaned">Loaned</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">
              Player statistics
            </h3>

            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ["appearances", "Appearances"],
                  ["goals", "Goals"],
                  ["assists", "Assists"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className={labelClass}>{label}</label>
                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    value={form[field]}
                    onChange={(e) =>
                      updateField(field, Math.max(0, Number(e.target.value)))
                    }
                  />
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Demo values only. In the database version, match records should
              update these statistics automatically.
            </p>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#02167f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#03115e]"
            >
              <Save size={16} />
              {player ? "Save Changes" : "Add Player"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
