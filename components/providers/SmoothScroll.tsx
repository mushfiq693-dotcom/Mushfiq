"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type Target = string | HTMLElement | number;
type ScrollCtx = {
  /** smooth scroll (respects reduced motion) */
  scrollTo: (target: Target) => void;
  /** instant jump, e.g. on arrival after a page transition */
  jumpTo: (target: Target) => void;
  /** freeze page scrolling (e.g. while a modal is open) */
  lockScroll: (locked: boolean) => void;
};

const ScrollContext = createContext<ScrollCtx>({ scrollTo: () => {}, jumpTo: () => {}, lockScroll: () => {} });

/** Smooth-scroll to a section id ("#doors"), element or y. */
export const useScrollTo = () => useContext(ScrollContext).scrollTo;
/** Jump instantly to a section id, element or y. */
export const useJumpTo = () => useContext(ScrollContext).jumpTo;
/** Freeze / unfreeze page scrolling. */
export const useLockScroll = () => useContext(ScrollContext).lockScroll;

function resolveY(target: Target): number | null {
  if (typeof target === "number") return target;
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return null;
  // Sections that handle the nav themselves (pinned scenes) opt out of the offset.
  const navH = el.hasAttribute("data-scroll-flush")
    ? 0
    : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
  return el.getBoundingClientRect().top + window.scrollY - navH;
}

/**
 * The ONE place Lenis and ScrollTrigger are set up.
 * Lenis is driven by GSAP's ticker so scroll-linked tweens and smooth
 * scrolling share a single rAF loop. With reduced motion, Lenis is skipped
 * and the browser's native scroll is used.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ lerp: 0.1, anchors: false });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: Target) => {
    const y = resolveY(target);
    if (y === null) return;
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  const jumpTo = useCallback((target: Target) => {
    const y = resolveY(target);
    if (y === null) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.resize(); // the page just changed; don't clamp to the old height
      lenis.scrollTo(y, { immediate: true, force: true });
    } else {
      window.scrollTo(0, y);
    }
    ScrollTrigger.update();
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    document.documentElement.classList.toggle("scroll-locked", locked);
    if (locked) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, []);

  const value = useMemo(() => ({ scrollTo, jumpTo, lockScroll }), [scrollTo, jumpTo, lockScroll]);
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
