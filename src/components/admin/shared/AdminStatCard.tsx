import type { LucideIcon } from "lucide-react";

interface AdminStatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  accent?: "navy" | "yellow" | "green" | "blue";
}

const accentStyles = {
  navy: "bg-[#02167f]/10 text-[#02167f]",
  yellow: "bg-[#ffd014]/20 text-[#8a6500]",
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-blue-50 text-blue-700",
};

export function AdminStatCard({
  title,
  value,
  description,
  icon: Icon,
  accent = "navy",
}: AdminStatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${accentStyles[accent]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}
