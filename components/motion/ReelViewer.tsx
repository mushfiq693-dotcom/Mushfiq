"use client";

import { useEffect, useRef } from "react";
import { motionCopy, type Reel } from "@/content/reels";
import { useLockScroll } from "@/components/providers/SmoothScroll";

/**
 * One reel, full size, with sound and controls. A native <dialog> (focus
 * trap, Esc, inert page; focus goes back to whatever opened it).
 */
export function ReelViewer({ reel, onClose }: { reel: Reel | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lockScroll = useLockScroll();

  useEffect(() => {
    const d = ref.current!;
    if (reel && !d.open) {
      d.showModal();
      lockScroll(true);
      const v = videoRef.current;
      // opened by a click, so sound is allowed; if not, start muted
      v?.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    } else if (!reel && d.open) {
      d.close();
    }
  }, [reel, lockScroll]);

  // never leave the page locked if this unmounts while open
  useEffect(() => () => lockScroll(false), [lockScroll]);

  return (
    <dialog
      ref={ref}
      className="reel-view"
      aria-label={reel?.title}
      onClose={() => {
        lockScroll(false);
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()} // backdrop
    >
      {reel && (
        <div className="reel-view__in" style={{ "--ar": reel.width / reel.height } as React.CSSProperties}>
          <video
            ref={videoRef}
            key={reel.id}
            className="reel-view__video"
            src={reel.src}
            poster={reel.poster}
            controls
            playsInline
          />
          <p className="reel-view__cap">
            <b>{reel.title}</b>
            <span>
              {reel.meta}
              {!reel.sound && ` · ${motionCopy.silent}`}
            </span>
          </p>
          <button type="button" className="reel-view__close" aria-label={motionCopy.close} onClick={onClose} autoFocus>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3.5 3.5 9 9m0-9-9 9" />
            </svg>
          </button>
        </div>
      )}
    </dialog>
  );
}
