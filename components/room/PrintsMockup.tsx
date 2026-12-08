"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Print } from "@/content/projects";
import { PhotoViewer } from "./PhotoViewer";

type Props = {
  prints: Print[];
  seal?: { ring: string; center: string };
  priority?: boolean;
};

/**
 * Real photos as instant prints. They wait in a neat pile until the card
 * comes into view, then deal out into a fan and the brass seal stamps down
 * on them (pure CSS transitions, started by one class). Hovering a print
 * lifts it; clicking opens it full size.
 * With reduced motion they are simply laid out.
 */
export function PrintsMockup({ prints, seal, priority }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const shown = prints.slice(0, 3);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setDealt(true);
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="prints" data-count={shown.length} data-dealt={dealt}>
      <ul className="prints__pile" role="list">
        {shown.map((p, i) => (
          <li key={p.src} className="print" style={{ "--n": i } as React.CSSProperties}>
            <button type="button" className="print__btn" onClick={() => setOpen(i)}>
              <Image
                className="print__photo"
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(max-width: 767px) 60vw, 340px"
                priority={priority && i === 0}
              />
              <span className="print__caption">{p.caption}</span>
              <span className="sr-only">, open full size</span>
            </button>
          </li>
        ))}
      </ul>

      {seal && <Seal {...seal} />}

      <PhotoViewer prints={shown} index={open} onIndex={setOpen} />
    </div>
  );
}

/** A brass seal: the ring text runs round the edge, a short word in the middle. */
function Seal({ ring, center }: { ring: string; center: string }) {
  const id = `seal-${useId().replace(/:/g, "")}`; // one per card
  return (
    <span className="seal" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          <path id={id} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0" />
        </defs>
        <circle className="seal__edge" cx="50" cy="50" r="47" />
        <circle className="seal__inner" cx="50" cy="50" r="28" />
        <text className="seal__ring">
          {/* textLength stretches any ring text to exactly one lap */}
          <textPath href={`#${id}`} textLength="230" lengthAdjust="spacing">
            {ring.toUpperCase()}
          </textPath>
        </text>
        <text className="seal__center" x="50" y="50" textAnchor="middle" dominantBaseline="central">
          {center}
        </text>
      </svg>
    </span>
  );
}
