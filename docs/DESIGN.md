# DESIGN.md — Section & Animation Spec

The inspiration (frames in `reference/frames/`, ~20 s video) is one long scroll story with 5 beats. Frame numbers below point to `reference/frames/frame_XX.jpg` (2 frames per second).

| Beat | Frames | What happens |
|---|---|---|
| 1. Hero (light) | 01–09 | Greeting + flipping role card + B&W photo |
| 2. Lights off → Doors | 09–16, 26–29 | Page goes dark, doors slide in |
| 3. Door → project room | 29–39 | Click a door, camera flies in, project page opens |
| 4. Rewind timeline | 16–24 | Big year rolls back, entries along a vertical line |
| 5. CTA | 22–24 | "Got a project?" closing section |

Palette and fonts are decided in Phase 0. Everything below is described with roles (`--bg`, `--ink`, `--accent`…), not colours.

---

## Global chrome

- **Top nav** (fixed, thin, small text): logo `toji.` at left, then links Home · Web Dev · App Dev · Motion Graphics · Hackathons · My Story · Contact. Each link scrolls to its section or opens its door.
- **Right side of nav:** live clock `Local time 12:24 am · Gopalganj, BD` (Asia/Dhaka, updates every minute) + today's date.
- **Thin status strip** under the hero: `AVAILABLE FOR INTERNSHIPS` · `BASED IN BANGLADESH · REMOTE-FRIENDLY` · `SCROLL TO EXPLORE ↓`.
- **Pull-cord lamp** (see Beat 2): a thin vertical line hanging from the top-right edge of the viewport, ending in a small round knob. Always visible.

---

## Beat 1 — Hero (light theme)

Layout (desktop): two columns. Left 55 %: text. Right 45 %: photo.

- Small eyebrow with a dot: `• CSE Undergrad @ GSTU`
- Line 1 (large, bold): `Hi, I'm Mushfiq.`
- Line 2 (same size, muted/grey): `I am a`
- **Flip card** below it (the signature element):
  - A white card with a soft shadow and a row of **spiral binding rings** along its top edge (small SVG loops), so it looks like a desk flip calendar.
  - It shows one role at a time in big bold text. Roles come from `content/site.ts` (5 roles).
  - Every ~2.2 s the top sheet **flips over the rings** (rotateX from 0° to −180°, transform-origin top, ~0.6 s, ease `power2.inOut`) and the next role is revealed underneath. Slight stack of 2–3 sheet edges visible below the card.
  - Small counter in the card's bottom-right corner: `03 / 05`.
  - Hover pauses the flipping; clicking flips to the next role immediately.
- Two buttons: primary pill `Let's Collaborate` (venom button: glossy black pill whose tendrils reach for a nearby mouse, `components/fx/VenomButton.tsx`) (scrolls to CTA), secondary text link `See my work` (scrolls to doors).
- **Photo**: `toji-bw.png`, bottom-aligned, large. Gentle parallax on scroll (moves up slower than the text). A tiny tilted sticker near the photo: `My ability card →` (opens a small modal with a "stat card": languages, stack, CP handles, a nice easter egg).

Entrance on load: text lines slide up with stagger, card drops in, photo fades in from 20 px lower.

## Beat 2 — Lights off → the doors (dark theme)

**Light → dark transition**
- As the user scrolls past the hero (ScrollTrigger, scrubbed), the whole page cross-fades from the light theme to the dark theme: background, text and nav colours animate via CSS variables. The photo desaturates slightly and drops in brightness, like someone turned the room light off (frames 05–09).
- The **pull-cord** also toggles this manually: clicking (or dragging down) the knob plays a small pull-and-spring animation (cord stretches ~30 px, springs back) and toggles light/dark for the whole site. A soft "click" sound is optional and muted by default.

**Section heading** (centre, large, glowing slightly): `Pick a door. Each one opens to something I built.`

**The 4 doors**
- 4 arched doors in a row on a dark floor with a soft spotlight above each. Each door has: vertical panel grooves, a gold nameplate with the label in small caps, a gold lever handle and keyhole.
- Labels + per-door colour come from `content/doors.ts` (Web Dev, App Dev, Motion Graphics, Hackathons). Colours are picked in Phase 0. Make them different from the inspiration's blue/purple/green/orange.
- Scroll entrance: doors rise from below one after another (stagger 0.12 s) with slight perspective tilt that settles to flat.
- **Hover** a door: it opens a crack (rotateY −18° on its hinge side), warm light spills out of the gap, and a side panel fades in next to it listing what's inside (from `content/doors.ts` → `services`). A small pill on the door says `Click to enter`.
- Doors without projects yet still open, but the room shows "Coming soon" cards.

## Beat 3 — Entering a door → project room

On click (frames 29–33):
1. The clicked door swings fully open (rotateY −95°, 0.6 s).
2. Camera **flies into the doorway**: scale the door scene up around the door's centre (to ~8×) while other doors fade out, ~0.9 s, ease `power3.in`.
3. Screen goes fully dark for ~150 ms (the doorway fills the screen).
4. The **project room** route/page fades in: `/work/[door]` (e.g. `/work/web-dev`).

Use the View Transitions API if available, else a GSAP overlay. The back action plays the reverse.

**Project room layout** (frames 34–39):
- Big title = door name (e.g. `Web Development`) + one-line description.
- Vertical stack of **project cards**. Each card is a large rounded dark panel with:
  - Left: small mono label (`WEBSITE BUILD · LIVE` / `MOBILE APP · IN BETA`), project name (big), one-line subtitle, 2–3 line description, tag chips, `Visit live site ↗` button.
  - Right: a **device mockup** showing the project. Web projects use a desktop monitor mockup; app projects use a phone mockup. The screenshot inside slowly auto-scrolls (translateY loop) so the landing page looks alive.
- Cards slide up and stack as you scroll (each new card scales the previous one down slightly, sticky stacking).
- `← Back to the doors` pill fixed bottom-left.

**The Motion Graphics room: "Halo Helix"** (`components/motion/`, `styles/motion.css`)
- Always dusk, whatever the site theme: ink sky, an orange sun that rises as you scroll, a soft halo, lilac haze. Type is the reels' own (Archivo Expanded, Fraunces italic, Martian Mono). The pull-cord is hidden here.
- A loader counts 000 → 100, then stills from the reels spiral into a helix. Scrolling, dragging or ← / → winds it one card at a time; the front card grows and the panel names its reel.
- One orange-framed card per reel plays a silent loop. Any card, or `Play`, opens the reel full size with sound.
- Phones: helix on top, panel below. Reduced motion: no helix, just the reels laid out.

## Beat 4 — My Story (rewind timeline)

Pinned section (frames 16–24).
- Left: eyebrow `• My story`, heading `Let's rewind.`, and a **giant year** (≈ 12rem) below it.
- Right: a vertical line with timeline entries (date range, role/event in bold, org in small text, 2–3 bullets).
- While pinned, scrolling moves through entries one by one. When the active entry belongs to a different year, the giant year **rolls like an odometer** (each digit slides vertically to the new value, e.g. 2026 → 2025). Below the year: a small progress `02 / 06` with a thin progress bar.
- The active entry is bright; others are dimmed. A dot on the line marks the active one.

## Beat 5 — CTA

- Eyebrow with green dot: `• Open to internships & freelance`
- Huge two-line heading: `Got an idea?` / `Let's ship it together.` (second line muted)
- Short paragraph (from CONTENT.md), buttons `Let's Collaborate` (mailto) and `See my work`.
- Colour photo `toji-color.png` appears here, small and friendly, or as a hover reveal. Decide in the style phase.
- Footer: socials (TODO links), email, a closing motivational line (`site.footer`).

---

## Motion tokens

- Ease in/out: `power2.inOut`. Entrances: `power3.out`. Durations: micro 0.25 s · UI 0.6 s · scene 0.9–1.2 s
- Stagger: 0.08–0.12 s
- All scroll scenes scrubbed (`scrub: 1`) except the door click (time-based)
- `prefers-reduced-motion`: no scrub, no zoom, no flipping (show roles as a static list), simple 0.3 s fades
