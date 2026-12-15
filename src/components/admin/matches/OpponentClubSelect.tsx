"use client";
import { useEffect } from "react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, Shield, CheckCircle2, X } from "lucide-react";
import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";
import type { Club } from "@/lib/types/club";

interface OpponentClubSelectProps {
  selectedClubId?: string;
  excludeClubId?: string;
  onSelect: (club: Club | null) => void;
  onExternalChange?: (name: string) => void;
  externalValue?: string;
}

export default function OpponentClubSelect({
  selectedClubId,
  excludeClubId,
  onSelect,
  onExternalChange,
  externalValue,
}: OpponentClubSelectProps) {
  const clubs = useClubs();
  const clubsReady = useClubStoreReady();

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [externalMode, setExternalMode] = useState(false);
  const [externalName, setExternalName] = useState("");

  const selectedClub = clubs.find((club) => club.id === selectedClubId);
  const isExternalOpponent = Boolean(externalValue && !selectedClubId);
  const displayedExternalName = isExternalOpponent
    ? externalValue
    : externalName;

  const availableClubs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return clubs.filter((club) => {
      if (club.id === excludeClubId) return false;

      return (
        !query ||
        club.name.toLowerCase().includes(query) ||
        club.shortName.toLowerCase().includes(query) ||
        club.location.toLowerCase().includes(query)
      );
    });
  }, [clubs, search, excludeClubId]);

  /* useEffect(() => {
    if (externalValue && !selectedClubId) {
      setExternalMode(true);
      setExternalName(externalValue);
    } else if (selectedClubId) {
      setExternalMode(false);
      setExternalName("");
    }
  }, [externalValue, selectedClubId]); */

  function chooseClub(club: Club) {
    onSelect(club);
    setSearch("");
    setIsOpen(false);
    setExternalMode(false);
    setExternalName("");
  }

  function chooseExternalMode() {
    setExternalMode(true);
    setIsOpen(false);
    onSelect(null);
  }

  function updateExternalName(value: string) {
    setExternalName(value);
    onExternalChange?.(value);
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">
        Opponent Club
      </label>

      {selectedClub && !externalMode ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white font-bold text-[#02167f] ring-1 ring-emerald-100">
            {selectedClub.crestUrl ? (
              <Image
                src={selectedClub.crestUrl}
                alt={`${selectedClub.name} crest`}
                width={48}
                height={48}
                className="h-12 w-12 rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#02167f] text-sm font-bold text-white">
                {selectedClub.shortName || selectedClub.name.slice(0, 3)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-bold text-slate-900">
                {selectedClub.name}
              </p>

              {selectedClub.verificationStatus === "Verified" && (
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              )}
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {selectedClub.location}
              {selectedClub.region ? `, ${selectedClub.region}` : ""}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {selectedClub.category}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelect(null);
              setIsOpen(true);
            }}
            aria-label="Change opponent"
            className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600"
          >
            <X size={18} />
          </button>
        </div>
      ) : externalMode || isExternalOpponent ? (
        <div className="space-y-3">
          <input
            value={displayedExternalName}
            onChange={(event) => updateExternalName(event.target.value)}
            placeholder="Enter external club name"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          />

          <button
            type="button"
            onClick={() => {
              setExternalMode(false);
              setExternalName("");
              onExternalChange?.("");
              setIsOpen(true);
            }}
            className="text-xs font-semibold text-[#02167f] hover:underline"
          >
            Select a registered club instead
          </button>
        </div>
      ) : (
        <div className="relative">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder={
                clubsReady
                  ? "Search registered clubs..."
                  : "Loading registered clubs..."
              }
              disabled={!clubsReady}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#02167f] disabled:cursor-wait disabled:bg-slate-50"
            />
          </div>

          {isOpen && clubsReady && (
            <>
              <button
                type="button"
                aria-label="Close club suggestions"
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setIsOpen(false)}
              />

              <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {availableClubs.map((club) => (
                  <button
                    type="button"
                    key={club.id}
                    onClick={() => chooseClub(club)}
                    className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition hover:bg-slate-50"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#02167f]">
                      {club.shortName?.slice(0, 3) || club.name.slice(0, 3)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {club.name}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {club.location} · {club.category}
                      </p>
                    </div>

                    {club.verificationStatus === "Verified" && (
                      <CheckCircle2
                        size={16}
                        className="shrink-0 text-emerald-600"
                      />
                    )}
                  </button>
                ))}

                {availableClubs.length === 0 && (
                  <div className="px-3 py-5 text-center">
                    <Shield size={22} className="mx-auto text-slate-300" />
                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      No registered club found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      You can enter an external opponent instead.
                    </p>
                  </div>
                )}

                <div className="border-t border-slate-100 p-2">
                  <button
                    type="button"
                    onClick={chooseExternalMode}
                    className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-[#02167f] hover:bg-blue-50"
                  >
                    + Enter an external opponent
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
