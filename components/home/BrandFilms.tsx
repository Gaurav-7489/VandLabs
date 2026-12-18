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
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const userPaused = useRef(false);
  const automaticPause = useRef(false);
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
    // Start only when enough of the film is actually visible; the source is
    // attached earlier so scrolling into the panel does not block the first frame.
    const viewport = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.25);
    }, { threshold: [0, 0.25] });
    viewport.observe(video);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      near.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video || !ready) return;
    if (!visible || !tabVisible) {
      if (!video.paused) {
        automaticPause.current = true;
        video.pause();
      }
      return;
    }
    if (!reduced && !userPaused.current) {
      // Muted inline playback is supported by mobile and desktop autoplay policies.
      void video.play().catch(() => { /* Native controls remain usable if autoplay is blocked. */ });
    }
  }, [ready, visible, tabVisible, reduced]);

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
            muted
            loop
            onPlay={() => {
              userPaused.current = false;
              automaticPause.current = false;
            }}
            onPause={() => {
              if (automaticPause.current) automaticPause.current = false;
              else userPaused.current = true;
            }}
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
