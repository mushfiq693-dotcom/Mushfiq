"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import type { Print } from "@/content/projects";
import { site } from "@/content/site";
import { useLockScroll } from "@/components/providers/SmoothScroll";

type Props = {
  prints: Print[];
  /** the photo showing, or null when closed */
  index: number | null;
  onIndex: (i: number | null) => void;
};

/**
 * One photo, full size, over a dimmed page. A native <dialog> (focus trap,
 * Esc, inert page; focus goes back to the print that opened it). With more
 * than one photo, the arrow buttons and keys move between them.
 */
export function PhotoViewer({ prints, index, onIndex }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const lockScroll = useLockScroll();
  const ui = site.room.viewer;
  const n = prints.length;
  const p = index === null ? null : prints[index];

  useEffect(() => {
    const d = ref.current!;
    if (index !== null && !d.open) {
      d.showModal();
      lockScroll(true);
    } else if (index === null && d.open) {
      d.close();
    }
  }, [index, lockScroll]);

  // never leave the page locked if this unmounts while open
  useEffect(() => () => lockScroll(false), [lockScroll]);

  const step = useCallback(
    (by: number) => index !== null && onIndex((index + by + n) % n),
    [index, n, onIndex],
  );

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label={p ? p.caption : ui.label}
      onClose={() => {
        lockScroll(false);
        onIndex(null);
      }}
      onClick={(e) => e.target === e.currentTarget && onIndex(null)} // backdrop
      onKeyDown={(e) => {
        if (n < 2) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      {p && (
        <figure className="viewer__figure">
          <Image
            key={p.src}
            className="viewer__img"
            src={p.src}
            alt={p.alt}
            width={p.width}
            height={p.height}
            sizes="(max-width: 767px) 94vw, 80vw"
          />
          <figcaption className="viewer__caption">
            {p.caption}
            {n > 1 && (
              <span className="viewer__count">
                {" "}
                {index! + 1} / {n}
              </span>
            )}
          </figcaption>
        </figure>
      )}

      <div className="viewer__bar">
        {n > 1 && (
          <>
            <button type="button" className="viewer__btn" aria-label={ui.prev} onClick={() => step(-1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10 3 5 8l5 5" />
              </svg>
            </button>
            <button type="button" className="viewer__btn" aria-label={ui.next} onClick={() => step(1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
          </>
        )}
        {/* focused on open, so Enter or Esc closes straight away */}
        <button type="button" className="viewer__btn viewer__close" onClick={() => onIndex(null)} autoFocus>
          {ui.close}
        </button>
      </div>
    </dialog>
  );
}
