// The reels on the helix in the Motion Graphics room (/work/motion).
//
// To add a reel: put its files in /public/motion/ and append an object here.
// The helix grows by itself: one card per still, plus one playing card per reel.
// The first two reels play side by side at the start; the rest are spread along it.
//
//   src     full video for the player (1080p, with sound)
//   loop    small silent copy that plays on the helix (540p is plenty)
//   poster  a still of the same shape, shown until the video plays
//   frames  8 to 16 square stills, 540×540 WebP
//
// The helix is made of squares: a widescreen reel plays letterboxed on its
// card, and its stills are cropped by hand so no words are cut. The player
// keeps each reel's real shape.

export type Reel = {
  id: string;
  title: string;
  /** one short line under the title */
  meta: string;
  src: string;
  loop: string;
  poster: string;
  width: number;
  height: number;
  /** false → the player says the reel is silent */
  sound: boolean;
  frames: string[];
};

/** "/motion/one-01.webp" … "/motion/one-16.webp" */
const stills = (name: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/motion/${name}-${String(i + 1).padStart(2, "0")}.webp`);

export const reels: Reel[] = [
  {
    id: "multi-skill",
    title: "Multi-skill intro reel",
    meta: "52 s · 1080×1080 · 2026",
    src: "/motion/reel-one.mp4",
    loop: "/motion/reel-one-loop.mp4",
    poster: "/motion/reel-one-poster.webp",
    width: 1080,
    height: 1080,
    sound: true,
    // not the first: it is the opening of the reel itself, playing right beside it
    frames: stills("one", 16).slice(1),
  },
  {
    id: "fiverr",
    title: "Fiverr intro",
    meta: "49 s · 1920×1080 · 2026",
    src: "/motion/fiverr.mp4",
    loop: "/motion/fiverr-loop.mp4",
    poster: "/motion/fiverr-poster.webp",
    width: 1920,
    height: 1080,
    sound: true,
    frames: stills("fiverr", 9),
  },
  {
    id: "circle",
    title: "Circle concept promo",
    meta: "25 s · 1920×1080 · 2026",
    src: "/motion/circle.mp4",
    loop: "/motion/circle-loop.mp4",
    poster: "/motion/circle-poster.webp",
    width: 1920,
    height: 1080,
    sound: true,
    frames: stills("circle", 8),
  },
  {
    id: "motion-designer",
    title: "Motion designer intro reel",
    meta: "31 s · 1080×1080 · 2026",
    // TODO: only a silent 540p copy exists here. Drop the 1080p export in as
    // /motion/reel-two-full.mp4, point src at it and set sound to true.
    src: "/motion/reel-two.mp4",
    loop: "/motion/reel-two.mp4",
    poster: "/motion/reel-two-poster.webp",
    width: 1080,
    height: 1080,
    sound: false,
    frames: stills("two", 12),
  },
];

/** The room's own words. */
export const motionCopy = {
  byline: "Mushfiqur Rahman — motion",
  title: "Motion",
  titleAccent: "frame by frame.",
  play: "Play",
  hint: "Scroll or drag to wind the helix",
  from: (n: number) => `frames from ${n} ${n === 1 ? "reel" : "reels"}`,
  close: "Close",
  silent: "no sound",
};
