"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * A desktop monitor (CSS). The screenshot slowly scrolls inside the screen
 * and back, so the page looks alive. The travel distance comes from the
 * image's real proportions, so any tall full-page capture works.
 */
export function MonitorMockup({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const pageRef = useRef<HTMLDivElement>(null);

  const measure = (img: HTMLImageElement) => {
    if (!img.naturalWidth || !pageRef.current) return;
    pageRef.current.style.setProperty("--img-ratio", String(img.naturalHeight / img.naturalWidth));
  };

  // The image may have loaded before hydration attached onLoad.
  useEffect(() => {
    const img = pageRef.current?.querySelector("img");
    if (img?.complete) measure(img);
  }, []);

  return (
    <figure className="monitor">
      <div className="monitor__body">
        <div className="monitor__screen">
          <div ref={pageRef} className="monitor__page">
            <Image
              src={src}
              alt={alt}
              width={0}
              height={0}
              sizes="(max-width: 767px) 90vw, 560px"
              priority={priority}
              onLoad={(e) => measure(e.currentTarget)}
            />
          </div>
        </div>
      </div>
      <div className="monitor__neck" aria-hidden="true" />
      <div className="monitor__foot" aria-hidden="true" />
    </figure>
  );
}
