"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { DoorId } from "@/content/doors";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useJumpTo, useScrollTo } from "./SmoothScroll";

type GoOptions = {
  /** seconds to fade to dark (default 0.35; 0.3 with reduced motion) */
  fade?: number;
  /** seconds to hold on black before navigating (default 0.15) */
  hold?: number;
  /** coming back from a room: the doors section plays the reverse zoom */
  returnDoor?: DoorId;
};

type Ctx = {
  /** fade to dark, navigate, fade back in on arrival */
  go: (href: string, opts?: GoOptions) => void;
  /** fade the overlay out (resolves when done) */
  reveal: (duration?: number) => Promise<void>;
  /** the doors section claims a pending "back to the doors" return */
  takeReturn: () => DoorId | null;
};

const PageTransitionContext = createContext<Ctx>({
  go: () => {},
  reveal: async () => {},
  takeReturn: () => null,
});

export const usePageTransition = () => useContext(PageTransitionContext);

type Flight = { path: string; hash?: string; returnDoor?: DoorId; claimed?: boolean };

/**
 * Route transitions through a persistent full-screen dark overlay
 * (the "screen goes dark" moment between the doors and a room).
 * The door zoom itself lives in DoorsSection; this handles the cut.
 */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const scrollTo = useScrollTo();
  const jumpTo = useJumpTo();
  const overlayRef = useRef<HTMLDivElement>(null);
  const flight = useRef<Flight | null>(null);

  const go = useCallback(
    (href: string, opts: GoOptions = {}) => {
      const [rawPath, rawHash] = href.split("#");
      const path = rawPath || "/";
      const hash = rawHash ? `#${rawHash}` : undefined;

      // Same page: just scroll.
      if (path === pathname && !opts.returnDoor) {
        scrollTo(hash ?? 0);
        return;
      }
      if (flight.current) return; // already navigating

      flight.current = { path, hash, returnDoor: opts.returnDoor };
      const overlay = overlayRef.current!;
      overlay.style.pointerEvents = "auto";
      gsap.to(overlay, {
        opacity: 1,
        duration: prefersReducedMotion() ? 0.3 : (opts.fade ?? 0.35),
        ease: "power2.in",
        overwrite: true,
        onComplete: () => {
          gsap.delayedCall(opts.hold ?? 0.15, () => router.push(path, { scroll: false }));
        },
      });
    },
    [pathname, router, scrollTo],
  );

  const reveal = useCallback(
    (duration = 0.5) =>
      new Promise<void>((resolve) => {
        const overlay = overlayRef.current!;
        gsap.to(overlay, {
          opacity: 0,
          duration: prefersReducedMotion() ? 0.3 : duration,
          ease: "power2.out",
          overwrite: true,
          onComplete: () => {
            overlay.style.pointerEvents = "none";
            resolve();
          },
        });
      }),
    [],
  );

  const takeReturn = useCallback(() => {
    const f = flight.current;
    if (!f?.returnDoor || f.claimed) return null;
    f.claimed = true;
    return f.returnDoor;
  }, []);

  // Arrival. Children's layout effects run first, so DoorsSection has
  // already claimed a return (and will reveal itself) by the time this runs.
  useLayoutEffect(() => {
    const f = flight.current;
    if (!f || f.path !== pathname) return;
    flight.current = null;
    if (f.claimed) return;
    jumpTo(f.hash ?? 0);
    reveal();
  }, [pathname, jumpTo, reveal]);

  const value = useMemo(() => ({ go, reveal, takeReturn }), [go, reveal, takeReturn]);

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      <div ref={overlayRef} className="page-overlay" aria-hidden="true" />
    </PageTransitionContext.Provider>
  );
}
