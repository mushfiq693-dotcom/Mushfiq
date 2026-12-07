// Projects shown inside each door's room. Source of truth: docs/CONTENT.md → Projects.
//
// To add a project: append an object to `projects` with the right `door`.
// Doors with no projects automatically show COMING_SOON_CARDS placeholder cards.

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
};

/** Placeholder cards rendered for a door that has no projects yet. */
export const COMING_SOON_CARDS = 2;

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
  },
  // Motion Graphics → TODO (rooms show Coming soon cards)
  // Hackathons → TODO (rooms show Coming soon cards)
];

export function getProjectsForDoor(door: DoorId): Project[] {
  return projects.filter((p) => p.door === door);
}
