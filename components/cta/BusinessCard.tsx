"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { site } from "@/content/site";

/**
 * A brass-edged business card that sways gently beside the heading. The
 * front has the name, title and phone number; turn it over for the email
 * (a mail link and a copy button), a call link and what I work with.
 * Its colours follow the theme: teal in the dark, cream in the light.
 *
 * Only the face that is showing can be reached (the other one is inert), and
 * keyboard focus follows the card as it turns.
 */
export function BusinessCard() {
  const c = site.cta.card;
  const [turned, setTurned] = useState(false);
  const [status, setStatus] = useState("");
  const turnRef = useRef<HTMLButtonElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);

  function turn(toBack: boolean) {
    // only move focus if it was on the card, never steal it from elsewhere
    const hadFocus = document.activeElement === turnRef.current || document.activeElement?.closest(".bcard__back");
    setTurned(toBack);
    if (hadFocus) requestAnimationFrame(() => (toBack ? copyRef : turnRef).current?.focus());
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus(`${c.copied} ${site.email}`);
    } catch {
      setStatus(`${c.copyFailed} ${site.email}`);
    }
  }

  return (
    <div className="bcard-wrap">
      <div className="bcard" data-turned={turned}>
        <div className="bcard__flip">
          <div className="bcard__face bcard__front" inert={turned}>
            <span className="bcard__sun" aria-hidden="true" />
            <Image
              className="bcard__img"
              src="/images/toji-color.webp"
              alt={c.photoAlt}
              width={713}
              height={1006}
              sizes="(max-width: 860px) 52vw, 240px"
            />
            <p className="bcard__id">
              <span className="bcard__name">{site.heroName}</span>
              <span className="bcard__title">{c.title}</span>
            </p>
            <p className="bcard__phone">
              <PhoneIcon />
              {site.phone.display}
            </p>
            {/* the whole face is the button; the chip is its visible label */}
            <button ref={turnRef} type="button" className="bcard__turn" aria-label={c.turnLabel} onClick={() => turn(true)}>
              <span className="bcard__chip">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v2.8h-2.8" />
                </svg>
                {c.hint}
              </span>
            </button>
          </div>

          <div className="bcard__face bcard__back" inert={!turned}>
            <p className="bcard__full">{site.fullName}</p>
            <p className="bcard__line">{c.line}</p>
            <p className="bcard__mail">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <button ref={copyRef} type="button" className="bcard__copy" aria-label={c.copyLabel} onClick={copy}>
                {c.copy}
              </button>
            </p>
            <p className="bcard__tel">
              <PhoneIcon />
              <a href={site.phone.href}>{site.phone.display}</a>
            </p>
            {/* "Turn back" sits where "Turn over" was, so a second click in the same spot flips it home */}
            <div className="bcard__foot">
              <button type="button" className="bcard__back-btn" onClick={() => turn(false)}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" />
                </svg>
                {c.turnBack}
              </button>
              <ul className="bcard__tags" role="list">
                {c.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <p className="bcard__status" role="status">
        {status}
      </p>
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg className="bcard__icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5.2 2.5 6.6 5.6 5.3 6.8c.8 1.7 2.2 3.1 3.9 3.9l1.2-1.3 3.1 1.4-.4 2.4c-.1.5-.5.8-1 .8C6.9 13.8 2.2 9.1 2.4 3.9c0-.5.3-.9.8-1z" />
    </svg>
  );
}
