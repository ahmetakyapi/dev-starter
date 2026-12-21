/// <reference types="vite/client" />
import { GROUP_OF, type GroupId } from "./_data";

/**
 * Kapsam ELLE YAZILMAZ (showcase/Coverage.stories.tsx ile aynı yöntem):
 *   1. `snippets/ui/*.tsx`: kataloğun bütün bileşen dosyaları (vitrin/ hariç).
 *   2. Bu klasörün kaynak dosyaları (ham metin): içlerindeki
 *      `@/components/ui/<ad>` içe aktarımları.
 * Bir snippet eklenip bu sayfada kullanılmazsa rozet 73/74'e düşer ve dizinde kırmızı görünür.
 */
export const SNIPPETS = Object.keys(import.meta.glob("../../../snippets/ui/*.tsx"))
  .map((path) => path.split("/").pop()!.replace(/\.tsx$/, ""))
  .sort((a, b) => a.localeCompare(b, "tr-TR"));

const SOURCES = import.meta.glob("./*.tsx", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const IMPORTED = new Set<string>();
for (const text of Object.values(SOURCES)) {
  for (const match of text.matchAll(/from\s+["']@\/components\/ui\/([\w-]+)["']/g)) {
    if (SNIPPETS.includes(match[1])) IMPORTED.add(match[1]); // şablonun kendi Button'ı kapsam dışı
  }
}

export const USED = SNIPPETS.filter((name) => IMPORTED.has(name));
export const COVERED = USED.length;
export const TOTAL = SNIPPETS.length;

/** Paket kitindeki bileşen sayısı: elle yazılmaz, `packages/@ahmet/ui/src/kit/`ten sayılır. */
export const KIT_COUNT = Object.keys(import.meta.glob("../../../packages/@ahmet/ui/src/kit/*.tsx")).length;

/** Sınıflandırılmamış dosya (yeni snippet, grubu yok): dizinde "Grupsuz" altında görünür. */
export const UNGROUPED = SNIPPETS.filter((name) => !GROUP_OF[name]);
export const inGroup = (group: GroupId) => SNIPPETS.filter((name) => GROUP_OF[name] === group);

/** Dizindeki bağlantı: çoğu bileşenin kendi kuyusu var; bloğun içinde yaşayanlar bloğa gider. */
const ANCHOR_OVERRIDE: Record<string, string> = {
  "chat-thread": "b-app-shell",
  "chat-composer": "b-app-shell",
  "agent-plan": "b-app-shell",
  "use-delayed-flag": "b-route-progress",
};
export const anchorOf = (name: string) => `#${ANCHOR_OVERRIDE[name] ?? `b-${name}`}`;

/** Katalogdaki hikaye sayısı: bütün hikaye dosyalarındaki `export const X: Story` bildirimleri. */
const STORY_SOURCES = import.meta.glob("../**/*.stories.tsx", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
export const STORY_COUNT = Object.values(STORY_SOURCES).reduce((n, text) => n + (text.match(/^export const \w+\s*:\s*Story\b/gm)?.length ?? 0), 0);
export const STORY_FILES = Object.keys(STORY_SOURCES).length;

/** Bileşenin kendi sayfası (`snippets/ui` dosya adı → hikaye kimliği), elle yazılmaz:
 *  önce hikaye dosyasının `id`si dosya adıyla aynı olan; yoksa `component:` alanı o
 *  dosyadan içe aktarılan hikaye. Bulunamayan bileşenin adı bağlantısız kalır. */
const META_IDS: { id: string; file?: string }[] = [];
for (const text of Object.values(STORY_SOURCES)) {
  const head = text.match(/^const meta[\s\S]*?\n\}/m)?.[0] ?? "";
  const id = head.match(/^\s+id:\s*"([^"]+)"/m)?.[1];
  if (!id) continue;
  const comp = head.match(/^\s+component:\s*(\w+)/m)?.[1];
  const file = comp ? text.match(new RegExp(`import\\s*\\{[^}]*\\b${comp}\\b[^}]*\\}\\s*from\\s*["']@/components/ui/([\\w-]+)["']`))?.[1] : undefined;
  META_IDS.push({ id, file });
}
export const PAGE_OF: Record<string, string> = Object.fromEntries(
  SNIPPETS.flatMap((name) => {
    const hit = META_IDS.find((m) => m.id === name) ?? META_IDS.find((m) => m.file === name);
    return hit ? [[name, hit.id]] : [];
  }),
);
