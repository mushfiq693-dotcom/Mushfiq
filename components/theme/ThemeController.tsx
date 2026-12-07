"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DUR, EASE, prefersReducedMotion } from "@/lib/motion";
import { readStoredTheme, storeTheme, type Theme } from "@/lib/theme";

type ThemeCtx = {
  /** what is on screen right now (dark once --tp >= 0.5) */
  theme: Theme;
  /** true once the visitor has chosen a theme with the pull-cord */
  manual: boolean;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeCtx>({ theme: "light", manual: false, toggle: () => {} });

export const useTheme = () => useContext(ThemeContext);

/** The hero: scrolling past it turns the lights off (auto mode). */
const SCRUB_TRIGGER_ID = "home";

/**
 * Owns the theme. Everything is driven by ONE CSS variable on <html>:
 * --tp (0 = light, 1 = dark); the colour tokens in globals.css mix by it.
 *
 * - auto (no saved choice): --tp is scrubbed by scroll as the hero leaves
 *   the screen. Reduced motion: a 0.3 s fade at the same point instead.
 * - manual (pull-cord): the choice is applied site-wide, saved to
 *   localStorage, and the scroll scrub is switched off.
 */
export function ThemeController({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("light");
  const [manual, setManual] = useState<boolean | null>(null); // null until storage is read
  const themeRef = useRef<Theme>("light");
  const autoRef = useRef<{ kill: () => void } | null>(null);

  const mark = useCallback((t: Theme) => {
    if (themeRef.current === t) return;
    themeRef.current = t;
    document.documentElement.setAttribute("data-theme", t);
    setTheme(t);
  }, []);

  const fadeTo = useCallback(
    (t: Theme, duration: number) => {
      gsap.to(document.documentElement, {
        "--tp": t === "dark" ? 1 : 0,
        duration,
        ease: EASE.inOut,
        overwrite: "auto",
      });
      mark(t);
    },
    [mark],
  );

  // Read the saved choice once (the boot script has already painted it).
  useEffect(() => {
    const stored = readStoredTheme();
    if (stored) {
      themeRef.current = stored;
      setTheme(stored);
    }
    setManual(stored !== null);
  }, []);

  // Auto mode: scroll drives the lights.
  useEffect(() => {
    if (manual !== false) return;
    const root = document.documentElement;
    const trigger = document.getElementById(SCRUB_TRIGGER_ID);

    if (!trigger) {
      // Pages without a hero are dark rooms.
      gsap.set(root, { "--tp": 1 });
      mark("dark");
      return;
    }

    if (prefersReducedMotion()) {
      const st = ScrollTrigger.create({
        trigger,
        start: "55% top",
        end: "max",
        onEnter: () => fadeTo("dark", DUR.reducedFade),
        onLeaveBack: () => fadeTo("light", DUR.reducedFade),
      });
      if (st.isActive) fadeTo("dark", 0);
      autoRef.current = st;
    } else {
      const tween = gsap.fromTo(
        root,
        { "--tp": 0 },
        {
          "--tp": 1,
          // S-curve: the room dims slowly, then passes through the mid-tones
          // fast (where no text colour reads well), then settles into dark.
          ease: "power3.inOut",
          scrollTrigger: { trigger, start: "20% top", end: "85% top", scrub: 1 },
          // Read --tp back rather than `tween.progress()`: fromTo renders its
          // first frame (and fires onUpdate) before `tween` is assigned.
          onUpdate: () => mark(Number(gsap.getProperty(root, "--tp")) >= 0.5 ? "dark" : "light"),
        },
      );
      autoRef.current = tween;
    }

    return () => {
      autoRef.current?.kill();
      autoRef.current = null;
    };
  }, [manual, pathname, mark, fadeTo]);

  const toggle = useCallback(() => {
    const next: Theme = themeRef.current === "dark" ? "light" : "dark";
    autoRef.current?.kill(); // freeze the scrub where it is, then tween from there
    autoRef.current = null;
    storeTheme(next);
    setManual(true);
    fadeTo(next, prefersReducedMotion() ? DUR.reducedFade : DUR.ui);
  }, [fadeTo]);

  const value = useMemo(() => ({ theme, manual: manual === true, toggle }), [theme, manual, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
