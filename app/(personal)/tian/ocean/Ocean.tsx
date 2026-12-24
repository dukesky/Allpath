"use client";

import { useEffect, useRef } from "react";
import { startOcean } from "./engine";

/** Longest wait for the fonts: the letters are drawn from one of them. */
const FONTS_MS = 3000;

/** Brings the server-rendered page it sits in to life. If that fails, the page stays a plain one. */
export default function Ocean() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>(".ocean");
    const name = root?.querySelector("#name");
    if (!root || !name) return;
    let gone = false;
    let stop: (() => void) | undefined;

    const fonts = document.fonts
      .load(`60px ${getComputedStyle(name).fontFamily}`, "Tian Zhang")
      .then(() => document.fonts.ready)
      .catch(() => undefined);
    void Promise.race([fonts, new Promise((r) => setTimeout(r, FONTS_MS))]).then(() => {
      if (gone || "plain" in root.dataset) return;
      try {
        stop = startOcean(root);
      } catch (error) {
        console.error(error);
        root.querySelector("#floats")?.replaceChildren();
        root.querySelectorAll<HTMLElement>("[inert]").forEach((el) => (el.inert = false));
        delete root.dataset.live;
        root.dataset.mode = "open";
        root.dataset.plain = "";
      }
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return <span ref={marker} hidden />;
}
