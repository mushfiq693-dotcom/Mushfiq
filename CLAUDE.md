# CLAUDE.md — Toji's Portfolio

You are building a cinematic, scroll-driven personal portfolio for **Kazi Mushfiqur Rahman ("Toji")**, a CSE undergrad at GSTU who builds full-stack products.

Read these before writing any code:

1. `docs/DESIGN.md` — section-by-section layout + every animation spec
2. `docs/CONTENT.md` — all copy, roles, doors, projects, timeline, contact
3. `docs/PROMPTS.md` — the phase plan. Work **one phase at a time**
4. `reference/frames/` — 39 frames from an inspiration video (`reference/video.mp4`). Use them for layout, pacing and interaction ideas only
5. `reference/projects/` — screenshots + HTML of Toji's own project UIs (AlgoHub, Circle) to show inside the project mockups

## Stack (fixed)

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **GSAP + ScrollTrigger** for all scroll-linked animation (pinning, scrubbing, the light→dark transition, the door zoom)
- **Lenis** for smooth scrolling (synced with ScrollTrigger)
- Framer Motion only for small component micro-interactions (hover, flip card, page enter)
- Doors and mockups are built with **CSS 3D transforms + SVG**. No Three.js unless a phase explicitly asks for it
- Fonts via `next/font`. Deploy target: Hostinger shared hosting at https://mushfiq.zeninnn.com (`npm run build:site -- https://mushfiq.zeninnn.com` → upload `site.zip` into the subdomain folder)

## Rules

- **Original design.** The inspiration video belongs to another designer. Reuse the *structure and interaction ideas* (flip card, doors, rewind timeline, CTA), never their photos, names, copy, door colours or exact layout. All copy comes from `docs/CONTENT.md`
- **Content lives in data files**, not in components: `content/site.ts`, `content/doors.ts`, `content/projects.ts`, `content/timeline.ts`. Toji will add Motion Graphics and Hackathon projects later just by editing `content/projects.ts`
- Anything marked `TODO` in CONTENT.md renders as a tasteful placeholder ("Coming soon" card, `#` link), never as broken UI
- Visual style (palette + fonts) is **not decided yet**. Phase 0 produces 3 style samples; Toji picks one. Until then, use the CSS variables in `app/globals.css` so the whole site re-themes from one place
- Performance: dev machine is a MacBook Air M1 with 8 GB RAM. Keep it light. Use `transform`/`opacity` animations only, lazy-load images, no heavy libraries
- Accessibility: respect `prefers-reduced-motion` (swap scrubbed animations for simple fades), keyboard-focusable doors, alt text on every image
- Mobile: every section must work at 390 px wide. Doors become a horizontal snap carousel; the zoom becomes a simple fade
- **Stop at the end of every phase.** Summarise what you built, list what to check in the browser, and wait for approval before starting the next phase. Don't self-certify. Tell me exactly what you tested

## Assets

- `public/images/toji-bw.png` — black & white cutout (transparent background), main hero photo
- `public/images/toji-color.png` — colour cutout (transparent background), used where the page turns colourful (e.g. contact section or the dark theme)
- `reference/projects/algohub-editorial-home.png` → copy to `public/projects/algohub.png` for the AlgoHub monitor mockup
- `reference/projects/circle-app-ui.png` → copy to `public/projects/circle.png` for the Circle phone mockup
