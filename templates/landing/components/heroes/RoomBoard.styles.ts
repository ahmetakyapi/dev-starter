/** Styles of `RoomBoard`. Every row shares one column grid, so days line up from header to total. */
export const ROOMS_CSS = `
.rooms { container-type: inline-size; }
.room-row { display: grid; grid-template-columns: 8.5rem minmax(0, 1fr); align-items: center; }
.room-track { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: 100%; }
.room-row .room-track[data-track] { height: 3.5rem; }
.room-cell { grid-row: 1; border-left: 1px solid var(--line-soft); }
.room-stay {
  grid-row: 1; position: relative; z-index: 1; align-self: center; height: 2.75rem; min-width: 0; margin: 0 2px;
  display: flex; align-items: center; gap: .5rem; overflow: hidden; padding: 0 .75rem;
  border-radius: .625rem; text-align: left; white-space: nowrap; cursor: grab; touch-action: pan-y; user-select: none;
  font-size: var(--text-base); font-weight: 600; color: var(--text-strong);
  background: color-mix(in oklab, var(--primary) 22%, var(--overlay));
  transition: box-shadow .15s, background-color .15s;
}
.room-stay:hover { background: color-mix(in oklab, var(--primary) 30%, var(--overlay)); box-shadow: var(--shadow-md); }
.room-lifted { cursor: grabbing; box-shadow: var(--shadow-overlay); }
.room-picked { outline: 2px solid var(--primary); outline-offset: 1px; }
.room-blocker { animation: room-blocker 1.4s var(--ease-brand); }
.room-shake { animation: room-shake .42s ease-in-out; }
.room-initials, .room-first { display: none; }
.room-ghost { grid-row: 1; margin: 2px; border-radius: .75rem; border: 2px dashed var(--primary); background: var(--primary-wash); pointer-events: none; }
.room-ghost-refused { border-color: var(--danger); background: var(--danger-wash); }
.room-target { grid-row: 1; z-index: 0; cursor: pointer; }
.room-target:hover { background: var(--primary-wash); }
.room-row > .room-track.items-end > span { padding-inline: 2px; }
.room-level { transition: height .3s var(--ease-brand); }
.room-request {
  display: flex; flex-direction: column; justify-content: center; min-height: 2.75rem; padding: .25rem .875rem;
  border-radius: .625rem; border: 1.5px dashed color-mix(in oklab, var(--primary) 65%, transparent);
  background: var(--overlay); text-align: left; font-size: var(--text-small); cursor: grab; touch-action: pan-y; position: relative; user-select: none;
}
.room-request:hover { background: color-mix(in oklab, var(--primary) 8%, var(--overlay)); }
@container (max-width: 40rem) {
  .room-row { grid-template-columns: 3.75rem minmax(0, 1fr); }
  .room-row > :first-child { gap: .25rem; }
  .room-row svg { width: 1.25rem; height: 1.5rem; }
  .room-stay { padding: 0; justify-content: center; font-size: var(--text-small); }
  .room-name { display: none; }
  .room-initials { display: inline; }
  .room-stay[data-wide] .room-name { display: inline; }
  .room-stay[data-first] .room-first { display: inline; }
  .room-stay:is([data-wide], [data-first]) .room-initials { display: none; }
}
@keyframes room-shake { 0%, 100% { translate: 0; } 20%, 60% { translate: -6px; } 40%, 80% { translate: 6px; } }
@keyframes room-blocker { 0%, 60% { background: var(--danger-wash); outline: 2px solid var(--danger); } }
@media (prefers-reduced-motion: reduce) { .room-shake { animation: none; } .room-row > .room-track.items-end > span { padding-inline: 2px; }
.room-level { transition: none; } }
`;
