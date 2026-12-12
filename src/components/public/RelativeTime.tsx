"use client";

import { useEffect, useState } from "react";

export function RelativeTime({ date }: { date: string | Date }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const target = new Date(date).getTime();
    const format = () => {
      const diff = Date.now() - target;
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return "just now";
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      const days = Math.floor(hrs / 24);
      if (days < 7) return `${days}d ago`;
      return new Date(target).toLocaleDateString();
    };
    const tick = () => setLabel(format());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [date]);

  return <time>{label ?? new Date(date).toLocaleDateString()}</time>;
}
