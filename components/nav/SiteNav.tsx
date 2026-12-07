"use client";

import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP } from "@/lib/gsap";
import { DUR, EASE, prefersReducedMotion } from "@/lib/motion";
import { LocalClock } from "./LocalClock";

type NavItem = (typeof site.nav)[number];

// Door links scroll to the doors section for now; Phase 4 points them at /work/[door].
function hrefFor(item: NavItem): string {
  if ("door" in item) return "#doors";
  return `#${item.section}`;
}

export function SiteNav() {
  const scrollTo = useScrollTo();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const navRef = useRef<HTMLElement>(null);

  // Fade the bar in on load.
  useGSAP(
    () => {
      const el = navRef.current;
      if (!el) return;
      el.removeAttribute("data-enter");
      gsap.fromTo(
        el,
        { opacity: 0, y: prefersReducedMotion() ? 0 : -12 },
        { opacity: 1, y: 0, duration: prefersReducedMotion() ? DUR.reducedFade : DUR.ui, ease: EASE.out, delay: 0.1 },
      );
    },
    { scope: navRef },
  );

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function go(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setOpen(false);
    if (href === "#home") scrollTo(0);
    else scrollTo(href);
  }

  const links = site.nav.map((item) => {
    const href = hrefFor(item);
    return (
      <li key={item.label}>
        <a href={href} onClick={(e) => go(e, href)}>
          {item.label}
        </a>
      </li>
    );
  });

  return (
    <header ref={navRef} className="nav" data-enter="">
      <a href="#home" className="nav__logo" onClick={(e) => go(e, "#home")} aria-label={`${site.handle} home`}>
        {site.handle}
      </a>

      <nav aria-label="Main" className="nav__main">
        <ul className="nav__links">{links}</ul>
      </nav>

      <LocalClock timeZone={site.location.timeZone} place={site.location.short} />

      <button
        type="button"
        className="nav__menu-btn"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <nav id={menuId} aria-label="Main (mobile)" className="nav__sheet" data-open={open} hidden={!open}>
        <ul>{links}</ul>
      </nav>
    </header>
  );
}
