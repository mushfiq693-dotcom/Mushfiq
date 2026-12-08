"use client";

import { useEffect, useState } from "react";

type Props = { timeZone: string; place: string };

/** Live local time in the given zone. Renders after mount to avoid SSR/client mismatch. */
export function LocalClock({ timeZone, place }: Props) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    // Re-render on the next minute boundary, then every minute.
    let interval: ReturnType<typeof setInterval> | undefined;
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60_000);
    }, msToNextMinute);
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true })
        .format(now)
        .toLowerCase()
    : null;
  const date = now
    ? new Intl.DateTimeFormat("en-GB", { timeZone, day: "numeric", month: "short", year: "numeric" }).format(now)
    : null;

  return (
    <div className="clock">
      <span>
        <span className="clock__label">Local time </span>
        <time className="clock__time" suppressHydrationWarning>
          {time ?? "--:--"}
        </time>
        {/* the place isn't shown, but "local time" needs it to mean anything */}
        <span className="sr-only"> in {place}</span>
      </span>
      {date && <span className="clock__date">{date}</span>}
    </div>
  );
}
