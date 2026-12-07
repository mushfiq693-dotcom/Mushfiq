const DIGITS = "0123456789".split("");

/**
 * A number on rolling wheels. Each digit is a strip 0–9 inside a 1em
 * window; changing the value slides each strip to its new digit (CSS
 * transition). Going back in time (6 → 5) rolls the digit downward.
 */
export function Odometer({ value }: { value: number }) {
  const chars = String(value).split("");
  return (
    <span className="odo">
      {chars.map((c, i) => (
        <span key={chars.length - i} className="odo__wheel" style={{ "--i": chars.length - 1 - i } as React.CSSProperties}>
          <span className="odo__strip" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
            {DIGITS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
