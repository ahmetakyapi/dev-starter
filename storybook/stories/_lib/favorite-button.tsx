import { Star } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { isFavorite, onFavorites, readFavorites, toggleFavorite, type Place } from "../../.storybook/favorites";
import { KINDS, type Example } from "../examples/catalog";

export const useFavorites = () => useSyncExternalStore(onFavorites, readFavorites, readFavorites);

export const placeOf = (example: Example): Place => ({ path: `/story/${KINDS[example.kind].slug}--overview`, name: example.name, example: example.id });

const POP = `
@keyframes ds-star-pop { 0%, 100% { scale: 1; } 45% { scale: 1.25; } }
.ds-star[data-on] svg { animation: ds-star-pop 260ms cubic-bezier(.22,1,.36,1); }
@media (prefers-reduced-motion: reduce) { .ds-star[data-on] svg { animation: none; } }`;

/** A star that keeps the place in the sidebar's "Favoriler" list. The shape says it, not only the colour. */
export function FavoriteButton({ place, className }: { place: Place; className?: string }) {
  const on = isFavorite(place, useFavorites());
  const label = on ? "Favorilerden Çıkar" : "Favorilere Ekle";
  return (
    <>
      <style href="ds-star" precedence="default">
        {POP}
      </style>
      <Tooltip label={label} side="bottom">
        <button
          type="button"
          aria-label={`Favorilere Ekle: ${place.name}`}
          aria-pressed={on}
          data-on={on || undefined}
          onClick={() => toggleFavorite(place)}
          className={cn(
            "ds-star inline-flex size-11 shrink-0 items-center justify-center rounded-md transition-[color,background-color,opacity] hover:bg-surface-raised hover:text-strong active:scale-[0.95] pointer-fine:size-9",
            on ? "text-strong" : "text-muted",
            className,
          )}
        >
          <Star aria-hidden className={cn("size-4.5", on && "fill-current")} />
        </button>
      </Tooltip>
    </>
  );
}
