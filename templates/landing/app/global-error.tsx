"use client";

/**
 * Son çare: kök layout çöktüğünde devreye girer ve onun YERİNE geçer.
 *
 * Kendi `<html>` ve `<body>`sini basmak zorunda; globals.css'in yüklendiğine
 * güvenilemez. Renkler bu yüzden satır içi ve tema çerezi okunamadığı için
 * işletim sistemi tercihine (`prefers-color-scheme`) bakılır. Token
 * tekrarı bilinçli bir istisna; değerler globals.css'teki `signature` paletiyle aynı.
 */

const STYLES = `
:root{color-scheme:light dark;--bg:#ffffff;--fg:#0a0a0a;--soft:#525252;--btn:#0d74c4;--on:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#0c0c0d;--fg:#f5f5f5;--soft:#a1a1a1;--btn:#35b8ff;--on:#06121f}}
body{margin:0;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,sans-serif;padding:5rem 1.5rem}
main{max-width:36rem;text-align:center}
small{display:block;font:500 .8125rem ui-monospace,monospace;letter-spacing:.04em;color:var(--soft);margin-bottom:.5rem}
h1{font-size:clamp(2rem,6vw,3.25rem);line-height:1.1;letter-spacing:-.02em;margin:0 0 1rem;text-wrap:balance}
p{color:var(--soft);margin:0 auto;max-width:28rem;font-size:1.125rem}
button{margin-top:2rem;min-height:44px;padding:0 1.25rem;border:0;border-radius:.75rem;background:var(--btn);color:var(--on);font:600 .875rem system-ui,sans-serif;cursor:pointer}
code{display:block;margin-top:3rem;padding-top:1.5rem;border-top:1px solid color-mix(in srgb,var(--soft) 25%,transparent);font-size:.8125rem;color:var(--soft)}
`;

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="tr">
      <head>
        <title>Uygulama Şu An Açılamıyor</title>
        <style>{STYLES}</style>
      </head>
      <body>
        <main>
          <small>Kök Hata</small>
          <h1>Uygulama Şu An Açılamıyor</h1>
          <p>Sorun bizim tarafımızda. Tekrar dene; sorun sürerse birazdan yeniden bak.</p>
          <button type="button" onClick={() => retry()}>
            Tekrar Dene
          </button>
          {error.digest ? <code>Hata Kimliği {error.digest}</code> : null}
        </main>
      </body>
    </html>
  );
}
