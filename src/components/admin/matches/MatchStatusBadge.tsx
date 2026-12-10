import type { MatchStatus } from "@/lib/types/match";

interface MatchStatusBadgeProps {
  status: MatchStatus;
}

const styles: Record<MatchStatus, string> = {
  Upcoming: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Live: "bg-red-50 text-red-700 ring-red-600/20",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Postponed: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export default function MatchStatusBadge({ status }: MatchStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {status === "Live" && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" />
      )}
      {status}
    </span>
  );
}
