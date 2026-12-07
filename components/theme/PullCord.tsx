"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useTheme } from "./ThemeController";

const PULL = 30; // px the cord stretches on a click
const MAX_DRAG = 70; // px, rubber-banded
const TOGGLE_AT = 24; // px of drag needed to switch

/**
 * Pull-cord lamp hanging from the top-right edge of the viewport.
 * Click / Enter / Space: the cord stretches ~30 px, the lights switch, and
 * it springs back with a little sway. Dragging the knob down past
 * TOGGLE_AT does the same. Reduced motion: switches with no stretch.
 */
export function PullCord() {
  const { theme, toggle } = useTheme();
  const wrapRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const knobRef = useRef<HTMLButtonElement>(null);

  const pos = useRef({ y: 0 });
  const drag = useRef<{ startY: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const setters = useRef<{ knobY: (v: number) => void; lineS: (v: number) => void } | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      setters.current = {
        knobY: gsap.quickSetter(knobRef.current, "y", "px") as (v: number) => void,
        lineS: gsap.quickSetter(lineRef.current, "scaleY") as (v: number) => void,
      };
    },
    { scope: wrapRef },
  );

  const render = () => {
    const s = setters.current;
    const len = lineRef.current?.offsetHeight || 1;
    if (!s) return;
    s.knobY(pos.current.y);
    s.lineS((len + pos.current.y) / len);
  };

  const springBack = contextSafe((reduced: boolean) => {
    gsap.to(pos.current, {
      y: 0,
      duration: reduced ? 0.2 : 1,
      ease: reduced ? "power2.out" : "elastic.out(1, 0.32)",
      onUpdate: render,
      overwrite: true,
    });
  });

  const sway = contextSafe(() => {
    gsap.killTweensOf(wrapRef.current);
    gsap
      .timeline()
      .to(wrapRef.current, { rotate: 4, duration: 0.12, ease: "power2.out" })
      .to(wrapRef.current, { rotate: 0, duration: 1.2, ease: "elastic.out(1, 0.25)" });
  });

  const pull = contextSafe(() => {
    if (prefersReducedMotion()) {
      toggle();
      return;
    }
    gsap.to(pos.current, {
      y: PULL,
      duration: 0.16,
      ease: "power2.in",
      onUpdate: render,
      overwrite: true,
      onComplete: () => {
        toggle();
        springBack(false);
        sway();
      },
    });
  });

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    drag.current = { startY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    gsap.killTweensOf(pos.current);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dy = Math.max(0, e.clientY - d.startY);
    if (dy > 4) d.moved = true;
    pos.current.y = MAX_DRAG * (1 - Math.exp(-dy / MAX_DRAG));
    render();
  };

  const endDrag = (commit: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      // A plain press: let onClick run the pull animation.
      if (pos.current.y > 0) springBack(true);
      return;
    }
    // A drag: swallow the click that follows the pointerup.
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
    if (commit && pos.current.y >= TOGGLE_AT) {
      toggle();
      sway();
    }
    springBack(prefersReducedMotion());
  };

  const onClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    pull();
  };

  const label = theme === "dark" ? "Turn the lights on" : "Turn the lights off";

  return (
    <div className="cord" ref={wrapRef}>
      <span className="cord__mount" aria-hidden="true" />
      <span className="cord__line" ref={lineRef} aria-hidden="true" />
      <button
        ref={knobRef}
        type="button"
        className="cord__knob"
        aria-label={label}
        title={label}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => endDrag(true)}
        onPointerCancel={() => endDrag(false)}
      >
        <span className="cord__bead" aria-hidden="true" />
      </button>
    </div>
  );
}
