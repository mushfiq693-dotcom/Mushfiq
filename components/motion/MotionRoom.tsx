"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Door } from "@/content/doors";
import { motionCopy as copy, reels } from "@/content/reels";
import { site } from "@/content/site";
import { usePageTransition } from "@/components/providers/PageTransition";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ReelViewer } from "./ReelViewer";

type HelixCard = { reel: number; img?: string };

/**
 * One card per still, taken from each reel in turn, plus a playing card per
 * reel: the first two open the helix, the others are spread evenly along it.
 */
function buildCards(): HelixCard[] {
  const stills: HelixCard[] = [];
  const longest = Math.max(...reels.map((r) => r.frames.length));
  for (let i = 0; i < longest; i++) {
    reels.forEach((r, reel) => r.frames[i] && stills.push({ reel, img: r.frames[i] }));
  }
  const total = stills.length + reels.length;
  const videoAt = new Map(reels.map((_, r) => [r < 2 ? r : Math.floor(((r - 1) * total) / (reels.length - 1)), r]));
  let k = 0;
  return Array.from({ length: total }, (_, i) => {
    const reel = videoAt.get(i);
    return reel === undefined ? stills[k++] : { reel };
  });
}

const CARDS = buildCards();
const LAST = CARDS.length - 1;

const STEP = 34; // degrees between neighbouring cards
const SCROLL = 11; // vh of scrolling per card, however many there are
const LOADER_MIN = 1200; // ms: the count to 100 never takes less
const LOADER_MAX = 5000; // ms: slow network, start anyway
const INTRO = 1900; // ms for the frames to spiral in
/**
 * Cards are laid out this much bigger than they stand, and scaled back down.
 * The browser draws each one once at its layout size, and the front card is
 * shown about 1.6× (focus × perspective), so anything smaller turns blurry.
 */
const SHARP = 1.6;
const DRAG_SLOP = 8; // px before a press counts as a drag, not a click

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * The Motion Graphics room (/work/motion): a helix of frames from the reels,
 * with a lamp rising behind it. A loader counts to 100, the frames spiral in,
 * then scrolling or dragging winds the helix one card at a time.
 * With reduced motion there is no helix: the reels are simply laid out.
 */
export function MotionRoom({ door }: { door: Door }) {
  const reduced = useReducedMotion();
  const { go } = usePageTransition();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [front, setFront] = useState(0); // the reel whose card is in front
  const [playing, setPlaying] = useState<number | null>(null);
  const close = useCallback(() => setPlaying(null), []);

  // Move focus into the new page so screen readers announce the room.
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);

  const title = (
    <h1 ref={titleRef} className="mroom__title" tabIndex={-1}>
      {copy.title}
      <span>{copy.titleAccent}</span>
    </h1>
  );

  return (
    <main className="mroom" style={{ "--door": `var(--door-${door.order})` } as React.CSSProperties}>
      {reduced ? (
        <div className="mroom__still">
          <span className="mroom__sky" aria-hidden="true" />
          {title}
          <ul className="mroom__list" role="list">
            {reels.map((r, i) => (
              <li key={r.id}>
                <button type="button" className="mroom__reel" onClick={() => setPlaying(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already web-sized */}
                  <img src={r.poster} alt="" width={r.width} height={r.height} />
                  <b>
                    {copy.play} <span className="sr-only">{r.title}</span>
                    <PlayIcon />
                  </b>
                </button>
                <p className="mroom__now">
                  <b>{r.title}</b>
                  <span>{r.meta}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Helix title={title} front={front} onFront={setFront} onPlay={setPlaying} paused={playing !== null} />
      )}

      <button type="button" className="room__back" onClick={() => go("/", { returnDoor: door.id })}>
        {site.room.back}
      </button>

      <ReelViewer reel={playing === null ? null : reels[playing]} onClose={close} />
    </main>
  );
}

type HelixProps = {
  title: React.ReactNode;
  front: number;
  onFront: (reel: number) => void;
  onPlay: (reel: number) => void;
  /** a reel is open in the player: the cards behind it hold still */
  paused: boolean;
};

function Helix({ title, front, onFront, onPlay, paused }: HelixProps) {
  const runRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLSpanElement>(null);
  const haloRef = useRef<HTMLSpanElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const run = runRef.current!;
    const stage = stageRef.current!;
    const world = worldRef.current!;
    const cards = [...world.children] as HTMLElement[];
    const videos = cards.map((c) => c.querySelector("video"));

    // ---- size: everything follows from the card's side ----
    let side = 0;
    let travel = 1;
    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const small = w <= 760;
      side = Math.round(clamp(Math.min(w * (small ? 0.42 : 0.17), h * 0.26), 110, 230));
      travel = Math.max(1, run.offsetHeight - h);
      stage.style.setProperty("--side", `${side * SHARP}px`);
      drawn = -1; // redraw the cards
    };

    // ---- loader: counts the stills and videos in, 000 → 100 ----
    let loaded = 0;
    const count = () => loaded++;
    const cleanups: (() => void)[] = [];
    const media = [...world.querySelectorAll<HTMLImageElement | HTMLVideoElement>("img, video")];
    for (const m of media) {
      const ready = m instanceof HTMLImageElement ? m.complete : m.readyState >= 2;
      if (ready) {
        count();
        continue;
      }
      const ok = m instanceof HTMLImageElement ? "load" : "loadeddata";
      m.addEventListener(ok, count, { once: true });
      m.addEventListener("error", count, { once: true });
      cleanups.push(() => {
        m.removeEventListener(ok, count);
        m.removeEventListener("error", count);
      });
    }

    const t0 = performance.now();
    let introAt = 0; // when the loader finished; 0 = still loading
    let shown = -1;
    const load = (now: number) => {
      const real = loaded / media.length;
      const pct = now - t0 > LOADER_MAX ? 100 : Math.floor(Math.min(real, (now - t0) / LOADER_MIN) * 100);
      if (pct > shown) {
        shown = pct;
        pctRef.current!.textContent = String(pct).padStart(3, "0");
      }
      if (pct >= 100) {
        introAt = now;
        stage.dataset.ready = "true";
      }
    };

    // ---- drag and arrow keys wind it too, on top of the scroll position ----
    let offset = 0; // cards
    let velocity = 0; // cards per 1/60 s
    let press: { x: number; y: number; moved: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      press = { x: e.clientX, y: e.clientY, moved: 0 };
      dragged.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!press) return;
      const dx = e.clientX - press.x;
      const dy = e.clientY - press.y;
      press = { x: e.clientX, y: e.clientY, moved: press.moved + Math.abs(dx) + Math.abs(dy) };
      if (press.moved > DRAG_SLOP) {
        dragged.current = true;
        stage.dataset.dragging = "true";
      }
      velocity += (-dx - dy) * 0.004;
    };
    const onUp = () => {
      press = null;
      delete stage.dataset.dragging;
    };
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!by) return;
      const base = scrolled() * LAST;
      velocity = 0;
      offset = Math.round(base + offset) + by - base; // square on the next card
    };
    const scrolled = () => clamp(-run.getBoundingClientRect().top / travel);

    // ---- every frame ----
    let f = 0; // which card is in front, as a float
    let drawn = -1;
    let current = -1;
    let last = t0;
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      if (!introAt) load(now);

      offset += velocity * dt * 60;
      velocity *= Math.pow(0.92, dt * 60);
      const base = scrolled() * LAST;
      const target = clamp(base + offset, 0, LAST);
      offset = target - base;
      f += (target - f) * Math.min(1, dt * 7);
      if (Math.abs(target - f) < 0.0005) f = target;

      const intro = introAt ? outExpo(clamp((now - introAt) / INTRO)) : 0;
      const bob = Math.sin(now / 1400) * 6;
      world.style.transform = `translateY(${-f * side * 0.3 + bob}px) rotateX(-8deg) rotateY(${-f * STEP}deg)`;
      haloRef.current!.style.transform = `translate(-50%, -50%) scale(${1 + 0.04 * Math.sin(now / 1800)})`;

      const nearest = Math.round(f);
      // the cards themselves only change while winding or spiralling in
      const key = f + intro * 1000;
      if (key !== drawn) {
        drawn = key;
        const t = f / LAST;
        // the lamp rises behind the helix as it winds
        sunRef.current!.style.transform = `translateY(${-16 * inOut(t)}svh)`;
        barRef.current!.style.transform = `scaleX(${t})`;

        cards.forEach((card, i) => {
          const away = Math.abs(i - f);
          const k = clamp(intro * 1.4 - Math.abs(i - nearest) * 0.02);
          const focus = Math.max(0, 1 - away * 1.4);
          const angle = i * STEP + (1 - k) * 200;
          const y = i * side * 0.3 + (1 - k) * (i % 2 ? 300 : -300);
          const z = side * 1.25 * lerp(2.4, 1, k) + focus * 40;
          const scale = (lerp(0.4, 1, k) * (1 + 0.28 * inOut(focus))) / SHARP;
          // past 7 a card has come full circle and would show as a sliver, edge-on
          const opacity = away < 7 ? clamp(k * 2) : 0;
          card.style.transform = `translateY(${y}px) rotateY(${angle}deg) translateZ(${z}px) scale(${scale})`;
          card.style.opacity = String(opacity);
          card.style.visibility = opacity < 0.02 ? "hidden" : "visible";
        });

        if (nearest !== current) {
          current = nearest;
          onFront(CARDS[nearest].reel);
        }
      }

      // Only the video nearest the front plays: two at once halve the frame
      // rate. The others hold their picture until they come round.
      let live = -1;
      videos.forEach((v, i) => {
        if (v && (live < 0 || Math.abs(i - f) < Math.abs(live - f))) live = i;
      });
      videos.forEach((v, i) => {
        if (!v) return;
        const on = i === live && introAt > 0 && !pausedRef.current && cards[i].style.visibility === "visible";
        if (on && v.paused && v.dataset.blocked !== "true") {
          v.muted = true;
          // refused (e.g. low power mode): keep the poster, stop asking
          v.play().catch((err: Error) => err.name === "NotAllowedError" && (v.dataset.blocked = "true"));
        } else if (!on && !v.paused) v.pause();
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(run);
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      cleanups.forEach((fn) => fn());
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [onFront]);

  const reel = reels[front];

  return (
    <div ref={runRef} className="mroom__run" style={{ height: `${100 + LAST * SCROLL}vh` }}>
      <div ref={stageRef} className="mroom__stage">
        <span ref={sunRef} className="mroom__sky" aria-hidden="true" />
        <span className="mroom__haze" aria-hidden="true" />
        <span ref={haloRef} className="mroom__halo" aria-hidden="true" />

        {/* A picture of the reels for mouse and touch; the panel's button
            plays the same ones for keyboards and screen readers. */}
        <div ref={worldRef} className="mroom__world" aria-hidden="true">
          {CARDS.map((c, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              className={c.img ? "helix-card" : "helix-card helix-card--video"}
              data-wide={(!c.img && reels[c.reel].width > reels[c.reel].height) || undefined}
              onClick={() => !dragged.current && onPlay(c.reel)}
            >
              {c.img ? (
                // eslint-disable-next-line @next/next/no-img-element -- already web-sized
                <img src={c.img} alt="" width={540} height={540} decoding="async" draggable={false} />
              ) : (
                <>
                  <video src={reels[c.reel].loop} poster={reels[c.reel].poster} muted loop playsInline preload="auto" />
                  <span className="helix-card__tag">
                    <PlayIcon /> {reels[c.reel].title}
                  </span>
                </>
              )}
            </button>
          ))}
        </div>

        <p className="mroom__byline">{copy.byline}</p>
        <p className="mroom__pct" aria-hidden="true">
          <span ref={pctRef}>000</span>
          <small>%</small>
        </p>

        <div className="mroom__panel">
          {title}
          <div className="mroom__info">
            <p className="mroom__now">
              <b>{reel.title}</b>
              <span>{reel.meta}</span>
            </p>
            <button type="button" className="mroom__play" onClick={() => onPlay(front)}>
              {copy.play}
              <span className="sr-only"> {reel.title}</span>
              <PlayIcon />
            </button>
          </div>
          <div className="mroom__bar" aria-hidden="true">
            <i ref={barRef} />
          </div>
          <p className="mroom__hint">
            {copy.hint} · {copy.from(reels.length)}
          </p>
        </div>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg className="play-icon" viewBox="0 0 10 12" aria-hidden="true">
      <path d="M0 0v12l10-6z" />
    </svg>
  );
}
