// Projects shown inside each door's room. Source of truth: docs/CONTENT.md → Projects.
//
// To add a project: append an object to `projects` with the right `door`.
// Doors with no projects automatically show COMING_SOON_CARDS placeholder cards.
// Images go in /public/projects/. For `mockup: "monitor"` the screenshot
// auto-scrolls inside the screen, so a tall full-page capture works best.
// For `mockup: "phone"`, list each screen (390×844-ish) in `screens`.

import type { DoorId } from "./doors";

export type MockupType = "monitor" | "phone" | "video";

export type Project = {
  door: DoorId;
  /** small mono label, e.g. "WEBSITE BUILD · LIVE" */
  label: string;
  name: string;
  subtitle: string;
  description: string;
  tags: string[];
  /** null = TODO → render a disabled "Link coming soon" button */
  link: string | null;
  /** path under /public, e.g. "/projects/algohub.png" */
  screenshot: string;
  screenshotAlt: string;
  mockup: MockupType;
  /** phone mockups: one image per phone (shown fanned out, up to 3) */
  screens?: { src: string; alt: string }[];
};

/** Placeholder cards rendered for a door that has no projects yet. */
export const COMING_SOON_CARDS = 2;

/** Doors that DO have projects get one "more on the way" card at the end. Set false to hide it. */
export const SHOW_MORE_SOON_CARD = true;

export const projects: Project[] = [
  {
    door: "web-dev",
    label: "WEBSITE BUILD · LIVE",
    name: "AlgoHub",
    subtitle: "Interactive DSA learning & visualization platform",
    description:
      "An interactive textbook for data structures and algorithms. Watch sorting and data structures move step by step, trace C++ line by line with a call-stack debugger, then test yourself with quizzes and Bug Hunt challenges, with every step explained in English and Bangla (“বাংলায় বুঝি”).",
    tags: ["Next.js 15", "TypeScript", "Supabase", "Framer Motion", "Bangla + English"],
    link: "https://algoohub.vercel.app",
    screenshot: "/projects/algohub.png",
    screenshotAlt:
      "AlgoHub landing page: serif headline “Don't just memorize DSA codes.” with a bubble-sort bar chart figure",
    mockup: "monitor",
  },
  {
    door: "app-dev",
    label: "MOBILE APP · IN BETA",
    name: "Circle",
    subtitle: "Private friend circles, live location & hangouts",
    description:
      "A private app for friend groups: create circles, share your live location only when you choose to, and plan hangouts together. Android-first, with a matching PWA so iPhone friends can join too.",
    tags: ["Android", "PWA", "Real-time", "Location", "Playful UI"],
    link: null, // TODO
    screenshot: "/projects/circle.png",
    screenshotAlt:
      "Three Circle app screens: home with ticket-stub circle cards, a circle's member list, and a profile with a Circle Pass",
    mockup: "phone",
    screens: [
      { src: "/projects/circle-home.png", alt: "Circle home screen with ticket-stub cards for DU Squad, Dorm Fam and Study Crew" },
      { src: "/projects/circle-detail.png", alt: "Circle detail screen for DU Squad with its member list and invite button" },
      { src: "/projects/circle-profile.png", alt: "Circle profile screen with a Circle Pass and appearance settings" },
    ],
  },
  // Motion Graphics → TODO (rooms show Coming soon cards)
  // Hackathons → TODO (rooms show Coming soon cards)
];

export function getProjectsForDoor(door: DoorId): Project[] {
  return projects.filter((p) => p.door === door);
}
