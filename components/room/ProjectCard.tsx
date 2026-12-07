import type { Project } from "@/content/projects";
import { site } from "@/content/site";
import { MonitorMockup } from "./MonitorMockup";
import { PhoneMockups } from "./PhoneMockups";

/** One project: the story on the left, the thing itself on the right. */
export function ProjectCard({ project: p, priority }: { project: Project; priority?: boolean }) {
  const labelId = `project-${p.name.toLowerCase().replace(/\W+/g, "-")}`;

  return (
    <article className="card" aria-labelledby={labelId}>
      <div className="card__text">
        <p className="card__label">
          <span className="card__label-dot" aria-hidden="true" />
          {p.label}
        </p>
        <h2 id={labelId} className="card__name">
          {p.name}
        </h2>
        <p className="card__subtitle">{p.subtitle}</p>
        <p className="card__desc">{p.description}</p>
        <ul className="card__tags" aria-label="Built with">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {p.link ? (
          <a className="btn card__cta" href={p.link} target="_blank" rel="noopener noreferrer">
            {site.room.visit}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span className="card__cta card__cta--soon" aria-disabled="true">
            {site.room.linkSoon}
          </span>
        )}
      </div>

      <div className="card__visual">
        {p.mockup === "phone" ? (
          <PhoneMockups screens={p.screens ?? [{ src: p.screenshot, alt: p.screenshotAlt }]} priority={priority} />
        ) : (
          <MonitorMockup src={p.screenshot} alt={p.screenshotAlt} priority={priority} />
        )}
      </div>
      <span className="card__shade" aria-hidden="true" />
    </article>
  );
}
