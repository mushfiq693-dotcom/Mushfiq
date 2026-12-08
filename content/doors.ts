// The four doors. Source of truth: docs/CONTENT.md → Doors.
// Door colours are NOT stored here: each door reads `var(--door-1..4)`
// from app/globals.css (in `order`), so the palette stays swappable.

export type DoorId = "web-dev" | "app-dev" | "motion" | "hackathons";

export type Door = {
  id: DoorId;
  /** 1-based; maps to the CSS variable --door-{order} */
  order: 1 | 2 | 3 | 4;
  nameplate: string;
  roomTitle: string;
  roomSubtitle: string;
  services: string[];
};

export const doors: Door[] = [
  {
    id: "web-dev",
    order: 1,
    nameplate: "WEB DEVELOPMENT",
    roomTitle: "Web Development",
    roomSubtitle: "Full-stack web apps, from schema to pixel.",
    services: [
      "Product scoping",
      "Next.js + TypeScript front-ends",
      "Supabase / PostgreSQL back-ends",
      "Auth & role systems",
      "Deployed on Vercel",
    ],
  },
  {
    id: "app-dev",
    order: 2,
    nameplate: "APP DEVELOPMENT",
    roomTitle: "App Development",
    roomSubtitle: "Cross-platform apps people actually open every day.",
    services: [
      "Android-first builds",
      "PWA for iOS users",
      "Real-time features",
      "Playful, polished UI",
    ],
  },
  {
    id: "motion",
    order: 3,
    nameplate: "MOTION GRAPHICS",
    roomTitle: "Motion Graphics",
    roomSubtitle: "Talking-head videos turned into scroll-stopping reels.",
    services: [
      "Bangla + English kinetic subtitles",
      "Motion graphics",
      "Reels / Shorts edits",
    ],
  },
  {
    id: "hackathons",
    order: 4,
    nameplate: "HACKATHONS",
    roomTitle: "Hackathons",
    roomSubtitle: "Things built against the clock.",
    services: ["Rapid prototyping", "Pitch decks & demos", "Team builds"],
  },
];

export function getDoor(id: string): Door | undefined {
  return doors.find((d) => d.id === id);
}
