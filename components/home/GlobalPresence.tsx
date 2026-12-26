"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./GlobalPresence.module.css";

const ZONES = [
  { place: "Newark, Delaware", zone: "America/New_York", note: "Our studio" },
  { place: "Kerala, India", zone: "Asia/Kolkata", note: "Our clients" },
];

const HOURS = ["dawn", "morning", "noon", "dusk", "night"] as const;
const lightAt = (hour: number) => (hour < 5 || hour >= 20 ? "night" : hour < 8 ? "dawn" : hour < 11 ? "morning" : hour < 17 ? "noon" : "dusk");

/** One place, now: its local time over the same street in the light it has at this hour. */
function Now({ zone, place, note, first }: { zone: string; place: string; note: string; first: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock only exists on the client
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const time = now ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(now) : "--:--";
  const hour = now ? lightAt(Number(time.slice(0, 2))) : null;
  return (
    <li className={styles.place}>
      {HOURS.map((h) => (h === hour ? <Image key={h} src={`/images/day/${h}.webp`} alt="" fill loading="eager" sizes="(min-width: 768px) 65vw, 100vw" className={styles.street} style={{ objectPosition: first ? "38% 60%" : "72% 60%" }} /> : null))}
      <div className={styles.words}>
        <p className="text-[17px] font-medium">{place}</p>
        <time className={styles.time} suppressHydrationWarning>{time}</time>
        <p className="text-[15px] opacity-85">{note}, local time</p>
      </div>
    </li>
  );
}

/**
 * Follows the globe flight: the human side of working across time zones. The two places stand side by
 * side in the light each has right now, and beside them, who you actually talk to.
 */
export function GlobalPresence() {
  return (
    <section data-scene="wave" data-ambient="0.8" aria-labelledby="presence-title" className="pt-24 md:pt-36">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="lg:col-span-6">
          <h2 id="presence-title" className="t-section" data-reveal>
            One team, two time zones.
          </h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute" data-reveal>
            The studio is in Newark, Delaware; our clients so far are in Kerala, India. Projects run on shared documents, regular calls and a working overlap
            each day.
          </p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8" data-reveal>
          <p className="text-[20px] font-medium leading-snug tracking-[-0.02em]">You work directly with the people designing and building your project.</p>
          <p className="mt-2 text-[17px] leading-[1.5] text-mute">
            The team you speak to in the first conversation is the team that designs, builds and launches the work.
          </p>
        </div>
      </div>
      <ul className={styles.places} data-reveal>
        {ZONES.map((z, i) => (
          <Now key={z.zone} {...z} first={i === 0} />
        ))}
      </ul>
      <p className="container-x pt-4 text-[15px] text-soft">One illustrated street, in the light each place has at this hour.</p>
    </section>
  );
}
