// Motion tokens from docs/DESIGN.md → "Motion tokens".
export const EASE = {
  inOut: "power2.inOut",
  out: "power3.out",
  in: "power3.in",
} as const;

export const DUR = {
  micro: 0.25,
  ui: 0.6,
  scene: 1,
  reducedFade: 0.3,
} as const;

export const STAGGER = 0.1;

/** Flip card: time each role stays up, and the flip itself. */
export const FLIP = {
  interval: 2.2,
  duration: 0.6,
  firstDelay: 3, // waits for the load entrance to finish
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
