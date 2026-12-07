"use client";

import { useRef } from "react";
import type { Door } from "@/content/doors";
import { COMING_SOON_CARDS, SHOW_MORE_SOON_CARD, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { usePageTransition } from "@/components/providers/PageTransition";
import { gsap, useGSAP } from "@/lib/gsap";
import { DUR, EASE, STAGGER, prefersReducedMotion } from "@/lib/motion";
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
      const reduced = prefersReducedMotion();

      // ---- arrival ----
      // Move focus into the new page so screen readers announce the room.
      q(".room__title")[0]?.focus({ preventScroll: true });

      // select by class, not [data-enter]: StrictMode runs this twice in dev
      const enter = q(".room__plate, .room__title, .room__sub, .room__slot:first-child");
      enter.forEach((el) => el.removeAttribute("data-enter"));
      if (reduced) {
        gsap.fromTo(enter, { opacity: 0 }, { opacity: 1, duration: DUR.reducedFade, stagger: 0.04 });
      } else {
        gsap.fromTo(
          enter,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: DUR.scene, ease: EASE.out, stagger: STAGGER, delay: 0.15 },
        );
      }

      // ---- sticky stacking: each arriving card presses the previous one back ----
      if (reduced) return;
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
        <p className="room__plate" data-enter="">
          {door.nameplate}
        </p>
        <h1 className="room__title" data-enter="" tabIndex={-1}>
          {door.roomTitle}
        </h1>
        <p className="room__sub" data-enter="">
          {door.roomSubtitle}
        </p>
      </header>

      <ol className="room__stack" aria-label={`${door.roomTitle} projects`}>
        {slots.map((slot, i) => (
          <li
            key={slot.kind === "project" ? slot.project.name : `soon-${i}`}
            className="room__slot"
            style={{ "--i": i } as React.CSSProperties}
            {...(i === 0 ? { "data-enter": "" } : {})}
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
