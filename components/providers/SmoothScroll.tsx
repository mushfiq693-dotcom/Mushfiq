"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type ScrollTo = (target: string | HTMLElement | number) => void;

const ScrollContext = createContext<ScrollTo>(() => {});

/** Smooth-scroll to a section id ("#doors"), element or y. Respects reduced motion. */
export function useScrollTo(): ScrollTo {
  return useContext(ScrollContext);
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

  const scrollTo = useCallback<ScrollTo>((target) => {
    const el =
      typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (el === null) return;

    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
    const lenis = lenisRef.current;

    if (lenis) {
      lenis.scrollTo(el, { offset: typeof el === "number" ? 0 : -navH, duration: 1.2 });
      return;
    }
    const y = typeof el === "number" ? el : el.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  return <ScrollContext.Provider value={scrollTo}>{children}</ScrollContext.Provider>;
}
