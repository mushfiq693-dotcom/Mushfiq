"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { EASE, FLIP, prefersReducedMotion } from "@/lib/motion";

const RING_COUNT = 15;
const pad = (n: number) => String(n).padStart(2, "0");

function Rings() {
  return (
    <span className="flip__rings" aria-hidden="true">
      {Array.from({ length: RING_COUNT }, (_, i) => (
        <svg key={i} className="flip-ring" viewBox="0 0 10 28" width="10" height="28">
          <ellipse className="flip-ring__hole" cx="5" cy="22" rx="2.6" ry="2" />
          <path className="flip-ring__wire" d="M3 22 V6 a2 2 0 0 1 4 0 V22" />
        </svg>
      ))}
    </span>
  );
}

/** One face of a sheet. All roles share one grid cell so the card is always sized to the longest. */
function Face({ roles, index }: { roles: readonly string[]; index: number }) {
  return (
    <>
      {/* One visible element whose text changes, over hidden copies of every
          role that size the card to the longest one. (A separate visible
          element per role would count as a new, larger "first paint" each
          time a longer role flips in, which pushes LCP seconds late.) */}
      <span className="flip__roles">
        {roles.map((r) => (
          <span key={r} className="flip__role flip__role--sizer">
            {r}
          </span>
        ))}
        <span className="flip__role flip__role--current">{roles[index]}</span>
      </span>
      <span className="flip__count">
        {pad(index + 1)} / {pad(roles.length)}
      </span>
    </>
  );
}

type Props = { roles: readonly string[] };

/**
 * Desk-calendar flip card. Every FLIP.interval seconds the top sheet swings up
 * over the spiral rings (rotateX 0 → -180°, origin top) revealing the next role
 * on the sheet underneath. Hover/focus pauses, click flips immediately, and it
 * pauses while off-screen. Reduced motion: a static list (pure CSS switch).
 */
export function FlipCard({ roles }: Props) {
  const n = roles.length;
  const [index, setIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const s = useRef({
    busy: false,
    hovered: false,
    focused: false,
    visible: true,
    first: true,
    call: null as gsap.core.Tween | null,
    tl: null as gsap.core.Timeline | null,
  });

  const flip = useCallback(() => {
    const st = s.current;
    if (st.busy || !topRef.current) return;
    st.busy = true;
    st.call?.kill();

    const d = FLIP.duration;
    st.tl = gsap
      .timeline({ onComplete: () => setIndex((i) => (i + 1) % n) })
      .to(topRef.current, { rotateX: -180, duration: d, ease: EASE.inOut }, 0)
      .to(shadeRef.current, { opacity: 0.35, duration: d * 0.5, ease: "power1.in" }, 0)
      .to(topRef.current, { opacity: 0, duration: d * 0.3, ease: "power1.in" }, d * 0.7);
  }, [n]);

  const schedule = useCallback(
    (delay: number = FLIP.interval) => {
      const st = s.current;
      st.call?.kill();
      st.call = null;
      if (st.hovered || st.focused || !st.visible || st.busy || prefersReducedMotion()) return;
      st.call = gsap.delayedCall(delay, flip);
    },
    [flip],
  );

  // After each index change: snap the (now updated) top sheet back flat, then queue the next flip.
  useLayoutEffect(() => {
    const st = s.current;
    gsap.set(topRef.current, { rotateX: 0, opacity: 1 });
    gsap.set(shadeRef.current, { opacity: 0 });
    st.busy = false;
    schedule(st.first ? FLIP.firstDelay : FLIP.interval);
    st.first = false;
  }, [index, schedule]);

  // Pause while off-screen; clean up on unmount.
  useEffect(() => {
    const st = s.current;
    const io = new IntersectionObserver(([entry]) => {
      st.visible = entry.isIntersecting;
      if (st.visible) schedule();
      else st.call?.kill();
    });
    if (rootRef.current) io.observe(rootRef.current);
    return () => {
      io.disconnect();
      st.call?.kill();
      st.tl?.kill();
    };
  }, [schedule]);

  // Hover pauses; so does keyboard focus (but not the focus a mouse click leaves behind).
  const onEnter = () => {
    s.current.hovered = true;
    s.current.call?.kill();
  };
  const onLeave = () => {
    s.current.hovered = false;
    schedule();
  };
  const onFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.matches(":focus-visible")) return;
    s.current.focused = true;
    s.current.call?.kill();
  };
  const onBlur = () => {
    s.current.focused = false;
    schedule();
  };

  const next = (index + 1) % n;

  return (
    <div className="flip" ref={rootRef}>
      {/* Animated card */}
      <div className="flip__anim">
        <Rings />
        <div className="flip__stack" onMouseEnter={onEnter} onMouseLeave={onLeave}>
          <span className="flip__edge flip__edge--2" aria-hidden="true" />
          <span className="flip__edge flip__edge--1" aria-hidden="true" />
          <span className="flip__sheet flip__sheet--under" aria-hidden="true">
            <span className="flip__face">
              <Face roles={roles} index={next} />
            </span>
          </span>
          <span className="flip__sheet flip__sheet--top" ref={topRef} aria-hidden="true">
            <span className="flip__face flip__front">
              <Face roles={roles} index={index} />
              <span className="flip__shade" ref={shadeRef} />
            </span>
            <span className="flip__back" />
          </span>
          {/* A clear hit area over the card. The card faces stay outside the
              button, so its accessible name matches what it contains (WCAG 2.5.3). */}
          <button
            type="button"
            className="flip__hit"
            aria-label="Show next role"
            onClick={flip}
            onFocus={onFocus}
            onBlur={onBlur}
          />
        </div>
      </div>

      {/* Reduced motion: every role at once */}
      <div className="flip__static">
        <Rings />
        <span className="flip__sheet">
          <ul className="flip__list">
            {roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </span>
      </div>
    </div>
  );
}
