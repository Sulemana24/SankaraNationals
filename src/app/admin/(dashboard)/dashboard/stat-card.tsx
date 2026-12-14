"use client";

import { motion } from "framer-motion";
import {
  Users,
  Calendar,
  Trophy,
  Newspaper,
  User,
  Shield,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
} from "lucide-react";

// Map the string name to the actual component
const iconMap: Record<string, React.ElementType> = {
  Users,
  Calendar,
  Trophy,
  Newspaper,
  User,
  Shield,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
};

interface Stat {
  name: string;
  value: string;
  change: string;
  changeType: "increase" | "decrease" | "neutral";
  iconName: string;
  comparisonLabel: string;
}

export default function StatCard({
  stat,
  index,
}: {
  stat: Stat;
  index: number;
}) {
  // Resolve the string to the actual component here on the client
  const Icon = iconMap[stat.iconName] || Award; // Fallback to Award if not found

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035, duration: 0.35 }}
      className="min-w-0"
    >
      <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#02167f]/30 hover:shadow-md sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              {stat.name}
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#02167f] sm:text-3xl">
              {stat.value}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span
                className={`text-xs font-semibold ${
                  stat.changeType === "increase"
                    ? "text-emerald-600"
                    : stat.changeType === "decrease"
                      ? "text-red-500"
                      : "text-slate-500"
                }`}
              >
                {stat.changeType === "increase"
                  ? "↑"
                  : stat.changeType === "decrease"
                    ? "↓"
                    : "→"}{" "}
                {stat.change}
              </span>
              <span className="text-[11px] text-slate-400">
                {stat.comparisonLabel}
              </span>
            </div>
          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffd014]/20 text-[#02167f] sm:h-11 sm:w-11">
            <Icon size={21} strokeWidth={2} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
