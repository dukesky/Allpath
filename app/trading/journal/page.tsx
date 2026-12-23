import type { Metadata } from "next";
import { getFirestoreDb } from "@/lib/firestore";
import { pageMetadata } from "@/lib/pageMetadata";
import { TRADING_URL } from "@/lib/siteLinks";
import { Section } from "../../_site/SiteShell";
import TradingShell, { RECORD_NOTE } from "../TradingShell";
import EquityChart from "./EquityChart";

export const metadata: Metadata = pageMetadata({
  title: "Live journal | AllPath Trading Agent",
  description:
    "The daily journal of our hackathon project's live paper-trading account: every fill, the equity curve, and the agent's own end-of-day reflection. Updated after each US market close.",
  url: `${TRADING_URL}/journal`
});

// Rendered per-request (never at build time: the Docker build has no GCP
// credentials, and the Firestore client's metadata probe hangs the static
// export — this exact page failed two Cloud Builds that way). A module-level
// cache below keeps Firestore reads to one per 5 minutes per instance.
export const dynamic = "force-dynamic";

type Trade = {
  ticker?: string;
  side?: string;
  qty?: string | null;
  notional?: string | null;
  status?: string;
  filled_at?: string | null;
  filled_avg_price?: string | null;
  filled_qty?: string | null;
  reason?: string;
};

type Entry = {
  date: string;
  equity?: string;
  day_change?: string | null;
  day_change_pct?: number | null;
  trades?: Trade[];
  reflection_summary?: string;
  reflection_body?: string;
  pending_proposals?: number;
};

const CACHE_TTL_MS = 5 * 60 * 1000;
// The equity chart wants the whole run, while the day-by-day cards below
// stay capped (they carry the full reflection text). One Firestore read
// feeds both: fetch the history, render the most recent `DAY_CARDS` of it.
const HISTORY_LIMIT = 400;
const DAY_CARDS = 30;
let cache: { at: number; entries: Entry[] } | null = null;

async function loadEntries(): Promise<Entry[]> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.entries;
  try {
    const snapshot = await getFirestoreDb()
      .collection("tradingJournal")
      .orderBy("date", "desc")
      .limit(HISTORY_LIMIT)
      .get();
    const entries = snapshot.docs.map((d) => d.data() as Entry);
    cache = { at: Date.now(), entries };
    return entries;
  } catch {
    // Firestore hiccup → serve the stale cache if we have one, else empty
    // state. Never a 500 on a public page.
    return cache?.entries ?? [];
  }
}

function money(v: string | null | undefined): string {
  if (!v) return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function fillTime(iso: string | null | undefined): string {
  if (!iso) return "fill pending";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "fill pending";
  return d.toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }) + " ET";
}

export default async function JournalPage() {
  const entries = await loadEntries();
  return (
    <TradingShell note={RECORD_NOTE}>
      <section className="site-wrap pb-14 pt-4 lg:pb-20 lg:pt-10">
        <p className="text-quiet">Hackathon project, live demo</p>
        <h1 className="site-h1 mt-2 max-w-[13em]">The agent&apos;s own account, one day at a time.</h1>
        <p className="site-lede mt-6">
          This is the real day-by-day record of the paper-trading account our agent runs on: every fill at its actual
          price, the equity as it moves, and the agent&apos;s own end-of-day reflection, unedited. It publishes itself
          after each US market close.
        </p>
        <p className="mt-6 max-w-[42em] font-medium">
          Paper trading, not real money. Nothing here is investment advice. It&apos;s a live demo of the software.
        </p>
      </section>

      <Section tone="white">
        {entries.length > 1 && <EquityChart entries={entries} />}
        {entries.length === 0 && (
          <p className="text-quiet">No entries yet. The first journal entry lands after the next US market close.</p>
        )}
        <div className={entries.length > 1 ? "mt-16" : undefined}>
          {entries.slice(0, DAY_CARDS).map((e) => (
            <article key={e.date} className="grid gap-x-12 gap-y-4 border-t border-rule py-9 lg:grid-cols-[210px_minmax(0,1fr)]">
              <div>
                <h2 className="text-[26px] leading-tight">
                  <time dateTime={e.date}>{e.date}</time>
                </h2>
                <p className="mt-1 text-[16px] tabular-nums text-quiet">
                  Equity {money(e.equity)}{" "}
                  {typeof e.day_change_pct === "number" && (
                    <span className={e.day_change_pct >= 0 ? "text-emerald-700" : "text-red-700"}>
                      {e.day_change_pct >= 0 ? "+" : ""}
                      {e.day_change_pct.toFixed(2)}%
                    </span>
                  )}
                </p>
              </div>
              <div className="min-w-0">
                {(e.trades?.length ?? 0) > 0 ? (
                  <div aria-label={`Trades on ${e.date}`} className="overflow-x-auto" role="region" tabIndex={0}>
                    <table className="w-full min-w-[560px] border-collapse text-[16px]">
              <thead>
                <tr className="border-b border-rule text-left text-quiet">
                  <th className="py-2 pr-4 font-medium" scope="col">Side</th>
                  <th className="py-2 pr-4 font-medium" scope="col">Ticker</th>
                  <th className="py-2 pr-4 font-medium" scope="col">Size</th>
                  <th className="py-2 pr-4 font-medium" scope="col">Filled at</th>
                  <th className="py-2 font-medium" scope="col">Time</th>
                </tr>
              </thead>
              <tbody>
                {e.trades!.map((t, i) => {
                  // A risk-gate rejection never reached the broker (no
                  // order id, no fill). Without this branch it rendered
                  // exactly like a live order waiting to fill ("fill
                  // pending"), e.g. the cash-limited dip buys of
                  // 2026-10-14..16.
                  const rejected = t.status === "rejected";
                  return (
                  <tr
                    key={i}
                    className={`border-b border-rule/60 tabular-nums ${rejected ? "text-quiet" : ""}`}
                  >
                    <td className={`py-2 pr-4 font-semibold ${rejected ? "" : t.side === "buy" ? "text-emerald-700" : "text-red-700"}`}>
                      {t.side ?? "—"}
                    </td>
                    <td className="py-2 pr-4">{t.ticker ?? "—"}</td>
                    <td className="py-2 pr-4">
                      {t.filled_qty && Number(t.filled_qty) > 0
                        ? `${Number(t.filled_qty).toFixed(4).replace(/\.?0+$/, "")} sh`
                        : t.notional
                          ? money(t.notional)
                          : t.qty
                            ? `${t.qty} sh`
                            : "—"}
                    </td>
                    <td className="py-2 pr-4">{money(t.filled_avg_price)}</td>
                    <td className={`py-2 ${rejected ? "" : "text-quiet"}`}>
                      {rejected ? "rejected, not placed" : fillTime(t.filled_at)}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
                  </div>
                ) : (
                  <p className="text-quiet">No trades this day. The price check ran, nothing triggered.</p>
                )}

                {e.reflection_summary && (
                  <div className="mt-5 rounded-[14px] bg-mist p-5">
                    <h3 className="text-[19px] leading-tight">The agent&apos;s end-of-day reflection</h3>
                    <p className="mt-2 max-w-[44em] text-[16px] leading-[1.6]">{e.reflection_summary}</p>
                    {e.reflection_body && (
                      <details className="mt-1">
                        <summary className="flex min-h-[44px] cursor-pointer items-center text-[16px] font-medium underline underline-offset-4 hover:text-primary">
                          Read the full report
                        </summary>
                        <pre
                          className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap break-words pt-2 font-mono text-[14px] leading-[1.65]"
                          tabIndex={0}
                        >
                          {e.reflection_body}
                        </pre>
                      </details>
                    )}
                  </div>
                )}

                {(e.pending_proposals ?? 0) > 0 && (
                  <p className="mt-4 text-[16px] text-quiet">
                    {e.pending_proposals} strategy revision{e.pending_proposals === 1 ? "" : "s"} proposed by the agent,
                    awaiting human approval.
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>
    </TradingShell>
  );
}
