/** Styles of `DueWeek`. The piles stand on one shelf line; the chosen day takes the accent. */
export const DUE_CSS = `
.due-figure { font-size: clamp(5.5rem, 17vw, 11.5rem); line-height: 1; letter-spacing: -0.055em; }
.due-week { touch-action: pan-y; }
.due-day {
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: .5rem;
  padding: .5rem .25rem 0; border-radius: .625rem .625rem 0 0; cursor: pointer; transition: background-color .15s;
}
.due-day:hover, .due-day[data-on] { background: var(--primary-wash); }
.due-day:focus-visible { outline: 2px solid var(--primary); outline-offset: -2px; }
.due-count { font-size: var(--text-small); font-weight: 600; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.due-pile { display: flex; flex-direction: column-reverse; gap: 2px; width: min(100%, 6.5rem); transition: translate .25s var(--ease-brand); }
.due-day:active .due-pile { translate: 0 1px; }
.due-day[data-on] .due-pile { translate: 0 -4px; }
.due-slip { height: 5px; border-radius: 1.5px; background: color-mix(in oklab, var(--primary) 46%, var(--page-bg)); transition: background-color .2s; }
.due-slip:last-child {
  height: 8px; border-radius: 0;
  clip-path: polygon(0 30%, 10% 0, 20% 30%, 30% 0, 40% 30%, 50% 0, 60% 30%, 70% 0, 80% 30%, 90% 0, 100% 30%, 100% 100%, 0 100%);
}
.due-day[data-dim] .due-slip { background: color-mix(in oklab, var(--text-strong) 16%, var(--page-bg)); }
.due-day[data-on] .due-slip { background: var(--primary); }
.due-day[data-on] .due-count { color: var(--primary-ink); }
.due-name { padding-bottom: .5rem; font-size: var(--text-small); color: var(--text-muted); }
.due-day[data-on] .due-name { color: var(--text-strong); font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .due-pile { transition: none; } }
`;
