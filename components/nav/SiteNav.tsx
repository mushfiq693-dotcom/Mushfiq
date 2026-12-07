"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { usePageTransition } from "@/components/providers/PageTransition";
import { gsap, useGSAP } from "@/lib/gsap";
import { DUR, EASE, prefersReducedMotion } from "@/lib/motion";
import { LocalClock } from "./LocalClock";

type NavItem = (typeof site.nav)[number];

// Door links open the matching room; section links go to the home page.
function hrefFor(item: NavItem): string {
  if ("door" in item) return `/work/${item.door}`;
  return item.section === "home" ? "/" : `/#${item.section}`;
}

export function SiteNav() {
  const pathname = usePathname();
  const { go: navigate } = usePageTransition();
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

  // Same page: smooth scroll. Another page: fade through dark.
  // Modified clicks (new tab etc.) are left to the browser.
  function go(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    navigate(href);
  }

  const links = site.nav.map((item) => {
    const href = hrefFor(item);
    const current = href === pathname;
    return (
      <li key={item.label}>
        <Link href={href} scroll={false} aria-current={current ? "page" : undefined} onClick={(e) => go(e, href)}>
          {item.label}
        </Link>
      </li>
    );
  });

  return (
    <header ref={navRef} className="nav" data-enter="">
      <Link href="/" scroll={false} className="nav__logo" onClick={(e) => go(e, "/")} aria-label={`${site.handle} home`}>
        {site.handle}
      </Link>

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
