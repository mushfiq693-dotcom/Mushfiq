"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { prefersReducedMotion } from "@/lib/motion";

type Props = {
  href: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

/** px from the button's edge: tendrils shoot out inside GRAB, snap past SNAP */
const GRAB = 150;
const SNAP = 250;
const STRANDS = 6;

type Strand = {
  spread: number; // offset along the edge, px
  phase: number;
  speed: number; // wobble speed, per strand
  width: number; // base thickness, px
  grip: number; // angle of this strand's grip around the cursor
  delay: number; // ms before it shoots out
  x: number; y: number; // tip
  vx: number; vy: number;
};

/**
 * A glossy black pill. When a mouse comes near, black tendrils shoot out of
 * the nearest edge, grip the cursor and stretch after it; pull too far and
 * they snap and sink back in.
 *
 * The tendrils are drawn on a page-sized canvas (portalled to <body>, so no
 * transformed ancestor can clip or shift it) and the loop only runs while
 * they are out. Touch screens and reduced motion get the button alone.
 */
export function VenomButton({ href, children, onClick }: Props) {
  const btnRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return;
    setLive(true);
  }, []);

  useEffect(() => {
    if (!live) return;
    const btn = btnRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };
    size();

    const strands: Strand[] = Array.from({ length: STRANDS }, (_, i) => ({
      spread: (i - (STRANDS - 1) / 2) * 6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 0.6,
      width: 3.6 + Math.random() * 3,
      grip: (i / STRANDS) * Math.PI * 2 + Math.random() * 0.5,
      delay: i * 35 + Math.random() * 30,
      x: 0, y: 0, vx: 0, vy: 0,
    }));

    let px = -1e4, py = -1e4; // pointer, viewport px
    let grabbing = false;
    let grabStart = 0;
    let raf = 0;
    let running = false;
    let anchorX = 0, anchorY = 0, nx = 0, ny = 1; // edge point nearest the cursor + outward normal
    let dark = false;

    /** nearest point on the pill's outline to (x, y), its outward normal, and the distance (0 inside) */
    const nearest = (r: DOMRect, x: number, y: number) => {
      const rad = r.height / 2;
      const cy = r.top + rad;
      const qx = Math.min(Math.max(x, r.left + rad), r.right - rad);
      let dx = x - qx, dy = y - cy;
      const len = Math.hypot(dx, dy);
      if (len < 0.001) { dx = 0; dy = 1; } else { dx /= len; dy /= len; }
      return { ax: qx + dx * rad, ay: cy + dy * rad, nx: dx, ny: dy, d: Math.max(0, len - rad) };
    };

    /** where a strand's tip rests: on the edge, at its place in the band */
    const homeOf = (s: Strand) => [anchorX - ny * s.spread, anchorY + nx * s.spread] as const;
    const tipsHome = () =>
      strands.every((s) => {
        const [hx, hy] = homeOf(s);
        return Math.hypot(s.x - hx, s.y - hy) < 1.5 && Math.hypot(s.vx, s.vy) < 0.3;
      });

    const drawStrand = (s: Strand, t: number) => {
      // along the edge, so the bundle leaves the button as a band, not a point
      const [ax, ay] = homeOf(s);
      const dx = s.x - ax, dy = s.y - ay;
      const L = Math.hypot(dx, dy);
      if (L < 2) return;
      const ux = dx / L, uy = dy / L; // along the strand
      const taut = Math.min(L / SNAP, 1);
      const wob = Math.min(28, L * 0.24) * (1 - taut * 0.6);
      const w1 = Math.sin(t * 0.006 * s.speed + s.phase) * wob;
      const w2 = Math.sin(t * 0.009 * s.speed + s.phase * 1.7) * wob;
      // leaves along the edge's normal, arrives along the strand
      const c1x = ax + nx * L * 0.35 - uy * w1, c1y = ay + ny * L * 0.35 + ux * w1;
      const c2x = s.x - ux * L * 0.3 - uy * w2, c2y = s.y - uy * L * 0.3 + ux * w2;
      const base = s.width * (1 - taut * 0.4);

      const N = 20;
      const left: number[] = [], right: number[] = [];
      for (let i = 0; i <= N; i++) {
        const k = i / N, m = 1 - k;
        const x = m * m * m * ax + 3 * m * m * k * c1x + 3 * m * k * k * c2x + k * k * k * s.x;
        const y = m * m * m * ay + 3 * m * m * k * c1y + 3 * m * k * k * c2y + k * k * k * s.y;
        // derivative → normal
        const tx = 3 * m * m * (c1x - ax) + 6 * m * k * (c2x - c1x) + 3 * k * k * (s.x - c2x);
        const ty = 3 * m * m * (c1y - ay) + 6 * m * k * (c2y - c1y) + 3 * k * k * (s.y - c2y);
        const tl = Math.hypot(tx, ty) || 1;
        const w = (base * Math.pow(1 - k, 0.7) + 1.1) / 2;
        left.push(x - (ty / tl) * w, y + (tx / tl) * w);
        right.push(x + (ty / tl) * w, y - (tx / tl) * w);
      }
      ctx.beginPath();
      ctx.moveTo(left[0], left[1]);
      for (let i = 2; i < left.length; i += 2) ctx.lineTo(left[i], left[i + 1]);
      for (let i = right.length - 2; i >= 0; i -= 2) ctx.lineTo(right[i], right[i + 1]);
      ctx.closePath();
      ctx.fill();
      // the wet highlight along one side
      ctx.save();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let i = 0; i < left.length * 0.45; i += 2) {
        const x = (left[i] * 2 + right[i]) / 3, y = (left[i + 1] * 2 + right[i + 1]) / 3;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const frame = (t: number) => {
      const r = btn.getBoundingClientRect();
      const n = nearest(r, px, py);
      anchorX = n.ax; anchorY = n.ay; nx = n.nx; ny = n.ny;

      if (!grabbing && n.d < GRAB) { grabbing = true; grabStart = t; }
      else if (grabbing && n.d > SNAP) grabbing = false; // snap

      for (const s of strands) {
        let tx: number, ty: number, k: number, damp: number;
        if (grabbing && t - grabStart > s.delay) {
          // the ends spread round the cursor, like fingers
          tx = px + Math.cos(s.grip) * 9; ty = py + Math.sin(s.grip) * 9;
          k = 0.16; damp = 0.74;
        } else {
          [tx, ty] = homeOf(s);
          k = 0.22; damp = 0.62; // springy: overshoots into bristles as it sinks in
        }
        s.vx = (s.vx + (tx - s.x) * k) * damp;
        s.vy = (s.vy + (ty - s.y) * k) * damp;
        s.x += s.vx; s.y += s.vy;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = "#0a0a0c";
      // on the dark theme a soft pale glow behind the black lets it read
      ctx.shadowColor = dark ? "rgba(200,236,226,0.45)" : "rgba(0,0,0,0.25)";
      ctx.shadowBlur = dark ? 7 : 4;
      ctx.shadowOffsetY = dark ? 0 : 2;
      // where the bundle leaves the button: a swell of the same black
      const out = strands.reduce((m, s) => Math.max(m, Math.hypot(s.x - anchorX, s.y - anchorY)), 0);
      if (out > 2) {
        ctx.beginPath();
        ctx.ellipse(anchorX, anchorY, Math.min(18, 6 + out * 0.07), Math.min(9, 3 + out * 0.04), Math.atan2(nx, -ny), 0, Math.PI * 2);
        ctx.fill();
      }
      for (const s of strands) drawStrand(s, t);

      if (!grabbing && tipsHome()) {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      dark = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tp")) > 0.5;
      // tips start tucked in at the edge
      const r = btn.getBoundingClientRect();
      const n = nearest(r, px, py);
      for (const s of strands) { s.x = n.ax; s.y = n.ay; s.vx = s.vy = 0; }
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX; py = e.clientY;
      if (running) return;
      const n = nearest(btn.getBoundingClientRect(), px, py);
      if (n.d < GRAB) start();
    };
    const onLeave = () => { px = py = -1e4; };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", size);
    };
  }, [live]);

  return (
    <>
      <a ref={btnRef} href={href} className="venom" onClick={onClick}>
        <span className="venom__gloss" aria-hidden="true" />
        <span className="venom__label">{children}</span>
      </a>
      {live && createPortal(<canvas ref={canvasRef} className="venom__goo" aria-hidden="true" />, document.body)}
    </>
  );
}
