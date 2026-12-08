"use client";

import { useRef } from "react";
import type { Door } from "@/content/doors";
import { COMING_SOON_CARDS, SHOW_MORE_SOON_CARD, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { usePageTransition } from "@/components/providers/PageTransition";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { ProjectCard } from "./ProjectCard";
import { SoonCard } from "./SoonCard";

type Slot =
  | { kind: "project"; project: Project }
  | { kind: "soon"; copy: (typeof site.room)["comingSoon"] | (typeof site.room)["moreSoon"] };

function slotsFor(projects: Project[]): Slot[] {
  if (projects.length === 0) {
    return Array.from({ length: COMING_SOON_CARDS }, () => ({ kind: "soon", copy: site.room.comingSoon }));
  }
  const slots: Slot[] = projects.map((project) => ({ kind: "project", project }));
  if (SHOW_MORE_SOON_CARD) slots.push({ kind: "soon", copy: site.room.moreSoon });
  return slots;
}

/**
 * A project room: /work/[door].
 * Title + a stack of sticky cards; each card that arrives presses the one
 * under it back a little. "Back to the doors" plays the zoom in reverse.
 */
export function Room({ door, projects }: { door: Door; projects: Project[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const { go } = usePageTransition();
  const slots = slotsFor(projects);

  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);

      // Move focus into the new page so screen readers announce the room.
      // (The arrival animation itself is CSS, see room.css: the first card is
      // the LCP element and must not wait for JavaScript.)
      q(".room__title")[0]?.focus({ preventScroll: true });

      if (prefersReducedMotion()) return;

      // ---- sticky stacking: each arriving card presses the previous one back ----
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (min-height: 640px)", () => {
        const cards = q(".room__slot");
        cards.slice(0, -1).forEach((slot, i) => {
          const next = cards[i + 1];
          const card = slot.querySelector(".card");
          const shade = slot.querySelector(".card__shade");
          const stickTop = parseFloat(getComputedStyle(next).top) || 0;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: `top ${stickTop}px`,
                scrub: true,
              },
            })
            .to(card, { scale: 0.92, ease: "none" }, 0)
            .to(shade, { opacity: 0.55, ease: "none" }, 0);
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <main
      ref={rootRef}
      className="room"
      style={{ "--door": `var(--door-${door.order})` } as React.CSSProperties}
    >
      <header className="room__head">
        <p className="room__plate">
          {door.nameplate}
        </p>
        <h1 className="room__title" tabIndex={-1}>
          {door.roomTitle}
        </h1>
        <p className="room__sub">
          {door.roomSubtitle}
        </p>
      </header>

      <ol className="room__stack" aria-label={`${door.roomTitle} projects`}>
        {slots.map((slot, i) => (
          <li
            key={slot.kind === "project" ? slot.project.name : `soon-${i}`}
            className="room__slot"
            style={{ "--i": i } as React.CSSProperties}
          >
            {slot.kind === "project" ? (
              <ProjectCard project={slot.project} priority={i === 0} />
            ) : (
              <SoonCard {...slot.copy} />
            )}
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="room__back"
        onClick={() => go("/", { returnDoor: door.id })}
      >
        {site.room.back}
      </button>
    </main>
  );
}
