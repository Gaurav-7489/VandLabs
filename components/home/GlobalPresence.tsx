"use client";

import { useEffect, useState } from "react";

const ZONES = [
  { place: "Newark, DE", zone: "America/New_York", note: "Studio" },
  { place: "Kerala", zone: "Asia/Kolkata", note: "Client" },
];

function Clock({ zone }: { zone: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock only exists on the client
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const t = now ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }).format(now) : "--:--";
  return (
    <time className="font-mono text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] font-medium tabular-nums" suppressHydrationWarning>
      {t}
    </time>
  );
}

/**
 * Follows the globe flight: the human side of working across time zones, the two local times,
 * and who you actually talk to.
 */
export function GlobalPresence() {
  return (
    <section aria-labelledby="presence-title" className="py-20 md:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <p className="t-eyebrow" data-reveal>
            How we work together
          </p>
          <h2 id="presence-title" className="t-section mt-4" data-reveal>
            One team, two time zones.
          </h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute" data-reveal>
            The studio is in Newark, Delaware; our clients so far are in Kerala, India. Projects run on shared documents, regular calls and a working overlap
            each day.
          </p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <ul className="grid grid-cols-2 gap-px border border-line bg-line" data-reveal>
            {ZONES.map((z) => (
              <li key={z.zone} className="bg-ink p-5">
                <p className="t-eyebrow">
                  {z.place} · {z.note}
                </p>
                <p className="mt-2">
                  <Clock zone={z.zone} />
                </p>
                <p className="mt-1 text-[13px] text-mute">Local time</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-l-2 border-accent pl-5" data-reveal>
            <p className="text-[17px] font-medium leading-snug">You work directly with the people designing and building your project.</p>
            <p className="mt-2 text-[15px] leading-[1.55] text-mute">
              The team you speak to in the first conversation is the team that designs, builds and launches the work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
