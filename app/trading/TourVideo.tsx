"use client";

import { useEffect, useRef } from "react";
import { INTRO_FILM, TRADING_SCREENS, type Clip } from "@/lib/tradingScreens";

/** Plays by itself, muted, while it is on screen, unless the reader asked for
    reduced motion. The controls are always there. A copy hidden by CSS never
    comes on screen, so it never plays and its file is not downloaded. */
function AutoVideo({ clip, className }: { clip: Clip; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Leaves a video alone once the reader has paused it or turned the sound on.
    let pausedByUs = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Rejected when the browser blocks autoplay; the poster and controls stay.
          if (pausedByUs) video.play().catch(() => {});
          pausedByUs = false;
        } else if (!video.paused && video.muted) {
          pausedByUs = true;
          video.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      aria-label={clip.label}
      className={`h-auto w-full bg-ink ${className}`}
      controls
      height={clip.height}
      loop
      muted
      playsInline
      poster={clip.poster}
      preload="none"
      src={clip.video}
      width={clip.width}
    />
  );
}

/** The introduction film: a tall cut on phones, the wide one everywhere else. */
export function IntroFilm() {
  return (
    <>
      <AutoVideo className="md:hidden" clip={INTRO_FILM.phone} />
      <AutoVideo className="hidden md:block lg:rounded-[14px]" clip={INTRO_FILM.wide} />
    </>
  );
}

/** The Desk, recorded from the demo. */
export default function TourVideo() {
  return <AutoVideo className="rounded-[10px] lg:rounded-[14px]" clip={TRADING_SCREENS.tour} />;
}
