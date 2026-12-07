"use client";

import { useCallback, useRef, useState } from "react";
import { doors, type DoorId } from "@/content/doors";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { EASE, STAGGER, prefersReducedMotion } from "@/lib/motion";
import { Door } from "./Door";

/**
 * Beat 2: "Pick a door." Four arched CSS-3D doors on a floor, each under a
 * spotlight. They rise in (scrubbed) as the section scrolls up. Hover,
 * keyboard focus or a tap cracks a door open with light spilling out and
 * shows its services panel. Click-to-enter is Phase 4.
 */
export function DoorsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  // The one open door, from hover, keyboard focus or a tap.
  const [active, setActive] = useState<DoorId | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);
      const rises = q(".door__rise");
      const heading = q(".doors__heading");

      if (prefersReducedMotion()) {
        gsap.from([heading, ...rises], {
          opacity: 0,
          duration: 0.3,
          stagger: 0.05,
          scrollTrigger: { trigger: rootRef.current, start: "top 70%", once: true },
        });
        return;
      }

      gsap
        .timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top 80%", end: "top 10%", scrub: 1 },
        })
        .from(heading, { y: 48, opacity: 0, duration: 0.5, ease: EASE.out }, 0)
        .from(
          rises,
          {
            y: 160,
            rotateX: 24,
            opacity: 0,
            transformOrigin: "50% 100%",
            duration: 0.8,
            stagger: STAGGER + 0.02, // 0.12
            ease: EASE.out,
          },
          0.2,
        );
    },
    { scope: rootRef },
  );

  // ← / → move between doors (and scroll the carousel on mobile).
  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const buttons = Array.from(rowRef.current?.querySelectorAll<HTMLButtonElement>(".door__leaf") ?? []);
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i === -1) return;
    e.preventDefault();
    const next = buttons[(i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.scrollIntoView({ block: "nearest", inline: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  return (
    <section id="doors" ref={rootRef} className="doors" aria-labelledby="doors-title">
      <h2 id="doors-title" className="doors__heading">
        {site.doorsHeading}
      </h2>

      <div className="doors__stage">
        <ul ref={rowRef} className="doors__row" data-active={active !== null} onKeyDown={onKeyDown}>
          {doors.map((d, i) => (
            <Door
              key={d.id}
              door={d}
              panelSide={i < doors.length / 2 ? "right" : "left"}
              open={active === d.id}
              onOpen={() => setActive(d.id)}
              onClose={() => setActive((a) => (a === d.id ? null : a))}
              onTap={() => setActive((a) => (a === d.id ? null : d.id))}
            />
          ))}
        </ul>
        <div className="doors__floor" aria-hidden="true" />
      </div>
    </section>
  );
}
