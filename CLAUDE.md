# Allpath Project

Allpath is a multi-agent AI discussion platform at **all-path.com**, deployed on GCP Cloud Run. Users configure a panel of AI agents (each backed by any OpenRouter model or custom OpenAI-compatible endpoint) and chat with all agents simultaneously in two modes: **roundtable** (all agents see all messages) and **one_to_one** (each agent only sees user messages, not other agents' replies).

**Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Google Cloud Firestore, OpenRouter API

## Architecture

```
Browser (SPA in app/chat/page.tsx)
  → POST /api/session                    — creates in-memory session
  → POST /api/session/[id]/message       — enqueues user message
  → GET  /api/session/[id]/stream        — SSE stream for live updates
  → POST /api/session/[id]/summarize     — triggers manual summarizer
  → POST /api/session/[id]/mode          — switch roundtable/one_to_one
  → POST /api/session/[id]/participant   — mute/unmute participants
  → POST /api/session/[id]/claim         — attach a guest session to the signed-in user
  → POST /api/share                      — save snapshot to Firestore
  → GET  /api/share/featured             — featured share summaries for the landing page
  → GET  /share/[id]                     — view shared transcript
  → GET/POST /api/trial/*                — invite code + guest trial management
  → GET  /api/sessions                   — list signed-in user's saved sessions
  → GET/DELETE /api/sessions/[pid]       — fetch/delete one saved session
```

**In-memory store** (`lib/store.ts`): Sessions live in `globalThis.__allpathSessions` (a `Map<sessionId, InternalSessionState>`). Each session holds config, messages, SSE subscribers, and a message queue. In-memory state is ephemeral — but sessions owned by a signed-in user are persisted to Firestore after every round and can be rebuilt after a restart.

**Auth (optional)**: Firebase Auth (Google + email/password). Client init in `lib/firebaseClient.ts` (only active when `NEXT_PUBLIC_FIREBASE_*` env vars are set; otherwise no sign-in UI and everything is guest-only). API routes resolve the user via `lib/serverAuth.ts::getAuthUser()` (firebase-admin `verifyIdToken`, ADC credentials, `Authorization: Bearer <idToken>`). Setup guide: `docs/firebase_auth_setup.md`.

**Session persistence** (`lib/sessionPersistence.ts`): For sessions with `ownerUid` + `persistentId`, `persistSessionState()` writes `users/{uid}/sessions/{persistentId}` (sanitized doc) + `messages` subcollection (one doc per message) — after each round (orchestrator hook), after manual summarizer, and at creation. **Secrets are never persisted** (provider apiKeys, globalApiKey stripped; attachment payloads dropped). Resume flow: client hits a dead SSE stream → fetches `/api/sessions/[pid]` → recreates the session via `POST /api/session` with `initialMessages` + same `persistentId` (client re-attaches keys). `persistentId` is the stable identity across recreations; `sessionId` changes each time. **Claiming**: sessions started as a guest have no `ownerUid`, so they never persist; on sign-in the client calls `POST /api/session/[id]/claim` for each local session, which attaches `ownerUid` + `persistentId` and persists the full transcript (only works while the session is still in memory).

**Orchestrator** (`lib/orchestrator.ts`): `processSessionQueue()` runs one round at a time. Each participant gets their own LLM call via `runParticipantTurn()`. Output is sanitized by `sanitizeAgentOutput()` to strip model self-labeling artifacts.

**Providers** (`lib/providers.ts`): Two adapters — `openrouter` and `custom` (any OpenAI-compatible `baseUrl`). Both stream via SSE and yield `ProviderStreamEvent` (delta | usage | generation).

## Key Types (`lib/types.ts`)

| Type | Purpose |
|------|---------|
| `SessionConfig` | Full session state: participants, mode, messages, status |
| `ParticipantConfig` | id, label, model, provider (apiKey + type), roleTitle, character |
| `Message` | messageId, roundId, sourceRole (user/assistant/summarizer), content, status |
| `Mode` | `"roundtable"` \| `"one_to_one"` |
| `ProviderConfig` | type ("openrouter"\|"custom"), apiKey, baseUrl? |
| `StreamEvent` | SSE event types: session_state, message_created, message_delta, message_updated, message_removed, round_completed, server_error |

## Key Files

| File | Role |
|------|------|
| `app/chat/page.tsx` | Main UI — session config, agent panel, message feed, all client state |
| `app/chat/ModelPicker.tsx` | Model selector UI component |
| `lib/orchestrator.ts` | Multi-agent turn execution + prompt building |
| `lib/store.ts` | In-memory session store + pub/sub |
| `lib/providers.ts` | OpenRouter + custom LLM adapters |
| `lib/types.ts` | All shared TypeScript interfaces |
| `lib/agentProfiles.ts` | 40+ preset agent personas (Journey to the West, Historical Figures, Dragon Ball, etc.) |
| `lib/modelCatalog.ts` | Featured/more model lists, price tiers, generated OpenRouter catalog |
| `lib/trial.ts` | Guest trial system: invite codes, budget tracking, provider resolution |
| `lib/trialCrypto.ts` | Cookie signing (HMAC) + secret encryption (AES-GCM) for trial |
| `lib/firestore.ts` | Firestore singleton (share records, trial data, persisted sessions) |
| `lib/firebaseClient.ts` | Client-side Firebase Auth init (null when env vars unset) |
| `lib/serverAuth.ts` | firebase-admin ID-token verification for API routes |
| `lib/sessionPersistence.ts` | Sanitize + persist/load/delete sessions in Firestore (vitest-covered) |
| `app/chat/components/useAuth.ts` | React auth-state hook + `buildAuthHeaders()` |
| `app/chat/components/AuthControls.tsx` | Sign-in button, modal (Google + email), account menu |
| `lib/share.ts` | Share record creation/retrieval, `getFeaturedShares()` |
| `lib/featuredShares.ts` | Pure featured-share logic: summaries, excerpt, sort, expiry, TTL cache (vitest-covered) |
| `app/FeaturedConversations.tsx` | Client component: featured conversations section (not shown on any page now) |
| `lib/userPreferences.ts` | localStorage prefs: globalApiKey, prompt presets |

## Trial System

Three funding paths resolved in `trial.ts::resolveOpenRouterProviderForSession()`:
1. **client** — participant has explicit apiKey or session has globalApiKey
2. **guest_personal** — guest saved their own OpenRouter key (AES-GCM encrypted in Firestore)
3. **owner_trial** — guest has active trial budget; server's `OPENROUTER_API_KEY` is used; cost tracked per-call via Firestore transaction

Budget default: **$2 USD** per guest. Collections: `trial_guests`, `trial_invite_codes`.

## Featured Conversations

Share docs in `shared_sessions` can carry `featured: true` + `featuredAt` (ISO). They are set by hand with
`SHARE_ID=<id> npm run share:feature` (`scripts/feature-share.mjs`; `UNFEATURE=true` removes both fields; fails if
the doc doesn't exist). The script reads `GOOGLE_CLOUD_PROJECT` / `FIRESTORE_DATABASE_ID` from the shell, not
`.env.local` — set them as there (prod database id is `default`). Featured shares never expire (`getShareRecord`
ignores `expiresAt` for them).

- `lib/share.ts::getFeaturedShares(limit = 3)` — `where("featured", "==", true).limit(20)` (no composite index),
  sorted by `featuredAt` desc in memory, mapped to `FeaturedShareSummary` (`shareId, title, mode, messageCount,
  agents[{label, avatarUrl?, roleTitle?}], excerpt`) — never the transcript, model, or character.
- `GET /api/share/featured` → `{ shares }`, `force-dynamic` (never prerendered — the build has no GCP creds),
  `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`. Summaries are memoised per instance for
  5 minutes; a failed fetch is logged, retried after 30s (last good list served meanwhile) and returns
  `200 { shares: [] }` with `no-store` if nothing is cached.
- `app/FeaturedConversations.tsx` fetches it after mount (`cache: "no-cache"`, so browsers don't apply the SWR
  directive meant for shared caches) and renders up to 3 cards linking to `/share/{id}`.
  No page shows it at the moment. It renders nothing when the list is empty or the fetch fails. `/` must stay static (`○`).
- Featuring/unfeaturing can take up to 5 minutes to show (per-instance cache). In `next dev` the memo also resets
  whenever a route compiles; restart the dev server to force a refresh.

## Product Pages (home, /trading, /agent, /about, /contact, 404)

- Frame: `app/_site/SiteShell.tsx` (fonts, header, footer, `Section`); `app/trading/TradingShell.tsx` adds the Trading
  Agent nav. Home-page parts live in `app/_home/`. Group Chat, the game and the personal site have their own frames.
- Tokens are in `tailwind.config.ts` (`mist`, `ink`, `quiet`, `rule`, `primary`, `wait`) and the `.site*` classes in
  `app/globals.css`. Amber (`wait`) means only one thing: something is waiting for the reader's decision.
- Pages must be readable without JavaScript: put `js-only` on controls that need it.
- Addresses are in `lib/siteLinks.ts`. Link between pages with `app/_site/SiteLink.tsx` and the absolute address
  (`/` on trading.all-path.com is not the home page).
- **New Trading Agent screenshots**: add a set in `lib/tradingScreens.ts` and point `TRADING_SCREENS` at it. Posts keep
  the set they were written about.
- Title, canonical and share tags: `lib/pageMetadata.ts`. A new page also goes into `lib/sitePages.ts` (sitemap).
- `www.all-path.com` is redirected to `all-path.com` in `middleware.ts` (except `/api`).

## Personal Site (Tian Zhang)

Two more host rewrites in `middleware.ts`, same app and deploy: `tianzhang.all-path.com` → `/tian` (personal home
page) and `blog.all-path.com` → `/blog` (personal blog; index at `/`, posts at `/<slug>`). On those two hosts the
long form (`/blog/<slug>`, `/tian`) is 308-redirected to the clean URL. `all-path.com/tian` and `all-path.com/blog`
serve the same pages and work without the subdomains. Links between home page, blog and posts use
`app/(personal)/PersonalLink.tsx`: the canonical absolute URL in the HTML, switched to the all-path.com path when
the page is read on any other host. Links from product pages point at `https://tianzhang.all-path.com`.

- Pages live in the route group `app/(personal)/`; fonts and links are shared. The blog (`blog/`) uses the home page's
  sky, sea and animals above a calm page for reading. Styles are scoped to `.shore` in `blog.css` (light and dark).
  Each post has a cover drawn by `blog/scenes.ts`: name one in the post's `scene`, or leave it out for a school of fish.
- The home page (`app/(personal)/tian/`) is one scene: floats to pull up, then the site below the water. `page.tsx`
  renders all the content as plain HTML and has to stay readable without JavaScript. `ocean/Ocean.tsx` starts
  `ocean/engine.ts`, which runs the canvases and reorders the existing DOM by element id. The rules are in
  `lib/ocean/` and tested: `floats.ts` (the floats and their copy), `ranking.ts` (the model), `layout.ts` (positions),
  `visit.ts` (first screen or not). Styles are scoped to `.ocean` in `ocean.css`.
- Import images from the home page's folder. A `/tian/x.jpg` in `public/` is redirected to `/x.jpg` on the personal host.
- **Adding a blog post**: create `lib/personalBlog/posts/<slug>.ts` (metadata + Markdown body; copy the existing
  post), then import it into `PERSONAL_BLOG_POSTS` in `lib/personalBlog.ts`. Index, post page, prev/next, reading
  time, Open Graph image and the home page's Writing list follow. Markdown subset: `lib/miniMarkdown.ts`.
- This blog is separate from the Trading Agent product blog (`lib/tradingBlog.ts`, `app/trading/blog/`).
- Public repo: no email address or private details on these pages; bio facts only as confirmed by Tian.

## Petting Page (/pet)

`public/pet/` is a built static page (one HTML file plus one picture pack per animal, named by content hash), served at
`/pet` by a rewrite in `next.config.ts`. It is `noindex` and not in the sitemap or the menus while it is on trial.
Don't edit the built files by hand. When a pack changes, delete the old one.

## Env Vars (`.env.local`)

```
OPENROUTER_API_KEY=           # Owner-funded trial key
TRIAL_COOKIE_SECRET=          # HMAC signing for guest cookie
TRIAL_ENCRYPTION_SECRET=      # AES-GCM for stored API keys
FIRESTORE_DATABASE_ID=        # Firestore DB (empty = default)
OPENROUTER_SITE_URL=https://all-path.com
OPENROUTER_APP_NAME=AllPath MVP
NEXT_PUBLIC_FIREBASE_API_KEY=      # Firebase Auth web config (all 4 optional —
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=  # sign-in UI + session persistence activate
NEXT_PUBLIC_FIREBASE_PROJECT_ID=   # only when set; see docs/firebase_auth_setup.md)
NEXT_PUBLIC_FIREBASE_APP_ID=
```

## Dev Commands

```bash
npm run dev            # Local dev server (port 3000)
npm run build          # Production build
npm run lint           # ESLint
npm test               # vitest (lib/**/*.test.ts)
npm run models:update  # Refresh lib/generated/openrouterModels.json from OpenRouter API
SHARE_ID=<id> npm run share:feature                # Feature a share on the landing page
SHARE_ID=<id> UNFEATURE=true npm run share:feature # Remove it again
```

## Prompt System

`orchestrator.ts::buildPromptForParticipant()` builds each agent's call:
- **System prompt**: agent's role, model ID, full participant roster, rules (no self-labeling, no imitating other agents)
- **User messages**: session context + full conversation transcript + current user request
- `agentInitialPrompt` (custom session rules) appended to system prompt

Default rules (`lib/userPreferences.ts::DEFAULT_SESSION_RULES`): speak only for yourself, no formatting mimicry, no bracket tags.

## Session Status Flow

`idle` → `running` (processing round) → `waiting` → `running` (next round) → ...

## LocalStorage Keys

```
allpath-agent-profiles      allpath-agent-stories
allpath-session-list        allpath-active-session
allpath-share-links         allpath-user-preferences
```
