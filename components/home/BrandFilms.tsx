"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";

const FILMS = {
  brand: { file: "brand-intro", title: "Meet VandLabs" },
  studio: { file: "studio-reel", title: "Design & engineering" },
} as const;

export function BrandFilm({ film }: { film: keyof typeof FILMS }) {
  const { file, title } = FILMS[film];
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [playing, setPlaying] = useState(false);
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
      void video.play().catch(() => { /* A keyboard-accessible playback action remains available. */ });
    }
  }, [ready, visible, tabVisible, reduced]);

  return (
    <section data-theme="graphite" aria-label={title} className="relative h-[100svh] w-full overflow-hidden bg-black">
      <h2 className="sr-only">{title}</h2>
      <video
        ref={ref}
        src={ready ? `/videos/${file}.mp4` : undefined}
        poster={`/videos/${file}.webp`}
        preload="none"
        playsInline
        muted
        loop
        onPlay={() => {
          setPlaying(true);
          userPaused.current = false;
          automaticPause.current = false;
        }}
        onPause={() => {
          setPlaying(false);
          if (automaticPause.current) automaticPause.current = false;
          else userPaused.current = true;
        }}
        aria-label={title}
        className="absolute inset-0 h-full w-full object-cover object-center"
        width={1280}
        height={720}
      />
      {/* No visible player chrome; keyboard users can still stop moving content. */}
      <button
        type="button"
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-6 focus:right-6 focus:z-10 focus:bg-black focus:px-4 focus:py-3 focus:text-white"
        onClick={() => {
          const video = ref.current;
          if (!video) return;
          if (video.paused) void video.play().catch(() => {});
          else video.pause();
        }}
      >
        {playing ? "Pause" : "Play"} {title}
      </button>
    </section>
  );
}
