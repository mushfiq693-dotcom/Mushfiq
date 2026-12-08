"use client";

import type { Door as DoorData } from "@/content/doors";
import { site } from "@/content/site";

type Props = {
  door: DoorData;
  /** which side of the door the services panel appears on (desktop) */
  panelSide: "left" | "right";
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onTap: () => void;
  /** click / Enter / second tap: walk through the door */
  onEnter: () => void;
};

/**
 * One door. Layers, outermost first:
 *   .door__rise   scroll-entrance transform (GSAP, in DoorsSection)
 *   .door__frame  arched opening; holds the warm room light behind the leaf
 *   .door__leaf   the button; swings -18° on its left hinge when open
 * It opens on mouse hover, keyboard focus, or a tap on touch screens.
 * Clicking (or Enter) walks through it; on touch the first tap opens it
 * and the second walks through.
 */
export function Door({ door, panelSide, open, onOpen, onClose, onTap, onEnter }: Props) {
  const panelId = `door-panel-${door.id}`;

  return (
    <li
      className="door"
      data-door={door.id}
      data-open={open}
      data-panel={panelSide}
      style={{ "--door": `var(--door-${door.order})`, "--on-door": `var(--on-door-${door.order})` } as React.CSSProperties}
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onClose()}
    >
      <div className="door__rise">
        <span className="door__spot" aria-hidden="true" />
        <span className="door__lamp" aria-hidden="true" />

        <div className="door__frame">
          <span className="door__room" aria-hidden="true" />
          {/* the doorway goes dark as the camera flies through it */}
          <span className="door__dark" aria-hidden="true" />
          <button
            type="button"
            className="door__leaf"
            aria-label={`Enter ${door.roomTitle}`}
            aria-describedby={panelId}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && onOpen()}
            onBlur={onClose}
            onClick={() => {
              // Touch screens can't hover, so the first tap opens the door.
              if (!open && window.matchMedia("(hover: none)").matches) onTap();
              else onEnter();
            }}
          >
            <span className="door__plate">{door.nameplate}</span>
            <span className="door__handle" aria-hidden="true">
              <span className="door__lever" />
              <span className="door__rose" />
              <span className="door__key" />
            </span>
            <span className="door__pill" aria-hidden="true">
              <span className="door__pill-pointer">{site.doorPill.pointer}</span>
              <span className="door__pill-touch">{site.doorPill.touch}</span>
            </span>
          </button>
          <span className="door__sliver" aria-hidden="true" />
        </div>

        <span className="door__spill" aria-hidden="true" />
        <span className="door__pool" aria-hidden="true" />
      </div>

      {/* a door hanger on a brass nail beside the door; it swings in when
          the door opens (desktop). On phones it's plain text under the door. */}
      <div className="door__panel" id={panelId}>
        <span className="door__nail" aria-hidden="true" />
        <span className="door__hole" aria-hidden="true" />
        <p className="door__panel-title">{door.roomTitle}</p>
        <p className="door__panel-sub">{door.roomSubtitle}</p>
        <ul className="door__services">
          {door.services.map((s, i) => (
            <li key={s} style={{ "--i": i } as React.CSSProperties}>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
