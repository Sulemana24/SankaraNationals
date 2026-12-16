import { Suspense } from "react";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHero } from "@/components/public/PageHero";

async function StandingsTable() {
  const { getManualStandings } = await import("@/lib/data/standings-manual");
  const standings = getManualStandings();

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            UMB Division One League · Zone 1A
          </p>
          <h2 className="mt-2 text-3xl font-black uppercase text-[#02167f]">
            2025/26 Table
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#02167f]/10">
          <table className="w-full min-w-[650px]">
            <thead className="bg-[#02167f] text-white">
              <tr>
                {["Pos", "Club", "Pld", "GD", "Pts", "Form"].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-5 text-left text-[10px] font-bold uppercase tracking-widest"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {standings.map((team) => {
                const isSNK =
                  team.team.shortName === "SNK" ||
                  team.team.name.toLowerCase().includes("sankara");

                return (
                  <tr
                    key={team.team.name}
                    className={cn(
                      "border-b border-gray-100 last:border-0 hover:bg-gray-50",
                      isSNK && "bg-[#ffd014]/15",
                    )}
                  >
                    <td className="px-5 py-5 font-bold text-[#02167f]">
                      {team.position}
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-3">
                        <Shield
                          className={cn(
                            "h-5 w-5",
                            isSNK ? "text-[#02167f]" : "text-gray-400",
                          )}
                        />
                        <div>
                          <p className="text-sm font-bold uppercase text-[#02167f]">
                            {team.team.name}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            {team.team.shortName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-sm text-gray-600">
                      {team.played}
                    </td>
                    <td className="px-5 py-5 text-sm font-semibold text-gray-600">
                      <span
                        className={
                          team.gd > 0
                            ? "text-green-600"
                            : team.gd < 0
                              ? "text-red-500"
                              : "text-gray-500"
                        }
                      >
                        {team.gd > 0 ? "+" : ""}
                        {team.gd}
                      </span>
                    </td>
                    <td className="px-5 py-5 text-sm font-black text-[#02167f]">
                      {team.points}
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex gap-1">
                        {(team.form || "").split("").map((result, index) => (
                          <span
                            key={index}
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-sm text-[10px] font-bold",
                              result === "W" && "bg-green-100 text-green-700",
                              result === "D" && "bg-amber-100 text-amber-700",
                              result === "L" && "bg-red-100 text-red-600",
                            )}
                          >
                            {result}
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
      </div>
    </section>
  );
}

export default function LeagueTablePage() {
  return (
    <>
      <PageHero
        eyebrow="Competition"
        title="League Table"
        description="UMB Division One League — Zone 1A standings, club positions, points and recent form."
        breadcrumbs={[{ label: "Football" }, { label: "League Table" }]}
      />
      <Suspense fallback={<div className="h-96" />}>
        <StandingsTable />
      </Suspense>
    </>
  );
}
