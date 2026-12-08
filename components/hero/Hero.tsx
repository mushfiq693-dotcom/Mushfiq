"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { AbilityCard } from "@/components/ability/AbilityCard";
import { FlipCard } from "./FlipCard";
import { StatusStrip } from "./StatusStrip";

function rolesSentence(roles: readonly string[]) {
  return `${roles.slice(0, -1).join(", ")} and ${roles[roles.length - 1]}.`;
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const scrollTo = useScrollTo();
  const [cardOpen, setCardOpen] = useState(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      // The entrance (eyebrow, headline lines, card, buttons, photo, sticker,
      // strip) is pure CSS in site.css, so it starts at first paint instead of
      // waiting for JavaScript: the hero text and photo are the LCP elements.
      if (prefersReducedMotion()) return; // no parallax

      // Photo parallax: drifts down as the hero scrolls away, so it rises slower than the text.
      gsap.to(parallaxRef.current, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 1 },
      });
    },
    { scope: rootRef },
  );

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault();
    scrollTo(target);
  };

  return (
    <section id="home" ref={rootRef} className="hero" aria-labelledby="hero-title">
      <div className="hero__grid">
        <div className="hero__text">
          <p className="hero__eyebrow">
            <span className="dot" aria-hidden="true" />
            {site.eyebrow}
          </p>

          <h1 id="hero-title" className="hero__title">
            <span className="line">
              <span className="line__inner">
                {site.hero.greeting}
              </span>
            </span>{" "}
            <span className="line hero__lead">
              <span className="line__inner">
                {site.hero.lead}
              </span>
            </span>
            <span className="sr-only"> {rolesSentence(site.roles)}</span>
          </h1>

          <div className="hero__card">
            <FlipCard roles={site.roles} />
          </div>

          <div className="hero__actions">
            <a href="#contact" className="btn" onClick={(e) => go(e, "#contact")}>
              {site.hero.primaryCta}
            </a>
            <a href="#doors" className="text-link" onClick={(e) => go(e, "#doors")}>
              {site.hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__parallax" ref={parallaxRef}>
            {/* CSS entrance (site.css), not GSAP: the photo is the LCP element,
                so it must not wait for JavaScript to show up. */}
            <div className="hero__photo">
              <span className="hero__window" aria-hidden="true" />
              <Image
                className="hero__img"
                src="/images/toji-bw.png"
                alt={site.hero.photoAlt}
                width={712}
                height={1012}
                priority
                sizes="(max-width: 820px) 70vw, 36vw"
              />
            </div>
            <button
              type="button"
              className="sticker"
             
              aria-haspopup="dialog"
              onClick={() => setCardOpen(true)}
            >
              {site.hero.abilitySticker}
            </button>
          </div>
        </div>
      </div>

      <StatusStrip />
      <AbilityCard open={cardOpen} onClose={() => setCardOpen(false)} />
    </section>
  );
}
