/**
 * Storybook'ta landing şablonunun `lib/site.ts` yerine geçer (`main.ts` →
 * `landingSiteStub`). Şablon dosyası `PROJECT_NAME` / `PROJECT_DESCRIPTION`
 * yer tutucularını taşımak ZORUNDA: `/new-project` onları değiştirir. Katalog
 * ise ham yer tutucu göstermesin diye burada kurgusal bir marka durur.
 * Ad uydurmadır; gerçek proje adı yazılmaz (taste.md → Asla).
 *
 * Dışa aktarılanlar şablon dosyasıyla aynı: imza değişirse ikisi birlikte.
 */

export const SITE_NAME = "Sıravan";
export const SITE_DESCRIPTION = "E-posta, form ve sohbetten gelen her iş bir listede; sahibi ve tarihi belli.";

export const OPEN_GRAPH = { type: "website", siteName: SITE_NAME, locale: "tr_TR" } as const;

export const SITE_URL = "http://localhost:3000";

export const INDEXABLE = false;
