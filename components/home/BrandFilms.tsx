"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";

const FILMS = {
  brand: { file: "brand-intro", title: "Meet VandLabs", description: "A short VandLabs brand film." },
  studio: { file: "studio-reel", title: "Design & engineering", description: "A short film about our creative and engineering practice." },
} as const;

export function BrandFilm({ film }: { film: keyof typeof FILMS }) {
  const { file, title, description } = FILMS[film];
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        near.disconnect();
      }
    }, { rootMargin: "300px" });
    near.observe(video);
    // Do not leave a film running offscreen or in a background tab.
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }, { threshold: 0.1 });
    visible.observe(video);
    const onVisibility = () => { if (document.hidden) video.pause(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      near.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <section data-theme="graphite" aria-label={title} className="py-12 md:py-20">
      <div className="container-x">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="t-h2">{title}</h2>
          <p className="text-[14px] text-mute">{description}</p>
        </div>
        <div className="theme-dark relative overflow-hidden border border-line">
          <video
            ref={ref}
            src={ready ? `/videos/${file}.mp4` : undefined}
            poster={`/videos/${file}.webp`}
            preload="none"
            controls
            playsInline
            muted={reduced}
            aria-label={title}
            className="aspect-video w-full bg-black object-contain"
            width={1280}
            height={720}
          />
        </div>
      </div>
    </section>
  );
}
