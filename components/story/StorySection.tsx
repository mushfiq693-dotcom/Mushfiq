"use client";

import { Fragment, useRef, useState } from "react";
import { site } from "@/content/site";
import { timeline } from "@/content/timeline";
import { gsap, useGSAP } from "@/lib/gsap";
import { Odometer } from "./Odometer";

/** "Launched **AlgoHub** (live)" → text with <strong> around the project name. */
function Bold({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Relative scroll lengths of one step of the pinned timeline. */
const MOVE = 1;
const HOLD = 0.6;
/** where the bead sits in the timeline view (keep in sync with .story__bead top) */
const BEAD_AT = 0.4;

/**
 * Beat 4: "Let's rewind."
 * Server-rendered as a plain list (also the reduced-motion and no-JS view).
 * With motion allowed, it becomes a pinned scene: scrolling steps through
 * the entries, the active one lines up with the brass bead, and the giant
 * year rolls like an odometer whenever the year changes.
 */
export function StorySection() {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const n = timeline.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current!;
        root.dataset.mode = "pin"; // switch the CSS to the pinned layout first
        setPinned(true);

        const q = gsap.utils.selector(root);
        const view = q(".story__view")[0];
        const list = q(".story__list")[0];
        const entries = q(".story__entry");
        const bar = q(".story__bar-fill")[0];

        // list offset that puts entry i's dot exactly on the fixed bead
        const yOf = (i: number) => () => {
          const dot = entries[i].querySelector<HTMLElement>(".story__dot")!;
          return view.clientHeight * BEAD_AT - (entries[i].offsetTop + dot.offsetTop + dot.offsetHeight / 2);
        };

        const mids: number[] = [];
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          // The timeline's own onUpdate (not ScrollTrigger's): with scrub the
          // timeline keeps easing toward the scroll position after scrolling stops.
          onUpdate: () => {
            const t = tl.time();
            let idx = 0;
            while (idx < mids.length && t >= mids[idx]) idx++;
            setActive(idx);
          },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${window.innerHeight * 0.75 * (n - 1)}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.set(list, { y: yOf(0) }, 0).to({}, { duration: HOLD / 2 });
        for (let i = 1; i < n; i++) {
          mids.push(tl.duration() + MOVE / 2);
          tl.to(list, { y: yOf(i), duration: MOVE });
          tl.to({}, { duration: i === n - 1 ? HOLD / 2 : HOLD });
        }
        // the bar fills continuously across the whole scene
        tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);

        return () => {
          delete root.dataset.mode;
          setPinned(false);
          setActive(0);
        };
      });
    },
    { scope: rootRef },
  );

  const current = timeline[active];

  return (
    <section
      id="story"
      ref={rootRef}
      className="story"
      aria-labelledby="story-title"
      data-scroll-flush="" /* nav scrolls land exactly on the pin start */
    >
      <div className="story__intro">
        <p className="story__eyebrow">
          <span className="dot" aria-hidden="true" />
          {site.story.eyebrow}
        </p>
        <h2 id="story-title" className="story__heading">
          {site.story.heading}
        </h2>

        {/* decorative: the entries carry the same information */}
        <div className="story__year" aria-hidden="true">
          <Odometer value={current.year} />
        </div>
        <div className="story__progress" aria-hidden="true">
          <span className="story__count">
            <b>{pad(active + 1)}</b> / {pad(n)}
          </span>
          <span className="story__bar">
            <span className="story__bar-fill" />
          </span>
        </div>
      </div>

      <div className="story__view">
        <span className="story__bead" aria-hidden="true" />
        <ol className="story__list">
          {timeline.map((e, i) => (
            <li
              key={`${e.title}-${i}`}
              className="story__entry"
              data-active={!pinned || i === active}
              data-past={pinned && i < active}
            >
              <span className="story__dot" aria-hidden="true" />
              <p className="story__date">
                {e.date ?? site.story.dateTba}
                {!pinned && !e.date?.includes(String(e.year)) && (
                  <span className="story__date-year"> · {e.year}</span>
                )}
              </p>
              <h3 className="story__title">{e.title}</h3>
              <p className="story__org">{e.org}</p>
              <ul className="story__bullets">
                {e.bullets.map((b) => (
                  <li key={b}>
                    <Bold text={b} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
