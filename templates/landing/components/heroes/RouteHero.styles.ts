/** Styles of `RouteHero`. The camera: a world wider than a phone slides to keep `--vx` centred. */
export const ROUTE_CSS = `
.route-view { container-type: inline-size; }
.route-world {
  --w: max(100cqw, 62rem);
  position: relative;
  width: var(--w);
  transform: translateX(clamp(100cqw - var(--w), 50cqw - var(--w) * var(--vx), 0px));
  transition: transform .4s var(--ease-brand);
}
/* The map runs on past a phone's edge: it fades there, so a stop half out of view is not a cut one. */
@media (max-width: 63.99rem) {
  .route-view { mask-image: linear-gradient(90deg, transparent, black 3.5rem, black calc(100% - 3.5rem), transparent); }
}
.route-pin { position: absolute; display: grid; justify-items: center; pointer-events: none; }
.route-pin-above { transform: translate(-50%, calc(-100% - 1.5rem)); }
.route-pin-below { transform: translate(-50%, 1.5rem); }
.route-pin-above > *::after, .route-pin-below > *::after {
  content: ""; position: absolute; left: calc(50% - 1px); width: 2px; height: .75rem;
  background: color-mix(in oklab, var(--text-strong) 34%, transparent);
}
.route-pin > * { position: relative; }
.route-pin-above > *::after { top: 100%; }
.route-pin-below > *::after { bottom: 100%; }
.route-card { border: 1px solid var(--line); transition: border-color .2s; }
.route-card-late { border-color: var(--warning); }
.route-ping { opacity: .22; transform-box: fill-box; transform-origin: center; }
.route-range { appearance: none; width: 100%; height: 2.75rem; background: none; cursor: grab; }
.route-range:active { cursor: grabbing; }
.route-range:focus-visible { outline: none; }
.route-range::-webkit-slider-runnable-track {
  height: .5rem; border-radius: 1rem;
  background: linear-gradient(90deg, var(--primary) var(--done), var(--chart-track) var(--done));
}
.route-range::-moz-range-track { height: .5rem; border-radius: 1rem; background: var(--chart-track); }
.route-range::-moz-range-progress { height: .5rem; border-radius: 1rem; background: var(--primary); }
.route-range::-webkit-slider-thumb {
  appearance: none; width: 1.75rem; height: 1.75rem; margin-top: -.625rem; border-radius: 50%;
  background: var(--overlay); border: 7px solid var(--primary); box-shadow: var(--shadow-md);
}
.route-range::-moz-range-thumb { width: .875rem; height: .875rem; border-radius: 50%; background: var(--overlay); border: 7px solid var(--primary); }
.route-range:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--primary); outline-offset: 3px; }
.route-range:focus-visible::-moz-range-thumb { outline: 2px solid var(--primary); outline-offset: 3px; }
/* Ticks sit under the thumb's travel, which is inset by half a thumb on each side. */
.route-ticks { position: relative; height: 1.125rem; margin: -.25rem .875rem 0; }
.route-ticks span {
  position: absolute; left: calc(var(--at) * 100%); translate: -50% 0; white-space: nowrap;
  font-size: var(--text-micro); color: var(--text-muted);
}
.route-ticks span[data-edge="start"] { translate: -.875rem 0; }
.route-ticks span[data-edge="end"] { translate: calc(-100% + .875rem) 0; }
.route-ping { animation: route-ping 1.8s var(--ease-brand) 3; }
@keyframes route-ping { from { transform: scale(.5); opacity: .5; } to { transform: scale(1.3); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .route-ping { animation: none; } .route-world { transition: none; } }
`;
