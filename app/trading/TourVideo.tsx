"use client";

import { useEffect, useRef } from "react";
import { TRADING_SCREENS } from "@/lib/tradingScreens";

/** The Desk recording. Starts by itself (muted) unless the reader asked for
    reduced motion; the controls are always there. */
export default function TourVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const { tour } = TRADING_SCREENS;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Rejected when the browser blocks autoplay; the poster and controls stay.
    video.current?.play().catch(() => {});
  }, []);

  return (
    <video
      ref={video}
      aria-label={tour.label}
      className="h-auto w-full bg-ink lg:rounded-[14px]"
      controls
      height={tour.height}
      loop
      muted
      playsInline
      poster={tour.poster}
      preload="metadata"
      src={tour.video}
      width={tour.width}
    />
  );
}
