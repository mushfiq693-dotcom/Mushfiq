"use client";

import Image from "next/image";
import { useRef } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { EASE, prefersReducedMotion } from "@/lib/motion";

/**
 * Beat 5: "Got an idea?"
 * The colour photo stands in a lit arched doorway, an open door to match
 * "open to internships". Scrolling in switches the doorway's light on
 * (a dark layer fades out), so the page turns colourful here.
 */
export function CtaSection() {
  const rootRef = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);
      const lines = q(".cta__line-inner");
      const rest = q(".cta__eyebrow, .cta__text, .cta__actions");

      if (prefersReducedMotion()) {
        gsap.from([...lines, ...rest, ...q(".cta__door")], {
          opacity: 0,
          duration: 0.3,
          stagger: 0.04,
          scrollTrigger: { trigger: rootRef.current, start: "top 70%", once: true },
        });
        gsap.set(q(".cta__dark"), { opacity: 0 });
        return;
      }

      gsap
        .timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top 85%", end: "top 15%", scrub: 1 },
        })
        .from(q(".cta__eyebrow"), { opacity: 0, y: 16, duration: 0.3 }, 0)
        .from(lines, { yPercent: 110, duration: 0.6, stagger: 0.12, ease: EASE.out }, 0.05)
        .from(q(".cta__text, .cta__actions"), { opacity: 0, y: 24, duration: 0.4, stagger: 0.08 }, 0.35)
        // the doorway rises in, then its light switches on
        .from(q(".cta__door"), { y: 80, opacity: 0, duration: 0.6, ease: EASE.out }, 0.1)
        .to(q(".cta__dark"), { opacity: 0, duration: 0.45, ease: "power2.in" }, 0.45)
        .from(q(".cta__spill"), { opacity: 0, duration: 0.4 }, 0.6);
    },
    { scope: rootRef },
  );

  const c = site.cta;

  return (
    <section id="contact" ref={rootRef} className="cta" aria-labelledby="cta-title">
      <div className="cta__text-col">
        <p className="cta__eyebrow">
          <span className="cta__live" aria-hidden="true" />
          {c.eyebrow}
        </p>
        <h2 id="cta-title" className="cta__heading">
          <span className="cta__line">
            <span className="cta__line-inner">{c.headingLine1}</span>
          </span>{" "}
          <span className="cta__line cta__line--muted">
            <span className="cta__line-inner">{c.headingLine2}</span>
          </span>
        </h2>
        <p className="cta__text">{c.paragraph}</p>
        <div className="cta__actions">
          <a className="btn" href={c.primaryHref}>
            {c.primary}
          </a>
          <a
            className="text-link"
            href="#doors"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#doors");
            }}
          >
            {c.secondary}
          </a>
        </div>
      </div>

      <div className="cta__visual">
        <figure className="cta__door">
          <span className="cta__light" aria-hidden="true" />
          <Image
            className="cta__img"
            src="/images/toji-color.png"
            alt={c.photoAlt}
            width={713}
            height={1006}
            sizes="(max-width: 860px) 60vw, 28vw"
          />
          <span className="cta__dark" aria-hidden="true" />
        </figure>
        <span className="cta__spill" aria-hidden="true" />
      </div>
    </section>
  );
}
