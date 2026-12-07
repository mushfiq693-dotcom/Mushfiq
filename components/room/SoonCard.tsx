/** Placeholder for a room with nothing in it yet: a door left ajar. */
export function SoonCard({ label, title, text }: { label: string; title: string; text: string }) {
  return (
    <article className="card card--soon">
      <div className="card__text">
        <p className="card__label">
          <span className="card__label-dot" aria-hidden="true" />
          {label}
        </p>
        <h2 className="card__name">{title}</h2>
        <p className="card__desc">{text}</p>
      </div>
      <div className="card__visual" aria-hidden="true">
        <div className="ajar">
          <span className="ajar__light" />
          <span className="ajar__leaf" />
          <span className="ajar__spill" />
        </div>
      </div>
      <span className="card__shade" aria-hidden="true" />
    </article>
  );
}
