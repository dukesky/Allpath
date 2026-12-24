import type { Pair } from "./ranking";

/**
 * What the page remembers for the rest of the browser session, so that coming
 * back from a blog post lands on the name with the visitor's order intact.
 */
export type SavedVisit = { open: boolean; order: number[]; judged: Pair[]; picks: number };

export const VISIT_KEY = "tian-ocean-v1";

/** Null for anything that does not describe `count` floats: broken, or from another version of the page. */
export function parseSaved(raw: string | null, count: number): SavedVisit | null {
  if (!raw) return null;
  let v: Partial<SavedVisit> | null;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  const isItem = (i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < count;
  if (typeof v !== "object" || v === null || typeof v.open !== "boolean" || !Number.isInteger(v.picks)) return null;
  if (!Array.isArray(v.order) || v.order.length !== count || new Set(v.order).size !== count) return null;
  if (!v.order.every(isItem)) return null;
  if (!Array.isArray(v.judged) || !v.judged.every((p) => Array.isArray(p) && p.length === 2 && p.every(isItem))) return null;
  return v as SavedVisit;
}

/** A link to a section (`/#work`) and a return visit both skip the first screen. */
export function startsOpen(hash: string, saved: Pick<SavedVisit, "open"> | null): boolean {
  return hash.length > 1 || saved?.open === true;
}

/** How long the engine has to take over before the page gives up on it. */
const GIVE_UP_MS = 8000;

/**
 * Runs inline as the first child of the page's root element, before first
 * paint. The HTML is served as a plain readable page; this turns on the
 * scene (`data-live`) and picks the screen. If the engine never reports
 * `data-ready`, the page goes back to plain for good (`data-plain`).
 */
export const BOOT_SCRIPT = `(function(){var e=document.currentScript.parentElement,o=location.hash.length>1;try{var s=JSON.parse(sessionStorage.getItem(${JSON.stringify(
  VISIT_KEY
)}));o=o||!!s&&s.open===true}catch(_){}e.dataset.live="";e.dataset.mode=o?"open":"intro";setTimeout(function(){if(!("ready"in e.dataset)){delete e.dataset.live;e.dataset.mode="open";e.dataset.plain=""}},${GIVE_UP_MS})})()`;
