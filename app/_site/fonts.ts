import { Funnel_Display, Funnel_Sans } from "next/font/google";

/* Loaded by the pages that use `SiteShell`, not by the root layout: the
   personal site and the game have their own type and should not pay for it. */
const display = Funnel_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-head",
  display: "swap"
});
const text = Funnel_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-text",
  display: "swap"
});

export const SITE_FONTS = `${display.variable} ${text.variable}`;
