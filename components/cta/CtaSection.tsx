"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { EASE, prefersReducedMotion } from "@/lib/motion";
import { VenomButton } from "@/components/fx/VenomButton";
import { BusinessCard } from "./BusinessCard";

/**
 * Beat 5: "Got an idea?"
 * Beside the heading, a business card (BusinessCard) that rises in as the
 * section scrolls in; turn it over for the email.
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
        gsap.from([...lines, ...rest, ...q(".bcard-wrap")], {
          opacity: 0,
          duration: 0.3,
          stagger: 0.04,
          scrollTrigger: { trigger: rootRef.current, start: "top 70%", once: true },
        });
        return;
      }

      gsap
        .timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top 85%", end: "top 15%", scrub: 1 },
        })
        .from(q(".cta__eyebrow"), { opacity: 0, y: 16, duration: 0.3 }, 0)
        .from(lines, { yPercent: 110, duration: 0.6, stagger: 0.12, ease: EASE.out }, 0.05)
        .from(q(".cta__text, .cta__actions"), { opacity: 0, y: 24, duration: 0.4, stagger: 0.08 }, 0.35)
        // the card rises in, tipped, and settles
        .from(q(".bcard-wrap"), { y: 80, rotation: 6, opacity: 0, duration: 0.7, ease: EASE.out }, 0.1);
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
          <VenomButton href={c.primaryHref}>{c.primary}</VenomButton>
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
        <BusinessCard />
      </div>
    </section>
  );
}
