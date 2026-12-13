"use client";

import { Download, RefreshCw } from "lucide-react";

export default function DashboardActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <Download size={16} />
        Export Report
      </button>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#03115f]"
      >
        <RefreshCw size={16} />
        Refresh Data
      </button>
    </div>
  );
}
