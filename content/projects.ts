// Projects shown inside each door's room. Source of truth: docs/CONTENT.md → Projects.
//
// To add a project: append an object to `projects` with the right `door`.
// Doors with no projects automatically show COMING_SOON_CARDS placeholder cards.
// Images go in /public/projects/. For `mockup: "monitor"` the screenshot
// auto-scrolls inside the screen, so a tall full-page capture works best.
// For `mockup: "phone"`, list each screen (390×844-ish) in `screens`.
// For `mockup: "prints"` (real photos, e.g. hackathons), list them in `prints`
// (first one lands on top; up to 3) and give the size of each file.

import type { DoorId } from "./doors";

export type MockupType = "monitor" | "phone" | "video" | "prints";

/** A real photo shown as an instant print; it opens full size when clicked. */
export type Print = {
  src: string;
  alt: string;
  /** written under the photo, and shown in the full-size view */
  caption: string;
  width: number;
  height: number;
};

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
  /** path under /public, e.g. "/projects/algohub.webp" */
  screenshot: string;
  screenshotAlt: string;
  mockup: MockupType;
  /** phone mockups: one image per phone (shown fanned out, up to 3) */
  screens?: { src: string; alt: string }[];
  /** prints mockup: the photos, first one on top */
  prints?: Print[];
  /** prints mockup: a brass seal stamped onto the photos (decorative: say the
   *  same thing in the label or description) */
  seal?: { ring: string; center: string };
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
    screenshot: "/projects/algohub.webp",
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
    screenshot: "/projects/circle.webp",
    screenshotAlt:
      "Three Circle app screens: home with ticket-stub circle cards, a circle's member list, and a profile with a Circle Pass",
    mockup: "phone",
    screens: [
      { src: "/projects/circle-home.webp", alt: "Circle home screen with ticket-stub cards for DU Squad, Dorm Fam and Study Crew" },
      { src: "/projects/circle-detail.webp", alt: "Circle detail screen for DU Squad with its member list and invite button" },
      { src: "/projects/circle-profile.webp", alt: "Circle profile screen with a Circle Pass and appearance settings" },
    ],
  },
  // Motion Graphics has its own room: its reels live in content/reels.ts

  // ---- Hackathons (photos in /public/hackathons/, metadata stripped) ----
  {
    door: "hackathons",
    label: "HACKATHON · 1ST RUNNER UP",
    name: "PSTU IT Carnival 2026",
    subtitle: "HelpGuru, built with Team Zen'in Clan",
    description:
      "The hackathon at Patuakhali Science and Technology University's IT Carnival. We built HelpGuru, an emergency response and resource platform with a live dispatcher map, an AI decision engine and real-time updates, and finished 1st runner up with a 20,000 BDT prize.",
    tags: ["Emergency response", "Live map", "AI decision engine", "Real-time"],
    link: null,
    screenshot: "/hackathons/pstu-runner-up.jpg",
    screenshotAlt: "Mushfiq holding the PSTU IT Carnival 2026 hackathon 1st runner up board",
    mockup: "prints",
    prints: [
      {
        src: "/hackathons/pstu-runner-up.jpg",
        alt: "Mushfiq at the prize-giving ceremony, holding a board that reads Hackathon 1st Runner Up, Team Zenin_Clan, prize money 20,000 BDT",
        caption: "1st runner up, prize-giving day",
        width: 1050,
        height: 1400,
      },
      {
        src: "/hackathons/pstu-certificate.jpg",
        alt: "PSTU IT Carnival 2026 certificate of participation in the hackathon for Kazi Mushfiqur Rahman, next to a Zenin_Clan team card",
        caption: "Hackathon certificate",
        width: 1289,
        height: 1400,
      },
    ],
    seal: { ring: "1st runner up · PSTU IT Carnival 2026 ·", center: "৳20K" },
  },
  {
    door: "hackathons",
    label: "HACKATHON · GLOBAL",
    name: "NASA Space Apps Challenge 2026",
    subtitle: "FireChronicle: one record of satellite fires",
    description:
      "NASA's global hackathon. FireChronicle harmonizes MODIS and VIIRS satellite fire hot-spots into one consistent record, starting with Bangladesh. It earned me the Galactic Problem Solver certificate.",
    tags: ["NASA open data", "MODIS", "VIIRS", "Data harmonization"],
    link: null,
    screenshot: "/hackathons/nasa-certificate.jpg",
    screenshotAlt: "NASA Space Apps Challenge 2026 Galactic Problem Solver certificate",
    mockup: "prints",
    prints: [
      {
        src: "/hackathons/nasa-certificate.jpg",
        alt: "NASA Space Apps Challenge 2026 certificate: Galactic Problem Solver, presented to Kazi Mushfiqur Rahman for outstanding participation",
        caption: "Galactic Problem Solver",
        width: 1056,
        height: 816,
      },
    ],
    seal: { ring: "Galactic problem solver · Space Apps 2026 ·", center: "2026" },
  },
  {
    door: "hackathons",
    label: "CAMPUS AMBASSADOR",
    name: "RUET CSE Fest 2k27",
    subtitle: "Campus Ambassador for GSTU",
    description:
      "Selected as the fest's campus ambassador at Gopalganj Science and Technology University: the link between GSTU students and RUET's CSE Fest.",
    tags: ["Community", "Outreach", "GSTU"],
    link: null,
    screenshot: "/hackathons/ruet-ambassador.jpg",
    screenshotAlt: "RUET CSE Fest 2k27 campus ambassador announcement for Kazi Mushfiqur Rahman",
    mockup: "prints",
    prints: [
      {
        src: "/hackathons/ruet-ambassador.jpg",
        alt: "RUET CSE Fest 2k27 announcement card: Campus Ambassador, Kazi Mushfiqur Rahman, Gopalganj Science and Technology University, with his photo",
        caption: "Campus ambassador announcement",
        width: 1400,
        height: 1400,
      },
    ],
    seal: { ring: "Campus ambassador · RUET CSE Fest 2k27 ·", center: "CA" },
  },
];

export function getProjectsForDoor(door: DoorId): Project[] {
  return projects.filter((p) => p.door === door);
}
