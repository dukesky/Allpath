import { FLOATS, sectionOrder } from "@/lib/ocean/floats";
import { placeFloats, rankAt, isSmall, surfaceCount, waterLevel, type View } from "@/lib/ocean/layout";
import { biggestClimber, judgments, rankItems, type Pair } from "@/lib/ocean/ranking";
import { VISIT_KEY, parseSaved, startsOpen } from "@/lib/ocean/visit";
import { createDepths } from "./depths";
import { context, createLetters } from "./letters";
import { createSea } from "./sea";
import { createSnake } from "./snake";
import { createSurface, ease, type Buoy, type World } from "./world";

const N = FLOATS.length;
const OPEN_MS = 1900;
const CLOSE_S = 1.1;
/** On a phone a swipe has to scroll the page, so a float is picked up by a short hold. */
const HOLD_MS = 170;

/**
 * Runs the home page: the floats and what pulling them does, the two screens,
 * and one frame loop for every canvas. Works on the server-rendered DOM inside
 * `root`, which is complete without it. Returns the function that undoes it.
 */
export function startOcean(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
    const el = root.querySelector<T>(`#${id}`);
    if (!el) throw new Error(`the home page has no #${id}`);
    return el;
  };
  const stop = new AbortController();
  const { signal } = stop;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const scene = $("scene");
  const box = $("floats");
  const say = $("say");
  const hint = $("hint");
  const [sky, water, swim, crawl] = ["sky", "water", "swim", "crawl"].map((id) => $<HTMLCanvasElement>(id));
  const kx = context(sky);
  const cx = context(water);
  const coarse = matchMedia("(pointer:coarse)").matches;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const press = coarse ? "tap" : "click";
  const Press = coarse ? "Tap" : "Click";

  /* ---- what the visitor has told the model ---- */
  let saved = null;
  try {
    saved = parseSaved(sessionStorage.getItem(VISIT_KEY), N);
  } catch {
    /* storage is blocked: nothing to come back to */
  }
  let judged: Pair[] = saved?.judged ?? [];
  let order: number[] = saved?.order ?? rankItems(FLOATS, []);
  let picks = saved?.picks ?? 0;
  const save = () => {
    try {
      sessionStorage.setItem(VISIT_KEY, JSON.stringify({ open: world.opening, order, judged, picks }));
    } catch {
      /* same */
    }
  };

  /* ---- the world ---- */
  const world: World = {
    scene,
    W: 0,
    H: 0,
    small: false,
    still,
    open: 0,
    opening: false,
    held: null,
    els: [],
    mx: -999,
    my: -999,
    level: () => waterLevel(world.W, world.H, world.open),
    surf: (x, t) => surface.surf(x, t),
    splash: (x, power, wide) => surface.splash(x, power, wide)
  };
  const surface = createSurface(world);
  const sea = createSea(world, kx, cx);
  const letters = createLetters(world, sea, kx, getComputedStyle($("name")).fontFamily);
  const depths = createDepths(world, $("dive"), swim, context(swim));
  const snake = createSnake(world, crawl, context(crawl));
  const local = (e: { clientX: number; clientY: number }) => {
    const r = scene.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  world.els = FLOATS.map((item, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "float";
    el.dataset.kind = item.kind;
    el.textContent = item.label;
    box.append(el);
    const p: Buoy = { el, i, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, a: 0, w: 0, h: 0, wet: true, phase: i * 1.7 };
    el.addEventListener("pointerdown", (e) => grab(e, p));
    el.addEventListener("keydown", (e) => {
      const at = order.indexOf(i);
      const to = e.key === "ArrowUp" ? at - 1 : e.key === "ArrowDown" ? at + 1 : -1;
      if (to < 0 || to >= N) return;
      e.preventDefault();
      commit(p, to);
    });
    // Pointer clicks are handled on release; this is Enter and Space.
    el.addEventListener("click", (e) => e.detail === 0 && tap(p));
    return p;
  });

  const view = (): View => ({ width: world.W, height: world.H, level: world.level(), opened: world.opening });
  function settle(ranking: readonly number[]) {
    const spots = placeFloats(
      view(),
      ranking,
      world.els.map((p) => p.w),
      world.els.map((p) => p.x)
    );
    world.els.forEach((p, i) => {
      p.tx = spots[i].x;
      p.ty = spots[i].y;
    });
  }
  const jump = () =>
    world.els.forEach((p) => {
      p.x = p.tx;
      p.y = p.ty;
      p.vx = p.vy = 0;
    });

  function size() {
    const r = scene.getBoundingClientRect();
    if (r.width === world.W && r.height === world.H) return;
    const first = !world.W;
    world.W = r.width;
    world.H = r.height;
    world.small = isSmall(r.width);
    const d = Math.min(2, devicePixelRatio || 1);
    for (const [canvas, g] of [
      [water, cx],
      [sky, kx]
    ] as const) {
      canvas.width = r.width * d;
      canvas.height = r.height * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    letters.cast();
    for (const p of world.els) {
      p.w = p.el.offsetWidth;
      p.h = p.el.offsetHeight;
    }
    settle(order);
    if (still) jump();
    else if (first) {
      jump();
      for (const p of world.els) p.y = world.H + 60 + p.i * 30;
    }
  }

  /* ---- pulling ---- */

  function grab(e: PointerEvent, p: Buoy) {
    if (e.button || world.held) return;
    if (!world.opening || e.pointerType !== "touch") return lift(e, p);
    const off = new AbortController();
    const wait = later(() => {
      off.abort();
      lift(e, p);
    }, HOLD_MS);
    const end = () => {
      clearTimeout(wait);
      timers.delete(wait);
      off.abort();
    };
    const on = { signal: off.signal };
    p.el.addEventListener(
      "pointermove",
      (m) => Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 8 && end(),
      on
    );
    p.el.addEventListener("pointercancel", end, on);
    p.el.addEventListener(
      "pointerup",
      () => {
        end();
        startFrom(p);
      },
      on
    );
  }

  function lift(e: PointerEvent, p: Buoy) {
    e.preventDefault();
    p.el.focus({ preventScroll: true });
    try {
      p.el.setPointerCapture(e.pointerId);
    } catch {
      return; // the finger left during the hold
    }
    world.held = p;
    p.el.classList.add("held");
    const at = local(e);
    const g = {
      dx: p.x - at.x,
      dy: p.y - at.y,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      from: [...order],
      rank: order.indexOf(p.i)
    };
    p.el.onpointermove = (m) => {
      if (Math.hypot(m.clientX - g.sx, m.clientY - g.sy) > 5) g.moved = true;
      const q = local(m);
      const x = Math.max(p.w / 2, Math.min(world.W - p.w / 2, q.x + g.dx));
      const y = Math.max(30, Math.min(world.H - 24, q.y + g.dy));
      const rank = rankAt(view(), y, N);
      if (g.moved && rank !== g.rank) {
        g.rank = rank;
        settle(rankItems(FLOATS, judged.concat(judgments(p.i, rank, g.from)), { item: p.i, rank }));
      }
      p.tx = x;
      p.ty = y;
    };
    p.el.onpointerup = p.el.onpointercancel = (up) => {
      drop();
      if (up.type === "pointercancel") settle(order);
      else if (g.moved) commit(p, g.rank);
      else tap(p);
    };
  }
  function drop() {
    const p = world.held;
    if (!p) return;
    p.el.onpointermove = p.el.onpointerup = p.el.onpointercancel = null;
    p.el.classList.remove("held");
    world.held = null;
  }

  function commit(p: Buoy, rank: number) {
    const before = order;
    if (rank === before.indexOf(p.i) && rank !== 0) return settle(order);
    judged = judged.concat(judgments(p.i, rank, before));
    order = rankItems(FLOATS, judged, { item: p.i, rank });
    picks++;
    settle(order);
    if (still) jump();
    sea.holdOnTo(p.i);
    if (rank < 3) {
      world.splash(p.tx, -9, 3);
      sea.spray(p.tx, world.level(), 14, 300);
    }
    const climber = biggestClimber(before, order, p.i);
    const along = climber === null ? "" : `“${FLOATS[climber].label}” came up with it. `;
    const n = judged.length;
    say.textContent =
      `${along}The ranking model in this page has learned from ${n} comparison${n === 1 ? "" : "s"}.` +
      (picks >= 3
        ? " It has a good idea of what you like."
        : ` Pull up another. ${Press} one at the surface to start there.`);
    if (world.opening) {
      layoutPage();
      hint.textContent = `${along}The page below now starts with “${FLOATS[order[0]].label}”.`;
    }
    save();
  }

  /* Deep down, a tap brings a float up. At the surface, or once the site is
     open, it is where the visitor starts. */
  function tap(p: Buoy) {
    if (world.opening) return startFrom(p);
    const top = order.indexOf(p.i) < surfaceCount(world.W);
    commit(p, 0);
    if (!top) return;
    openSite();
    diveTo(p.i, 3300);
  }
  function startFrom(p: Buoy) {
    commit(p, 0);
    if (still) return visit(p.i);
    p.ty = world.level() - p.h * 0.2;
    p.vy = -260;
    for (let k = 0; k < 9; k++) sea.bubble(p.x + (Math.random() - 0.5) * p.w, p.y + 20);
    letters.nudge(p.x, p.w * 0.6);
    later(() => world.opening && !world.held && settle(order), 1150);
    diveTo(p.i, 900);
  }
  let going = 0;
  const cancelDive = () => clearTimeout(going);
  function diveTo(i: number, ms: number) {
    cancelDive();
    going = later(() => world.opening && !world.held && scrollY < 40 && visit(i), ms);
  }
  function visit(i: number) {
    const li = $(`pick-${FLOATS[i].id}`);
    if (!still)
      li.animate([{ transform: "translateY(70px)" }, { transform: "none" }], {
        duration: 1300,
        easing: "cubic-bezier(.2,1.5,.4,1)"
      });
    $("picks").scrollIntoView({ behavior: still ? "auto" : "smooth" });
  }

  /* ---- the page follows the order ---- */
  const top3 = $("top3");
  const groups = $("groups");
  function layoutPage() {
    order.forEach((i, rank) => {
      const li = $(`pick-${FLOATS[i].id}`);
      li.hidden = rank > 2;
      top3.append(li);
    });
    $("why").textContent = picks
      ? "These three floated up from what you pulled. The rest of the page follows the same order."
      : "";
    for (const kind of sectionOrder(order)) {
      const section = groups.querySelector(`[data-group="${kind}"]`);
      if (section) groups.append(section);
    }
    depths.chart();
  }

  /* ---- two screens ---- */
  const HINT = coarse
    ? "Hold a float to pull it up, or tap one to start there."
    : "Pull any float up to reorder the page, or click one to start there.";
  const below = [$("dive"), $("contact")];
  let openedAt = 0;

  /* `history.state` also carries the router's own keys: always keep them. */
  const isMarked = () => history.state?.oceanOpen === true;
  const here = () => location.pathname + location.search;
  function setMode(open: boolean) {
    world.opening = open;
    root.dataset.mode = open ? "open" : "intro";
    for (const el of below) el.inert = !open;
    save();
  }
  function openSite(mark = true) {
    if (world.opening) return;
    if (mark && !isMarked()) history.pushState({ ...history.state, oceanOpen: true }, "", here());
    drop();
    openedAt = performance.now() - world.open * OPEN_MS;
    setMode(true);
    if (still) world.open = 1;
    layoutPage();
    settle(order);
    if (still) jump();
  }
  /** Back to the first screen. The letters sink again; the visitor's order stays. */
  function replay() {
    if (!world.opening) return;
    cancelDive();
    drop();
    scrollTo({ top: 0, behavior: "instant" });
    if (still) world.open = 0;
    setMode(false);
    hint.textContent = HINT;
    say.textContent = `${picks ? "Your order is still here. " : ""}Pull up another, or ${press} one at the surface to start there.`;
    settle(order);
    for (const p of world.els) if (p.y > world.H) p.y = world.H + 60;
    if (still) jump();
  }
  function show() {
    let at: HTMLElement | null = null;
    try {
      at = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      /* not a valid escape: treat as no section */
    }
    if (at) at.scrollIntoView();
    else scrollTo({ top: 0, behavior: "instant" });
  }

  const on = { signal };
  $("go").addEventListener("click", () => openSite(), on);
  $("back").addEventListener("click", () => (isMarked() ? history.back() : replay()), on);
  $("again").addEventListener(
    "click",
    () => {
      replay();
      if (location.hash || isMarked()) history.pushState({ ...history.state, oceanOpen: false }, "", here());
    },
    on
  );
  // The browser's own Back button does the same as ours.
  addEventListener(
    "popstate",
    () => {
      cancelDive();
      if (!isMarked() && !location.hash) return replay();
      openSite(false);
      show();
    },
    on
  );
  addEventListener("keydown", (e) => e.key === "Escape" && openSite(), on);
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    addEventListener(type, cancelDive, { passive: true, capture: true, signal });

  /* ---- the pointer in the water ---- */
  addEventListener(
    "pointermove",
    (e) => {
      world.mx = e.clientX;
      world.my = e.clientY;
      if (snakeOn) snake.follow(e.clientX, e.clientY);
    },
    { passive: true, signal }
  );
  let last: { x: number; y: number } | null = null;
  scene.addEventListener(
    "pointermove",
    (e) => {
      const at = local(e);
      if (last && Math.abs(at.y - world.level()) < 46)
        world.splash(at.x, Math.max(-2.4, Math.min(2.4, (at.y - last.y) * 0.12 + Math.abs(at.x - last.x) * 0.02)));
      last = at;
    },
    on
  );
  scene.addEventListener(
    "pointerdown",
    (e) => {
      if ((e.target as Element).closest("button,a")) return;
      const { x, y } = local(e);
      if (letters.poke(x, y) || sea.pokeOctopus(x, y)) return;
      if (y > world.level())
        for (let i = 0; i < 7; i++) sea.bubble(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 20);
      else world.splash(x, 3);
    },
    on
  );
  addEventListener("pointerup", letters.letGo, on);
  addEventListener("pointercancel", letters.letGo, on);
  box.addEventListener("touchmove", (e) => world.held && e.preventDefault(), { passive: false, signal });
  box.addEventListener("contextmenu", (e) => e.preventDefault(), on);

  /* ---- one frame loop; each canvas draws only while it can be seen ---- */
  let sceneOn = true;
  let diveOn = false;
  let snakeOn = false;
  let prev = performance.now();
  let raf = 0;

  function drawScene(now: number, dt: number) {
    const t = now / 1000;
    if (!world.opening && world.open > 0 && !world.held) {
      world.open = Math.max(0, world.open - dt / CLOSE_S);
      settle(order);
    }
    if (world.opening && world.open < 1) {
      world.open = Math.min(1, (now - openedAt) / OPEN_MS);
      if (!world.held) settle(order);
      if (Math.random() < 0.3) world.splash(Math.random() * world.W, 1.6, 3);
    }
    surface.step();
    const L = world.level();
    for (const p of world.els) {
      const mine = p === world.held;
      const [pull, drag] = mine ? [420, 34] : [34, 7.5];
      const floating = !world.opening && !mine && Math.abs(p.ty - L) < 4;
      const goalY = floating ? p.ty + world.surf(p.x, t) : p.ty + (mine || still ? 0 : Math.sin(t * 0.8 + p.phase) * 4);
      p.vx += ((p.tx - p.x) * pull - p.vx * drag) * dt;
      p.vy += ((goalY - p.y) * pull - p.vy * drag) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const wet = p.y > L + world.surf(p.x, t);
      if (wet !== p.wet) {
        p.wet = wet;
        world.splash(p.x, Math.max(-10, Math.min(10, p.vy * 0.022)), 3);
        const hit = Math.abs(p.vy);
        if (hit > 90) sea.spray(p.x, L, Math.min(16, Math.floor(hit * 0.03)), Math.min(330, 120 + hit * 0.35));
      }
      const slope = floating ? Math.atan((world.surf(p.x + 30, t) - world.surf(p.x - 30, t)) / 60) : 0;
      p.a += ((still ? 0 : slope + Math.max(-0.22, Math.min(0.22, p.vx * 0.00035))) - p.a) * Math.min(1, dt * 9);
      p.el.style.transform = `translate3d(${p.x - p.w / 2}px,${p.y - p.h / 2}px,0) rotate(${p.a}rad)`;
      p.el.style.visibility = p.y > world.H + 80 ? "hidden" : "visible";
    }
    sea.paintSky(t, L, ease(world.open));
    letters.paint(t, dt, L);
    sea.paintSea(t, dt, L);
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.033, (now - prev) / 1000));
    prev = now;
    if (sceneOn) drawScene(now, dt);
    if (diveOn) depths.draw(now);
    if (snakeOn) snake.draw(now);
  }
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === scene) sceneOn = e.isIntersecting;
      else if (e.target === crawl) snakeOn = e.isIntersecting;
      else diveOn = e.isIntersecting;
    }
  });
  for (const el of [scene, below[0], crawl]) seen.observe(el);
  const resized = new ResizeObserver(() => {
    size();
    depths.chart();
    snake.size();
  });
  resized.observe(scene);
  resized.observe(below[0]);

  /* ---- go ---- */
  const oldRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  root.dataset.live = "";
  hint.textContent = HINT;
  const open = startsOpen(location.hash, saved);
  setMode(open);
  if (open) world.open = 1;
  size();
  layoutPage();
  if (open) {
    if (location.hash) jump();
    show();
  }
  snake.size();
  raf = requestAnimationFrame(frame);
  root.dataset.ready = "";

  return () => {
    stop.abort();
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    seen.disconnect();
    resized.disconnect();
    history.scrollRestoration = oldRestoration;
    for (const p of world.els) p.el.remove();
    for (const el of below) el.inert = false;
    delete root.dataset.live;
    delete root.dataset.ready;
  };
}
