"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { site } from "@/content/site";
import { useLockScroll } from "@/components/providers/SmoothScroll";
import { gsap } from "@/lib/gsap";
import { DUR, prefersReducedMotion } from "@/lib/motion";

type Props = { open: boolean; onClose: () => void };

/**
 * "My ability card": an easter-egg character card, opened from the hero
 * sticker. A native <dialog> (focus trap, Esc, inert page). It deals in
 * with a turn, and tilts toward the pointer like a card in your hand.
 */
export function AbilityCard({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null); // deal in / out
  const cardRef = useRef<HTMLDivElement>(null); // pointer tilt
  const closing = useRef(false);
  const lockScroll = useLockScroll();
  const a = site.abilityCard;
  const ui = site.abilityCardUi;

  // open → show + deal in
  useEffect(() => {
    const dialog = dialogRef.current!;
    const card = stageRef.current!;
    if (!open || dialog.open) return;
    closing.current = false;
    dialog.showModal();
    lockScroll(true);
    gsap.killTweensOf([dialog, card]);
    if (prefersReducedMotion()) {
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: DUR.reducedFade });
      return;
    }
    gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
    gsap.fromTo(
      card,
      { y: 60, rotateY: -70, rotateZ: -6, scale: 0.9 },
      { y: 0, rotateY: 0, rotateZ: 0, scale: 1, duration: 0.8, ease: "back.out(1.4)" },
    );
  }, [open, lockScroll]);

  // animate out, then close (returns focus to the sticker)
  const requestClose = useCallback(() => {
    const dialog = dialogRef.current!;
    if (closing.current || !dialog.open) return;
    closing.current = true;
    const done = () => {
      dialog.close();
      lockScroll(false);
      onClose();
    };
    if (prefersReducedMotion()) {
      gsap.to(dialog, { opacity: 0, duration: DUR.reducedFade, onComplete: done });
      return;
    }
    gsap.to(stageRef.current, { y: 40, rotateY: 50, scale: 0.92, duration: 0.35, ease: "power2.in" });
    gsap.to(dialog, { opacity: 0, duration: 0.35, delay: 0.05, onComplete: done });
  }, [lockScroll, onClose]);

  // never leave the page locked if this unmounts while open
  useEffect(() => () => lockScroll(false), [lockScroll]);

  // tilt toward the pointer (mouse / pen only)
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || prefersReducedMotion() || closing.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(e.currentTarget, { rotateY: x * 14, rotateX: -y * 12, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    e.currentTarget.style.setProperty("--sheen-x", `${(x + 0.5) * 100}%`);
    e.currentTarget.style.setProperty("--sheen-y", `${(y + 0.5) * 100}%`);
  };
  const onPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (closing.current) return;
    gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.6, ease: "power2.out", overwrite: "auto" });
  };

  return (
    <dialog
      ref={dialogRef}
      className="ability"
      aria-labelledby="ability-name"
      onCancel={(e) => {
        e.preventDefault(); // Esc: animate out instead of closing instantly
        requestClose();
      }}
      onClick={(e) => e.target === e.currentTarget && requestClose()} // backdrop
    >
      <div ref={stageRef} className="ability__stage">
        <div ref={cardRef} className="ability__card" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          <span className="ability__sheen" aria-hidden="true" />

          <header className="ability__top">
            <p className="ability__kind">{ui.title}</p>
            <p className="ability__level">
              <span className="sr-only">{ui.levelLabel}: </span>
              {a.level}
            </p>
          </header>

          <div className="ability__portrait">
            <span className="ability__light" aria-hidden="true" />
            <Image src="/images/toji-color.webp" alt={ui.photoAlt} width={713} height={1006} sizes="220px" />
          </div>

          <div className="ability__plate">
            <h2 id="ability-name" className="ability__name">
              {site.fullName}
            </h2>
            <p className="ability__class">
              <span className="sr-only">{ui.classLabel}: </span>
              {a.class} · <span aria-hidden="true">{site.handle}</span>
            </p>
          </div>

          <dl className="ability__stats">
            <div>
              <dt>{ui.languagesLabel}</dt>
              <dd>
                <ul className="ability__chips">
                  {a.languages.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>{ui.stackLabel}</dt>
              <dd>
                <ul className="ability__chips">
                  {a.stack.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>{ui.sideQuestsLabel}</dt>
              <dd>{a.sideQuests.join(" · ")}</dd>
            </div>
          </dl>

          <div className="ability__move">
            <p className="ability__move-label">{ui.specialMoveLabel}</p>
            <p className="ability__move-text">{a.specialMove}</p>
          </div>
        </div>

        <button type="button" className="ability__close" onClick={requestClose} aria-label={ui.close}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </dialog>
  );
}
