"use client";

import { Fragment, useEffect, useRef } from "react";

// letters light up in the door colours, in turn
const COLOURS = ["var(--door-1)", "var(--door-2)", "var(--c-mustard)"];
const REACH = 140; // px around the cursor that letters react to

type Props = { text: string };

/**
 * A headline line whose letters react to the cursor: the ones near it lift
 * and light up in the door colours, then spring back.
 * - A colour wave runs across the line once, after the hero entrance.
 * - On touch screens a tap on the line plays the wave again.
 * - With reduced motion the letters only change colour, never move.
 *
 * Screen readers get the plain text; the split letters are hidden from them.
 */
export function LiveLetters({ text }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    const area = root?.closest<HTMLElement>(".hero__text");
    if (!root || !area) return;
    const chars = [...root.querySelectorAll<HTMLElement>(".live__ch")];

    const replay = () => {
      root.classList.remove("live--wave");
      void root.offsetWidth; // restart the animation
      root.classList.add("live--wave");
    };
    const onDown = (e: PointerEvent) => e.pointerType !== "mouse" && replay();
    root.addEventListener("pointerdown", onDown);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return () => root.removeEventListener("pointerdown", onDown);

    // letter centres in page coordinates, measured when the cursor arrives
    let centres: { x: number; y: number }[] = [];
    let raf = 0;
    let px = 0;
    let py = 0;

    const measure = () => {
      centres = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
      });
    };
    const paint = () => {
      raf = 0;
      chars.forEach((c, i) => {
        const dx = centres[i].x - px;
        const dy = centres[i].y - py;
        const t = Math.max(0, 1 - Math.hypot(dx, dy) / REACH);
        const f = t * t * (3 - 2 * t); // smoothstep: soft at the edge
        c.style.setProperty("--f", f.toFixed(3));
        c.style.setProperty("--dir", dx < 0 ? "-1" : "1"); // lean away from the cursor
      });
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      measure();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.pageX;
      py = e.pageY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      chars.forEach((c) => c.style.setProperty("--f", "0"));
    };

    area.addEventListener("pointerenter", onEnter);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointerenter", onEnter);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // index of each word's first letter, so every letter gets a running number
  const words = text.split(" ");
  const starts = words.map((_, wi) => words.slice(0, wi).reduce((n, w) => n + w.length, 0));

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} className="live live--wave" aria-hidden="true">
        {words.map((word, wi) => (
          <Fragment key={wi}>
            {wi > 0 && " "}
            <span className="live__word">
              {[...word].map((ch, ci) => {
                const n = starts[wi] + ci;
                return (
                  <span
                    key={ci}
                    className="live__ch"
                    data-c={ch}
                    style={{ "--i": n, "--c": COLOURS[n % COLOURS.length] } as React.CSSProperties}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
