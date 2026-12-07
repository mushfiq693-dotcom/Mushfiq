# PROMPTS.md — Phase-by-Phase Build Plan

Paste one prompt per phase into Claude Code. Turn on **plan mode** (Shift+Tab) for each phase first, read the plan, then approve. Commit after every approved phase.

---

## Phase 0 — Setup + 3 style samples

```
Read CLAUDE.md, docs/DESIGN.md, docs/CONTENT.md and look at the frames in reference/frames/.

1. Set up a Next.js 15 + TypeScript + Tailwind project in this folder (keep docs/, reference/, public/images/). Install gsap, @gsap/react, lenis, framer-motion.
2. Create the content data files (content/site.ts, doors.ts, projects.ts, timeline.ts) from CONTENT.md.
3. Build 3 STYLE SAMPLES at /samples/a, /samples/b and /samples/c. Each one is a static mock of the hero (light theme) + the doors section (dark theme) only, no scroll animation yet. Each sample must have its own palette (light bg, dark bg, ink, accent, 4 door colours) and its own font pairing. Make them clearly different from each other and from the inspiration video. Show the palette swatches and font names at the bottom of each sample.
4. Add a /samples index page linking all three.

Stop and tell me how to open them. Do not build anything else.
```

→ Open `npm run dev`, then go to `localhost:3000/samples`. Pick one, or mix and match ("A er font, C er door colour").

## Phase 1 — Design tokens + Hero

```
I picked sample [X] (plus these changes: ...). Lock it in as CSS variables in app/globals.css (light + dark theme sets) and delete /samples.

Build the global nav (with live Asia/Dhaka clock), the status strip, and Beat 1 (Hero) exactly as in DESIGN.md, including the spiral-ring flip card with 5 roles and its counter, the B&W photo with parallax, and the load entrance animation. Set up Lenis + ScrollTrigger once in a provider.

Stop and list what I should check in the browser.
```

## Phase 2 — Pull-cord + light → dark

```
Build the pull-cord lamp and the scrubbed light → dark transition from Beat 2 in DESIGN.md. Theme switching must be driven by the CSS variables so every later section follows it. The cord must also toggle the theme manually, and that choice should persist in localStorage (wrapped in try/catch).
Stop and wait for approval.
```

## Phase 3 — The doors

```
Build the doors section from Beat 2: 4 arched CSS-3D doors from content/doors.ts with grooves, gold nameplates and handles, spotlights, staggered scroll entrance, hover-to-crack-open with light spill and the services side panel. Keyboard accessible. On mobile (<768px) make it a horizontal snap carousel.
Don't build the click/zoom yet. Stop and wait.
```

## Phase 4 — Door zoom + project rooms

```
Build Beat 3: clicking a door swings it open, flies the camera into the doorway, goes dark, and opens /work/[door]. Build the project room page with sticky stacking project cards, monitor mockup (AlgoHub, auto-scrolling screenshot) and phone mockups (Circle screens), "Coming soon" cards for empty doors, and "Back to the doors" with the reverse animation. Nav links for each category should open the matching room.
Copy reference/projects/*.png into public/projects/ first.
Stop and wait.
```

## Phase 5 — My Story timeline

```
Build Beat 4: the pinned rewind timeline from content/timeline.ts with the odometer-style giant year, active entry highlighting, the progress counter and bar. Reduced-motion fallback = plain vertical list.
Stop and wait.
```

## Phase 6 — CTA, footer, ability card

```
Build Beat 5 (CTA + footer) and the "My ability card" modal from the hero. TODO links render as disabled placeholders.
Stop and wait.
```

## Phase 7 — Polish pass

```
Go through the whole site and:
- check every section at 390px, 768px, 1280px and 1920px widths
- check prefers-reduced-motion
- run Lighthouse; fix anything under 90 for performance/accessibility
- add metadata, OG image (generated from the hero), favicon
List every issue you found and what you changed, with evidence (scores, screenshots). Don't just say "all good".
```

## Phase 8 — Deploy

```
Prepare for Vercel: make sure `npm run build` passes with no errors or warnings, then give me the exact steps to push to GitHub and deploy on Vercel.
```

---

### Later: adding projects

```
Add this project to the [motion / hackathons] door in content/projects.ts:
name: ..., label: ..., subtitle: ..., description: ..., tags: [...], link: ..., screenshot: public/projects/xxx.png, mockup: monitor | phone | video
```

For Motion Graphics, a `video` mockup type (muted autoplay loop inside a phone frame) works best. Ask Claude Code to add it when you get there.
