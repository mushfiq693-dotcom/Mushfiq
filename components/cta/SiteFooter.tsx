"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";

/** Socials (null = not set yet → disabled), email with a copy button, credits. */
export function SiteFooter() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ui = site.footerUi;
  const scrollTo = useScrollTo();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (e.g. insecure context): the mailto link still works.
    }
  };

  return (
    <footer className="footer">
      <div className="footer__row">
        <a
          href="#home"
          className="footer__logo"
          aria-label={`${site.heroName}, back to top`}
          onClick={(e) => {
            e.preventDefault();
            scrollTo(0);
          }}
        >
          {site.heroName}
        </a>

        <nav className="footer__socials" aria-label={ui.socialsLabel}>
          <ul>
            {site.socials.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                ) : (
                  <span className="footer__soon" aria-disabled="true" title="Coming soon">
                    {s.label}
                    <span className="sr-only"> ({ui.linkSoon})</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__email">
          <span className="sr-only">{ui.emailLabel}: </span>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <button type="button" className="footer__copy" onClick={copy} data-copied={copied}>
            {copied ? ui.copied : ui.copy}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? ui.copied : ""}
          </span>
        </div>
      </div>
      <p className="footer__credit">{site.footer}</p>
    </footer>
  );
}
