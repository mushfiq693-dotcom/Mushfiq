"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { doors, type DoorId } from "@/content/doors";
import { ARTIFACT } from "@/lib/app-router";
import { site } from "@/content/site";
import { usePageTransition } from "@/components/providers/PageTransition";
import { useJumpTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { EASE, STAGGER, prefersReducedMotion } from "@/lib/motion";
import { Door } from "./Door";

const ZOOM = 8;
const roomHref = (id: DoorId) => `/work/${id}`;
/** Mobile and reduced motion get a plain fade instead of the camera fly-in. */
const simpleTransition = () => prefersReducedMotion() || window.matchMedia("(max-width: 767px)").matches;

/**
 * Beat 2 + 3: "Pick a door."
 * - Four CSS-3D doors rise in (scrubbed) as the section scrolls up.
 * - Hover / keyboard focus / tap cracks a door open with its services panel.
 * - Click (or Enter, or a second tap) enters: the door swings fully open,
 *   the camera flies into the doorway, the screen goes dark and the room
 *   page opens. Coming back plays the same thing in reverse.
 */
export function DoorsSection() {
  const router = useRouter();
  const { go, reveal, takeReturn } = usePageTransition();
  const jumpTo = useJumpTo();

  const rootRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const returning = useRef<DoorId | null>(null);

  // The one open door, from hover, keyboard focus or a tap.
  const [active, setActive] = useState<DoorId | null>(null);

  // Coming back from a room? Claim it and jump here BEFORE the scroll
  // animations below are created, so they start in their finished state.
  useLayoutEffect(() => {
    const id = takeReturn();
    if (!id) return;
    returning.current = id;
    jumpTo("#doors");
  }, [takeReturn, jumpTo]);

  // Rooms are tiny static pages: fetch them early so entering is instant.
  useEffect(() => {
    if (ARTIFACT) return; // one document: nothing to fetch
    doors.forEach((d) => router.prefetch(roomHref(d.id)));
  }, [router]);

  /** Elements involved in the zoom for one door. */
  const parts = useCallback((id: DoorId) => {
    const root = rootRef.current!;
    const door = root.querySelector<HTMLElement>(`.door[data-door="${id}"]`)!;
    return {
      root,
      stage: stageRef.current!,
      door,
      frame: door.querySelector<HTMLElement>(".door__frame")!,
      leaf: door.querySelector<HTMLElement>(".door__leaf")!,
      dark: door.querySelector<HTMLElement>(".door__dark")!,
      panel: door.querySelector<HTMLElement>(".door__panel")!,
      others: Array.from(root.querySelectorAll<HTMLElement>(".door")).filter((d) => d !== door),
      // the zoom fades the wrapper; the scroll entrance animates the h2 itself
      heading: root.querySelector<HTMLElement>(".doors__head")!,
    };
  }, []);

  /**
   * Point the "camera" at a doorway: scale the stage around the doorway's
   * centre, and return the shift that brings that centre to the middle of
   * the screen. Measured at scale 1.
   */
  const aimCamera = (stage: HTMLElement, frame: HTMLElement) => {
    const s = stage.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    const cx = f.left + f.width / 2;
    const cy = f.top + f.height * 0.55;
    gsap.set(stage, { transformOrigin: `${cx - s.left}px ${cy - s.top}px` });
    return { x: window.innerWidth / 2 - cx, y: window.innerHeight / 2 - cy };
  };

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);
      const rises = q(".door__rise");
      const heading = q(".doors__heading");

      // ---- scroll entrance ----
      if (prefersReducedMotion()) {
        if (!returning.current) {
          gsap.from([heading, ...rises], {
            opacity: 0,
            duration: 0.3,
            stagger: 0.05,
            scrollTrigger: { trigger: rootRef.current, start: "top 70%", once: true },
          });
        }
      } else {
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
      }

      // ---- back from a room: reverse fly-out ----
      // (returning stays set until the fly-out finishes: in dev, StrictMode
      // reverts this context and runs it again straight away.)
      const id = returning.current;
      if (!id) return;

      if (simpleTransition()) {
        reveal().then(() => (returning.current = null));
        return;
      }

      const p = parts(id);
      busy.current = true;
      p.root.dataset.entering = "true";
      const shift = aimCamera(p.stage, p.frame);
      gsap.set(p.stage, { scale: ZOOM, ...shift });
      gsap.set(p.leaf, { rotateY: -95 });
      gsap.set(p.dark, { opacity: 1 });
      gsap.set([...p.others, p.heading, p.panel], { opacity: 0 });

      reveal(0.35);
      gsap
        .timeline({
          delay: 0.1,
          onComplete: () => {
            gsap.set(p.stage, { clearProps: "transform,transformOrigin" });
            gsap.set(p.leaf, { clearProps: "transform" });
            gsap.set([p.dark, p.panel, p.heading, ...p.others], { clearProps: "opacity" });
            delete p.root.dataset.entering;
            busy.current = false;
            returning.current = null;
            // keyboard users land back on the door they came out of
            p.leaf.focus({ preventScroll: true });
          },
        })
        .to(p.dark, { opacity: 0, duration: 0.6 }, 0)
        .to(p.stage, { scale: 1, x: 0, y: 0, duration: 0.9, ease: EASE.out }, 0)
        .to(p.others, { opacity: 1, duration: 0.5 }, 0.45)
        .to(p.heading, { opacity: 1, duration: 0.4 }, 0.55)
        .to(p.leaf, { rotateY: 0, duration: 0.6, ease: EASE.inOut }, 0.5);
    },
    { scope: rootRef },
  );

  const enter = contextSafe((id: DoorId) => {
    if (busy.current) return;
    busy.current = true;

    if (simpleTransition()) {
      go(roomHref(id));
      return;
    }

    setActive(id);
    const p = parts(id);
    p.root.dataset.entering = "true"; // CSS transitions off while GSAP drives
    const shift = aimCamera(p.stage, p.frame);

    const swing = 0.6;
    const zoomAt = 0.45;
    const zoom = 0.9;
    gsap
      .timeline()
      // 1. the door swings fully open
      .to(p.leaf, { rotateY: -95, duration: swing, ease: EASE.inOut }, 0)
      .to(p.panel, { opacity: 0, duration: 0.2 }, 0)
      .to([...p.others, p.heading], { opacity: 0, duration: 0.5 }, 0.2)
      // 2. the camera flies into the doorway (warm light, then dark)
      .to(p.stage, { scale: ZOOM, ...shift, duration: zoom, ease: EASE.in }, zoomAt)
      .to(p.dark, { opacity: 1, duration: 0.5, ease: "power1.in" }, zoomAt + 0.35)
      // 3. dark, hold, 4. the room opens (overlay fade overlaps the zoom's end)
      .add(() => go(roomHref(id), { fade: 0.3, hold: 0.15 }), zoomAt + zoom - 0.3);
  });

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
      <div className="doors__head">
        <h2 id="doors-title" className="doors__heading">
          {site.doorsHeading}
        </h2>
      </div>

      <div className="doors__stage" ref={stageRef}>
        <ul ref={rowRef} className="doors__row" data-active={active !== null} onKeyDown={onKeyDown}>
          {doors.map((d, i) => (
            <Door
              key={d.id}
              door={d}
              panelSide={i < doors.length / 2 ? "right" : "left"}
              open={active === d.id}
              onOpen={() => !busy.current && setActive(d.id)}
              onClose={() => !busy.current && setActive((a) => (a === d.id ? null : a))}
              onTap={() => setActive((a) => (a === d.id ? null : d.id))}
              onEnter={() => enter(d.id)}
            />
          ))}
        </ul>
        <div className="doors__floor" aria-hidden="true" />
      </div>
    </section>
  );
}
