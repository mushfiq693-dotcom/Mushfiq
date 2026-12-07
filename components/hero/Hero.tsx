"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { DUR, EASE, STAGGER, prefersReducedMotion } from "@/lib/motion";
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
      const q = gsap.utils.selector(root);
      const all = q("[data-enter]");

      // Take over from the CSS initial state (see globals.css), then animate in.
      const release = () => all.forEach((el) => el.removeAttribute("data-enter"));

      if (prefersReducedMotion()) {
        gsap.set(all, { opacity: 0, y: 0, yPercent: 0 });
        release();
        gsap.to(all, { opacity: 1, duration: DUR.reducedFade, stagger: 0.04 });
        return; // no parallax
      }

      const lines = q('[data-enter="line"]');
      // y: 0 matters: GSAP would otherwise read the CSS translateY(110%) start
      // state as a pixel offset and keep it after the reveal.
      gsap.set(lines, { y: 0, yPercent: 110 });
      gsap.set(q('[data-enter]:not([data-enter="line"])'), { opacity: 0 });
      release();

      gsap
        .timeline({ defaults: { ease: EASE.out }, delay: 0.15 })
        .fromTo(q(".hero__eyebrow"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: DUR.ui }, 0)
        .to(lines, { yPercent: 0, duration: DUR.scene, stagger: STAGGER }, 0.1)
        .fromTo(q(".hero__card"), { opacity: 0, y: -56 }, { opacity: 1, y: 0, duration: 0.9 }, 0.45)
        .fromTo(q(".hero__actions"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.ui }, 0.7)
        .fromTo(q(".hero__photo"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, 0.2)
        .fromTo(
          q(".sticker"),
          { opacity: 0, scale: 0.8, rotate: -16 },
          { opacity: 1, scale: 1, rotate: -6, duration: DUR.ui, ease: "back.out(2)" },
          1.1,
        )
        .fromTo(q(".strip"), { opacity: 0 }, { opacity: 1, duration: DUR.ui }, 0.9);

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
          <p className="hero__eyebrow" data-enter="fade">
            <span className="dot" aria-hidden="true" />
            {site.eyebrow}
          </p>

          <h1 id="hero-title" className="hero__title">
            <span className="line">
              <span className="line__inner" data-enter="line">
                {site.hero.greeting}
              </span>
            </span>{" "}
            <span className="line hero__lead">
              <span className="line__inner" data-enter="line">
                {site.hero.lead}
              </span>
            </span>
            <span className="sr-only"> {rolesSentence(site.roles)}</span>
          </h1>

          <div className="hero__card" data-enter="card">
            <FlipCard roles={site.roles} />
          </div>

          <div className="hero__actions" data-enter="actions">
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
            <div className="hero__photo" data-enter="photo">
              <span className="hero__window" aria-hidden="true" />
              <Image
                className="hero__img"
                src="/images/toji-bw.png"
                alt={site.hero.photoAlt}
                width={712}
                height={1012}
                priority
                sizes="(max-width: 820px) 80vw, 40vw"
              />
            </div>
            <button
              type="button"
              className="sticker"
              data-enter="sticker"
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
