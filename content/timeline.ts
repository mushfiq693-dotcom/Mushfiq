// "My story" rewind timeline. Source of truth: docs/CONTENT.md → Timeline.
// Newest first. The giant year rolls 2026 → 2025 as entries change.
//
// Bullets support **bold** for project names; render with a tiny parser.

export type TimelineEntry = {
  year: number;
  /** null = TODO → render "Date TBA" */
  date: string | null;
  title: string;
  org: string;
  bullets: string[];
};

export const timeline: TimelineEntry[] = [
  {
    year: 2026,
    date: "Dec 2026",
    title: "AETHERMIND Innovation Challenge",
    org: "BRAC University Computer Club · Team Zen'in Clan",
    bullets: [
      "Built **FarmCare**, an AI crop-disease + weather advisory web app for Bengali farmers",
      "Bangla-first, minimal UI farmers can actually use",
    ],
  },
  {
    year: 2026,
    date: "Oct 2026",
    title: "NASA Space Apps Challenge",
    org: "Global hackathon",
    bullets: [
      "Built **FireChronicle**: harmonizing MODIS & VIIRS satellite fire hot-spots, Bangladesh first",
    ],
  },
  {
    year: 2026,
    date: "Sep 2026",
    title: "National Hackathon · IT Carnival 2026",
    org: "PSTU",
    bullets: [
      "Built **HelpGuru**, an emergency response & resource optimization platform: live dispatcher map, AI decision engine, real-time updates",
      "Cleared the qualification round",
    ],
  },
  {
    year: 2026,
    date: "2026",
    title: "Building products",
    org: "Independent",
    bullets: [
      "Launched **AlgoHub** (live)",
      "Building **Circle** and **CSE-Sync**, the student & alumni directory for GSTU CSE",
    ],
  },
  {
    year: 2026,
    date: "2026",
    title: "Content creator",
    org: "YouTube · Facebook · Instagram",
    bullets: [
      "Bangla + English talking-head reels with kinetic subtitles and motion graphics",
    ],
  },
  {
    year: 2025,
    date: null, // TODO
    title: "Started B.Sc. in CSE",
    org: "Gopalganj Science and Technology University",
    bullets: [
      "Competitive programming on Codeforces & CSES",
      // TODO: add more
    ],
  },
];
