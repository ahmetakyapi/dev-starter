/**
 * Digits that roll when the value changes (`RollingNumber` only rolls on load). The first
 * render is the finished figure; reduced motion swaps the digits without travel.
 */
export function LiveDigits({ value }: { value: string }) {
  const chars = [...value];
  return (
    <span className="live-digits">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((char, index) => {
          // Keyed from the right, so the units digit stays the units digit when the length changes.
          const place = chars.length - index;
          return /\d/.test(char) ? (
            <span key={place} className="live-window">
              <span className="live-strip" style={{ transform: `translateY(${Number(char) * -1}em)`, transitionDelay: `${place * 35}ms` }}>
                {"0123456789".split("").map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={place}>{char}</span>
          );
        })}
      </span>
      <style href="hero-live-digits" precedence="default">{`
.live-digits { display: inline-block; line-height: 1; white-space: nowrap; }
.live-window { display: inline-block; height: 1em; overflow: visible clip; }
.live-strip { display: flex; flex-direction: column; transition: transform .55s var(--ease-brand); }
.live-strip > span { display: block; height: 1em; text-align: center; }
@media (prefers-reduced-motion: reduce) { .live-strip { transition: none; } }`}</style>
    </span>
  );
}
