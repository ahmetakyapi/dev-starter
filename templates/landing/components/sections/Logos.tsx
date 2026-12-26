import { Pause, Play } from "lucide-react";
import { logos } from "@/lib/content";

/*
 * Logo strip: the only moving strip on the page. CSS animation, no JavaScript.
 * It stops on hover and with the checkbox below; with reduced motion it is
 * still and wrapped, and the control is hidden (app/landing.css).
 *
 * The marks are invented for the invented company names: one per name, one
 * colour (`currentColor`), drawn on the same 28 box. Swap them for the real
 * SVG logos of real customers.
 */

/** One mark per entry of `logos.names`, in the same order. */
const MARKS = [
  // Kuzey Lojistik: two stacked chevrons heading north.
  <path key="north" d="M4 15 14 5l10 10h-6l-4-4-4 4zm0 9 10-10 10 10h-6l-4-4-4 4z" />,
  // Mavera: two waves.
  <path key="wave" d="M2 12c4-7 8-7 12 0s8 7 12 0v7c-4 7-8 7-12 0s-8-7-12 0z" />,
  // Ilgaz Gıda: a ridge with a sun behind it.
  <path key="ridge" d="M2 24 11 9l5 8 3-5 7 12zM21 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" />,
  // Pervane: three blades around a hub.
  <path key="blades" d="M14 13C9 9 10 2 16 2c4 0 4 6-2 11zm1 2c6-2 12 2 9 7-2 3-8 1-9-7zm-2 0c-1 6-7 10-10 5-2-3 3-7 10-5z" />,
  // Lodos Yazılım: wind lines bent at the end.
  <path key="wind" d="M2 9h15a3 3 0 1 0-3-3M2 15h21a3.5 3.5 0 1 1-3.5 3.5M2 21h10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />,
  // Demirhan: two interlocked squares.
  <path key="links" d="M3 3h16v16H3zm4 4v8h8V7zM12 12h13v13H12v-4h9v-5h-9z" fillRule="evenodd" />,
  // Selvi Sağlık: a cypress and its twin leaf.
  <path key="cypress" d="M10 2c6 6 7 14 1 20v4H9v-4C3 16 4 8 10 2zm11 8c4 4 4.5 9 .5 13V26h-2v-3c-3-4-2-9 1.5-13z" />,
  // Karafil: five petals of a clove flower.
  <g key="petals">{[0, 72, 144, 216, 288].map((turn) => <path key={turn} d="M14 13C10 9 10 3 14 2c4 1 4 7 0 11z" transform={`rotate(${turn} 14 14)`} />)}</g>,
];

function LogoMark({ name, index }: { name: string; index: number }) {
  return (
    <span className="flex shrink-0 items-center gap-2.5 text-muted transition-colors hover:text-strong">
      <svg viewBox="0 0 28 28" aria-hidden fill="currentColor" className="size-7">
        {MARKS[index % MARKS.length]}
      </svg>
      <span className="text-lead font-semibold tracking-[-0.02em] whitespace-nowrap">{name}</span>
    </span>
  );
}

function Lap({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-16 pr-16">
      {logos.names.map((name, index) => (
        <li key={name}>
          <LogoMark name={name} index={index} />
        </li>
      ))}
    </ul>
  );
}

export function Logos() {
  return (
    <section aria-labelledby="logolar" className="marquee-section py-12 sm:py-16">
      <h2 id="logolar" className="px-4 text-center text-base font-medium tracking-normal text-muted">
        {logos.title}
      </h2>
      <div className="marquee mt-7 overflow-clip">
        {/* İki özdeş tur: şerit yarısı kadar kayınca başa döner, dikiş görünmez.
            İkinci tur ekran okuyucuya gizli; isimler bir kez okunur. */}
        <div className="marquee-track gap-y-6">
          <Lap />
          <Lap hidden />
        </div>
      </div>
      {/* WCAG 2.2.2: beş saniyeden uzun kendiliğinden hareket sayfada
          durdurulabilmeli. Üzerine gelme klavyede ve dokunmatikte yok, şeritte
          odaklanacak öğe de yok (`:focus-within` hiç tetiklenmez); gerçek
          denetim bu kutu. JavaScript'siz: işaretlenince CSS durdurur. */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 px-4">
      <label className="marquee-pause flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full px-3 text-small font-semibold text-muted transition-colors hover:text-strong has-checked:text-strong has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-focus motion-reduce:hidden [&_svg]:size-4">
        <input type="checkbox" className="peer sr-only" />
        <Pause aria-hidden className="peer-checked:hidden" />
        <Play aria-hidden className="hidden peer-checked:block" />
        {/* The words follow the icon; the hidden one is out of the accessible name too. */}
        <span className="peer-checked:hidden">{logos.pause}</span>
        <span className="hidden peer-checked:inline">{logos.resume}</span>
      </label>
        <p className="text-small text-muted">{logos.note}</p>
      </div>
    </section>
  );
}
