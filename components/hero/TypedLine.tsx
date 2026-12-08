"use client";

import { useEffect, useRef } from "react";

type Props = { text: string };

/**
 * Text that types itself out, letter by letter, behind a blinking caret,
 * like a line in a code editor. Pure CSS timing (site.css), so it starts at
 * first paint; hovering it with a mouse types it again.
 * With reduced motion the text is simply there.
 *
 * Screen readers get the plain text; the split letters are hidden from them.
 */
export function TypedLine({ text }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ready = false;
    // the first run ends with the caret's blinks; don't cut it short
    const t = setTimeout(() => (ready = true), 2400);
    const again = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ready) return;
      ready = false;
      el.classList.remove("typed--run", "typed--again");
      void el.offsetWidth; // restart the animations
      el.classList.add("typed--again");
      setTimeout(() => (ready = true), 1600);
    };
    el.addEventListener("pointerenter", again);
    return () => {
      clearTimeout(t);
      el.removeEventListener("pointerenter", again);
    };
  }, []);

  const chars = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        ref={ref}
        className="typed typed--run"
        aria-hidden="true"
        style={{ "--n": chars.length } as React.CSSProperties}
      >
        {chars.map((ch, i) => (
          <span key={i} className="typed__ch" style={{ "--i": i } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </>
  );
}
