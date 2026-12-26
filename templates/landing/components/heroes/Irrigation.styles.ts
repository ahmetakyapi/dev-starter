export const IRRIGATION_CSS = `
.irr-sky { position: relative; height: 6.25rem; margin-top: .25rem; background: linear-gradient(to bottom, transparent, color-mix(in oklab, var(--primary) 9%, var(--page-bg))); }
.irr-land { background: linear-gradient(to bottom, color-mix(in oklab, var(--success) 30%, var(--page-bg)), color-mix(in oklab, var(--success) 12%, var(--page-bg)) 30%, var(--page-bg)); overflow: clip; }
.irr-forecast { position: absolute; left: .75rem; top: .5rem; white-space: nowrap; border-radius: 999px; background: var(--overlay); padding: .25rem .75rem; font-size: .8125rem; color: var(--text-body); box-shadow: var(--shadow-sm); }
.irr-dock { padding-top: .875rem; }
@media (min-width: 48rem) { .irr-forecast { left: auto; right: calc(50% + 3rem); top: 1.5rem; } }
.irr-plot { cursor: pointer; }
.irr-chip { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 2.75rem; min-width: 4.5rem; padding: .25rem .625rem; border: 0; border-radius: .75rem; background: var(--overlay); box-shadow: var(--shadow-md); cursor: pointer; line-height: 1.25; transition: transform .16s ease, box-shadow .16s ease; }
.irr-chip:hover { transform: translate(-50%, calc(-50% - 2px)); }
.irr-chip:active { transform: translate(-50%, -50%) scale(.97); }
.irr-chip:focus-visible { outline: 2px solid var(--line-focus); outline-offset: 2px; }
.irr-chip-on { box-shadow: 0 0 0 2px var(--primary), var(--shadow-md); }
.irr-chip-name { font-size: .75rem; font-weight: 500; color: var(--text-muted); white-space: nowrap; }
.irr-chip-value { display: inline-flex; align-items: center; gap: .25rem; font-size: .9375rem; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--text-strong); }
.irr-chip-value svg { width: .875rem; height: .875rem; color: var(--primary-ink); }
.irr-chip-dry .irr-chip-value, .irr-chip-dry .irr-chip-value svg { color: var(--warning); }
.irr-flow { animation: irr-flow .9s linear infinite; }
@keyframes irr-flow { to { stroke-dashoffset: 40; } }
.irr-time { display: inline-flex; min-height: 2.75rem; min-width: 4.25rem; align-items: center; justify-content: center; border-radius: 999px; font-size: .9375rem; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--text-body); cursor: pointer; transition: background-color .16s ease; }
.irr-time:has(input:checked) { background: var(--primary); color: var(--on-primary); }
.irr-time:has(input:focus-visible) { outline: 2px solid var(--line-focus); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .irr-flow { animation: none; } .irr-chip { transition: none; } }
`;
