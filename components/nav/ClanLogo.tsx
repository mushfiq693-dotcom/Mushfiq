"use client";

import { useEffect, useRef } from "react";
import { AppLink } from "@/lib/app-router";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/motion";

const WORDS = [site.handle, site.clan.name] as const;
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ#%&*+=?";
const FRAMES = 22; // one decode
const FRAME_MS = 32;
const EVERY_MS = 4200; // between automatic swaps

type Props = { onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void };

/**
 * The nav logo: "toji." decodes into "Zen'in Clan" and back, through a burst
 * of random letters.
 * - Hovering or focusing it shows the team name until the pointer or focus
 *   leaves.
 * - On its own it swaps every few seconds, but only near the top of the page,
 *   so it never keeps moving beside text someone is reading.
 * - With reduced motion it never swaps on its own, and hover swaps instantly.
 *
 * The visible letters are hidden from screen readers; the link has one
 * fixed name.
 */
export function ClanLogo({ onClick }: Props) {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const link = el.closest("a");
    if (!link) return;
    const reduced = prefersReducedMotion();

    let shown = 0; // index into WORDS
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let held = false; // hovered or focused

    const paint = (i: number) => {
      el.textContent = WORDS[i];
      el.dataset.word = i === 1 ? "clan" : "handle";
    };

    const show = (i: number) => {
      if (i === shown) return;
      const from: string = WORDS[shown];
      const to: string = WORDS[i];
      shown = i;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (reduced) {
        paint(i);
        return;
      }
      el.dataset.word = "scramble";
      const len = Math.max(from.length, to.length);
      let frame = 0;
      let last = 0;
      const step = (t: number) => {
        if (t - last < FRAME_MS) {
          raf = requestAnimationFrame(step);
          return;
        }
        last = t;
        let out = "";
        for (let c = 0; c < len; c++) {
          // letters settle left to right; each one scrambles before it lands
          const start = (c / len) * FRAMES * 0.4;
          const settle = (c / len) * FRAMES * 0.7 + FRAMES * 0.3;
          if (frame >= settle) out += to[c] ?? "";
          else if (frame > start) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
          else out += from[c] ?? "";
        }
        el.textContent = out;
        if (++frame <= FRAMES) raf = requestAnimationFrame(step);
        else paint(i);
      };
      raf = requestAnimationFrame(step);
    };

    const nearTop = () => window.scrollY < window.innerHeight * 0.6;

    const interval = reduced
      ? undefined
      : setInterval(() => {
          if (held || document.hidden) return;
          // away from the top it rests on the handle
          show(nearTop() ? 1 - shown : 0);
        }, EVERY_MS);

    const hold = () => {
      held = true;
      show(1);
    };
    const release = () => {
      held = false;
      timer = setTimeout(() => show(0), 600);
    };
    const onFocus = () => link.matches(":focus-visible") && hold();

    link.addEventListener("pointerenter", hold);
    link.addEventListener("pointerleave", release);
    link.addEventListener("focus", onFocus);
    link.addEventListener("blur", release);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearInterval(interval);
      link.removeEventListener("pointerenter", hold);
      link.removeEventListener("pointerleave", release);
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", release);
    };
  }, []);

  return (
    <AppLink href="/" className="nav__logo" onClick={onClick} aria-label={site.clan.logoLabel}>
      {/* the longer word, invisible, holds the width so the links never shift */}
      <span className="nav__logo-size" aria-hidden="true">
        {site.clan.name}
      </span>
      <span ref={textRef} className="nav__logo-text" data-word="handle" aria-hidden="true">
        {site.handle}
      </span>
    </AppLink>
  );
}
