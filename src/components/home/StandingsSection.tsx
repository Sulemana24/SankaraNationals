import { ArrowRight, Shield } from "lucide-react";

import { cn } from "@/lib/utils";
import Link from "next/link";

interface Standing {
  position: number;
  team: {
    name: string;
    shortName: string;
    primaryColor: string;
  };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: string;
}

interface StandingsSectionProps {
  standings: Standing[];
}

export function StandingsSection({ standings }: StandingsSectionProps) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        {/* Heading */}
        <div className="mb-10 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              UMB Division One League · Zone 1A
            </span>

            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-primary md:text-4xl">
              2025/26 Standings
            </h2>
          </div>

          <Link
            href="/league-table"
            className="group inline-flex h-9 items-center justify-center gap-2 rounded-md border border-primary/20 px-4 text-[11px] font-black uppercase tracking-[0.1em] text-primary transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-white"
          >
            Full Table
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#02167f]/10 bg-white">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-[#02167f]">
                <th className="w-16 px-5 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Pos
                </th>
                <th className="px-5 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Club
                </th>
                <th className="w-20 px-4 py-5 text-center text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Pld
                </th>
                <th className="w-20 px-4 py-5 text-center text-[11px] font-bold uppercase tracking-wider text-white/80">
                  GD
                </th>
                <th className="w-20 px-4 py-5 text-center text-[11px] font-bold uppercase tracking-wider text-[#ffd014]">
                  Pts
                </th>
                <th className="hidden w-36 px-5 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-white/80 md:table-cell">
                  Form
                </th>
              </tr>
            </thead>

            <tbody>
              {standings.map((s) => {
                const isSNK = s.team.shortName === "SNK";

                return (
                  <tr
                    key={s.position}
                    className={cn(
                      "border-b border-[#02167f]/[0.07] last:border-0 transition-colors hover:bg-[#02167f]/[0.03]",
                      isSNK && "bg-[#ffd014]/15",
                    )}
                  >
                    <td className="px-5 py-5">
                      <span
                        className={cn(
                          "text-sm font-bold",
                          isSNK ? "text-[#02167f]" : "text-gray-400",
                        )}
                      >
                        {s.position}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                            isSNK
                              ? "border-[#02167f]/20 bg-[#02167f]"
                              : "border-[#02167f]/10 bg-gray-50",
                          )}
                        >
                          <Shield
                            className={cn(
                              "h-4 w-4",
                              isSNK ? "text-[#ffd014]" : "text-[#02167f]/50",
                            )}
                          />
                        </div>

                        <div>
                          <p
                            className={cn(
                              "text-sm font-bold uppercase tracking-wide",
                              isSNK ? "text-[#02167f]" : "text-gray-800",
                            )}
                          >
                            {s.team.name}
                          </p>

                          <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-gray-400">
                            {s.team.shortName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-5 text-center text-sm tabular-nums text-gray-600">
                      {s.played}
                    </td>

                    <td className="px-4 py-5 text-center text-sm font-medium tabular-nums">
                      <span
                        className={
                          s.gd > 0
                            ? "text-green-600"
                            : s.gd < 0
                              ? "text-red-500"
                              : "text-gray-500"
                        }
                      >
                        {s.gd > 0 ? "+" : ""}
                        {s.gd}
                      </span>
                    </td>

                    <td className="px-4 py-5 text-center">
                      <span
                        className={cn(
                          "text-sm font-black tabular-nums",
                          isSNK ? "text-[#02167f]" : "text-gray-900",
                        )}
                      >
                        {s.points}
                      </span>
                    </td>

                    <td className="hidden px-5 py-5 md:table-cell">
                      <div className="flex items-center gap-1.5">
                        {s.form.split("").map((c, i) => (
                          <span
                            key={i}
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-sm text-[10px] font-bold",
                              c === "W" && "bg-green-100 text-green-700",
                              c === "D" && "bg-amber-100 text-amber-700",
                              c === "L" && "bg-red-100 text-red-600",
                            )}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Form legend */}
        <div className="mt-5 flex flex-wrap items-center gap-5 text-[11px] font-medium text-gray-500">
          <span className="uppercase tracking-wider">Recent form:</span>
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-green-100 text-[10px] font-bold text-green-700">
              W
            </span>
            Win
          </span>
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-amber-100 text-[10px] font-bold text-amber-700">
              D
            </span>
            Draw
          </span>
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-red-100 text-[10px] font-bold text-red-600">
              L
            </span>
            Loss
          </span>
        </div>
      </div>
    </section>
  );
}
