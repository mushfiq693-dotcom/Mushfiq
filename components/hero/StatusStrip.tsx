"use client";

import { site } from "@/content/site";
import { useScrollTo } from "@/components/providers/SmoothScroll";

export function StatusStrip() {
  const scrollTo = useScrollTo();
  const [available, based, scroll] = site.statusStrip;

  return (
    <div className="strip" data-enter="strip">
      <span>
        <span className="dot dot--live" aria-hidden="true" />
        {available}
      </span>
      <span>{based}</span>
      <a
        href="#doors"
        onClick={(e) => {
          e.preventDefault();
          scrollTo("#doors");
        }}
      >
        {scroll}
      </a>
    </div>
  );
}
