"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

// Natural sizes of the two cutouts. They are the same photo, but the colour
// file is 6px shorter at the bottom: measured from their outlines, colour
// pixel (x, y) sits on black-and-white pixel (x, 56 + (y - 56) * STRETCH).
const BW = { w: 712, h: 1012 };
const COLOUR = { w: 713, h: 1006 };
const STRETCH = 1.00707;

/**
 * Hover the black-and-white hero photo and the area under the cursor turns
 * to colour. Mouse and trackpad only (touch has no hover), so phones never
 * download the colour file for this.
 *
 * Rendered inside .hero__photo, after the black-and-white image.
 */
export function HeroReveal() {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setEnabled(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const lens = lensRef.current;
      const img = imgRef.current;
      const photo = root?.parentElement;
      const bw = photo?.querySelector<HTMLImageElement>(".hero__img");
      if (!root || !lens || !img || !photo || !bw) return;

      const reduced = prefersReducedMotion();
      const dur = reduced ? 0 : 0.45;
      const lensX = gsap.quickTo(lens, "x", { duration: dur, ease: "power3.out" });
      const lensY = gsap.quickTo(lens, "y", { duration: dur, ease: "power3.out" });
      const imgX = gsap.quickTo(img, "x", { duration: dur, ease: "power3.out" });
      const imgY = gsap.quickTo(img, "y", { duration: dur, ease: "power3.out" });

      // Where the colour photo sits in the photo box: on the black-and-white
      // one, which is drawn with object-fit: contain, anchored at the bottom.
      let colLeft = 0;
      let colTop = 0;
      let r = 0;
      const measure = () => {
        const w = bw.offsetWidth;
        const h = bw.offsetHeight;
        const s = Math.min(w / BW.w, h / BW.h);
        colLeft = (w - BW.w * s) / 2;
        colTop = h - BW.h * s + (56 - 56 * STRETCH) * s;
        img.style.width = `${COLOUR.w * s}px`;
        img.style.height = `${COLOUR.h * STRETCH * s}px`;
        r = lens.offsetWidth / 2;
      };

      let last: { x: number; y: number } | null = null;
      const aim = (instant: boolean) => {
        if (!last) return;
        const box = photo.getBoundingClientRect();
        const x = last.x - box.left - r;
        const y = last.y - box.top - r;
        if (instant) {
          gsap.set(lens, { x, y });
          gsap.set(img, { x: colLeft - x, y: colTop - y });
        }
        // the colour photo moves against the lens, so it stays in register
        lensX(x);
        lensY(y);
        imgX(colLeft - x);
        imgY(colTop - y);
      };

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        measure();
        last = { x: e.clientX, y: e.clientY };
        aim(true);
        gsap.to(lens, { opacity: 1, duration: 0.25, ease: "power1.out", overwrite: "auto" });
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        last = { x: e.clientX, y: e.clientY };
        aim(false);
      };
      const onLeave = () => {
        last = null;
        gsap.to(lens, { opacity: 0, duration: 0.3, ease: "power1.in", overwrite: "auto" });
      };
      // the photo drifts with the parallax while the cursor rests
      const onScroll = () => aim(false);

      photo.addEventListener("pointerenter", onEnter);
      photo.addEventListener("pointermove", onMove);
      photo.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        photo.removeEventListener("pointerenter", onEnter);
        photo.removeEventListener("pointermove", onMove);
        photo.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", onScroll);
      };
    },
    { dependencies: [enabled], scope: rootRef },
  );

  if (!enabled) return null;
  return (
    <div ref={rootRef} className="reveal" aria-hidden="true">
      <div ref={lensRef} className="reveal__lens">
        <Image
          ref={imgRef}
          className="reveal__img"
          src="/images/toji-color.webp"
          alt=""
          width={COLOUR.w}
          height={COLOUR.h}
          sizes="(max-width: 820px) 70vw, 36vw"
        />
      </div>
    </div>
  );
}
