// All site-wide copy. Source of truth: docs/CONTENT.md.
// A value of `null` means TODO in CONTENT.md: components must render a
// tasteful placeholder (disabled link, "Coming soon"), never broken UI.

export type SocialLink = {
  label: string;
  href: string | null; // null = TODO
};

export const site = {
  fullName: "Kazi Mushfiqur Rahman",
  heroName: "Mushfiq",
  handle: "toji.",
  // The hackathon team Toji founded. The nav logo decodes between the handle
  // and this name.
  clan: {
    name: "Zen'in Clan",
    logoLabel: "toji., founder of Zen'in Clan. Home",
  },
  eyebrow: "CSE Undergrad @ GSTU",
  location: {
    city: "Gopalganj",
    country: "Bangladesh",
    short: "Gopalganj, BD",
    timeZone: "Asia/Dhaka",
  },
  email: "mushfiq693@gmail.com",
  phone: { display: "01627798166", href: "tel:+8801627798166" },
  cvHref: null as string | null, // TODO: public/cv.pdf

  socials: [
    { label: "GitHub", href: "https://github.com/mushfiq693-dotcom" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mushfique693/" },
    { label: "YouTube", href: "https://www.youtube.com/@mushfiq_o0o0" },
    { label: "Facebook", href: "https://www.facebook.com/km.rahman.376" },
    { label: "Instagram", href: "https://www.instagram.com/mushfiq_o9/" },
    { label: "Codeforces", href: null }, // TODO
  ] satisfies SocialLink[],

  // Flip-card roles, in this order.
  roles: [
    "CSE Undergrad",
    "Full Stack Developer",
    "Product Builder",
    "Hackathon Enthusiast",
    "Content Creator",
  ],

  statusStrip: [
    "AVAILABLE FOR INTERNSHIPS",
    "BASED IN BANGLADESH · REMOTE-FRIENDLY",
    "SCROLL TO EXPLORE ↓",
  ],

  // Nav links. `door` links open the matching project room;
  // `section` links scroll to an id on the home page.
  nav: [
    { label: "Home", section: "home" },
    { label: "Web Development", door: "web-dev" },
    { label: "App Development", door: "app-dev" },
    { label: "Motion Graphics", door: "motion" },
    { label: "Hackathons", door: "hackathons" },
    { label: "My Story", section: "story" },
    { label: "Contact", section: "contact" },
  ] as const,

  hero: {
    greeting: "Hi, I'm Mushfiq.",
    lead: "I am a",
    primaryCta: "Let's Collaborate",
    secondaryCta: "See my work",
    abilitySticker: "My ability card →",
    photoAlt:
      "Black and white portrait of Mushfiq in a dark shirt, looking to the side",
    photoColorAlt: "Colour portrait of Mushfiq in a navy shirt, looking to the side",
  },

  doorsHeading: "Pick a door. Each one opens to something I built.",
  doorPill: { pointer: "Click to enter", touch: "Tap to enter" },

  // Project rooms (/work/[door])
  room: {
    back: "← Back to the doors",
    visit: "Visit live site ↗",
    linkSoon: "Link coming soon",
    // full-size photo view (hackathon prints)
    viewer: { label: "Photo", prev: "Previous photo", next: "Next photo", close: "Close" },
    comingSoon: {
      label: "IN THE WORKS",
      title: "Coming soon",
      text: "Something new is being built behind this door. Check back soon.",
    },
    moreSoon: {
      label: "NEXT UP",
      title: "More on the way",
      text: "The next build for this room is in progress.",
    },
  },

  story: {
    eyebrow: "My story",
    heading: "Let's rewind.",
    dateTba: "Date TBA", // shown when a timeline entry's date is null
  },

  cta: {
    eyebrow: "Open to internships & freelance",
    headingLine1: "Got an idea?",
    headingLine2: "Let's ship it together.",
    paragraph:
      "I'm a CSE student who builds full-stack products end to end, from database to deployed site. Tell me what you're building, and I'll get back to you within a day.",
    primary: "Let's Collaborate",
    primaryHref: "mailto:mushfiq693@gmail.com",
    secondary: "See my work",
    // The business card beside the heading: turn it over for the email.
    card: {
      title: "Founder of Zen'in Clan",
      hint: "Turn over",
      turnLabel: "Turn over to see my email",
      line: "Database to deployed site. Open to internships & freelance.",
      tags: ["Next.js", "Supabase", "TypeScript", "Gopalganj, BD"],
      copy: "Copy",
      copyLabel: "Copy my email address",
      turnBack: "Turn back",
      copied: "Email copied:",
      copyFailed: "Couldn't copy. My email is",
      photoAlt: "Colour portrait of Mushfiq in a navy shirt, in front of a mustard sun",
    },
  },

  abilityCard: {
    class: "Full-Stack Builder",
    level: "2nd-year CSE",
    languages: ["C++", "Java", "TypeScript"],
    stack: ["Next.js", "Tailwind", "Supabase", "Framer Motion"],
    sideQuests: ["Competitive programming", "Cybersecurity"],
    specialMove: "Turns a prompt into a shipped product",
  },
  // Labels around the ability card's data (the hero sticker opens it).
  abilityCardUi: {
    title: "Ability card",
    close: "Close",
    classLabel: "Class",
    levelLabel: "Level",
    languagesLabel: "Main languages",
    stackLabel: "Stack",
    sideQuestsLabel: "Side quests",
    specialMoveLabel: "Special move",
    photoAlt: "Colour portrait of Mushfiq",
  },

  // the last line on the page
  footer: "Start before you feel ready. Ship it, learn from it, and build the next one better.",
  footerUi: {
    socialsLabel: "Elsewhere",
    emailLabel: "Email",
    copy: "Copy",
    copied: "Copied",
    linkSoon: "link coming soon", // read by screen readers on disabled social links
  },
} as const;

export type Site = typeof site;
