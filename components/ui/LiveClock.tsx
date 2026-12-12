"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "America/Denver",
});

/** Local studio time (Wyoming, Mountain Time). Renders a stable placeholder on the server. */
export function LiveClock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={`label inline-flex items-center gap-2 tabular-nums ${className}`}>
      <span>Wyoming</span>
      <span className="text-line-2" aria-hidden>
        /
      </span>
      <time suppressHydrationWarning aria-label="Studio local time">
        {now ?? "--:--:--"}
      </time>
    </span>
  );
}
