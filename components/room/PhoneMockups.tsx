import Image from "next/image";

type Screen = { src: string; alt: string };

/** Up to three phones, fanned out; the middle one sits in front. */
export function PhoneMockups({ screens, priority }: { screens: Screen[]; priority?: boolean }) {
  const shown = screens.slice(0, 3);
  return (
    <div className="phones" data-count={shown.length}>
      {shown.map((s, i) => (
        <figure key={s.src} className="phone" style={{ "--n": i } as React.CSSProperties}>
          <div className="phone__screen">
            <Image src={s.src} alt={s.alt} width={390} height={844} sizes="(max-width: 767px) 32vw, 190px" priority={priority} />
          </div>
          <span className="phone__island" aria-hidden="true" />
        </figure>
      ))}
    </div>
  );
}
