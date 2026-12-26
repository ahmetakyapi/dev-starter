/* Okunur adresler (26 Kasım 2026, sahibinin isteği: "?path=/story/cover--overview kabul
   edilemez; tek / sonrası, iç içe olanlar ev/oda gibi").

   Şema:  /                  → Tanıtım (kapak)
          /area-chart        → bileşenin sayfası (belgesi; belgesi yoksa ilk hikaye)
          /area-chart/stacked→ o bileşenin bir hikayesi
          /portal/customers  → Portal'ın Aboneler ekranı
   Diğer sorgular (tema, args) olduğu gibi kalır: /portal?globals=theme:dark

   Storybook'un yönlendiricisi yalnız `?path=` anlar. Bu betik derlemede (scripts/seo-head.mjs)
   index.html'in <head>'ine, Storybook'tan ÖNCE gömülür ve üç yerde çevirir:
   1. Açılışta: okunur adres → `?path=` (Storybook doğru hikayeyi açsın).
   2. Her gezinmeden sonra: Storybook'un yazdığı `?path=` → okunur adres (adres çubuğu temiz).
   3. Geri/ileri tuşunda: okunur adres → `?path=`, Storybook okumadan önce (yakalama dinleyicisi).
   `window.__SB_LANDING__` = { grup: açılış kimliği }, derlemede index.json'dan üretilir.
   Eski kısa yollar (/demo, /c/<ad>, /s/<ad>/<hikaye>) için yönlendirme YOK (2026-12-17): tek
   biçim bu. Hikaye içi bağlantılar `stories/_lib/href.ts`ten üretilir; `?path=` elle yazılmaz. */
(function () {
  var L = window.__SB_LANDING__ || {};
  var HOME = "cover--overview";
  // Pages that became examples (2026-12-25): { galleries: [page], groups: {old group: gallery}, stories: {story id: [gallery, example, state]} },
  // generated from stories/examples/catalog.ts at build time (scripts/seo-head.mjs). Old links keep working:
  // /landing-hero → /heroes · /landing-hero/calm → /heroes?example=hero-calm
  var X = window.__DS_EXAMPLES__ || { galleries: [], groups: {}, stories: {} };
  var GALLERIES = X.galleries || [];
  var OWN_KEYS = ["example", "state", "device", "view", "type", "sector", "tone", "motion", "find", "starred"];
  var nativeReplace = history.replaceState.bind(history);
  var nativePush = history.pushState.bind(history);
  // Storybook önizleme çerçevesinin adresini sayfanın YOLUNDAN üretir ("/portal/customers/iframe.html"
  // → 404). Bu değişken varsa onu kullanır (runtime: `scope.PREVIEW_URL || …`).
  window.PREVIEW_URL = "/iframe.html";
  // Storybook yönlendiricisi açılışta `?path=`i GEÇ okur (dizin yüklenince). Ondan önce adresi
  // toparlarsak hikaye seçilmez (çerçeve "id=*"). İlk gerçek hikaye çerçeveye gelene dek bekle.
  var ready = false;

  function toPath(id) {
    if (id === HOME) return "/";
    var i = id.indexOf("--");
    var group = id.slice(0, i);
    return L[group] === id ? "/" + group : "/" + group + "/" + id.slice(i + 2);
  }
  function fromPath(pathname) {
    var parts = pathname.replace(/^\/+|\/+$/g, "").split("/");
    // Without a story in the address Storybook opens the cover AND pushes a second history entry:
    // the first Back did nothing.
    if (!parts[0]) return HOME;
    if (!L[parts[0]] || parts.length > 2) return null;
    return parts.length === 1 ? L[parts[0]] : parts[0] + "--" + parts[1];
  }
  function query(search, drop) {
    var names = [].concat(drop);
    var out = search.replace(/^\?/, "").split("&").filter(function (kv) { return kv && names.indexOf(kv.split("=")[0]) < 0; });
    return out.length ? "?" + out.join("&") : "";
  }
  /* Old address of an example (page, story or `?path=`) → its place in the gallery, or null. */
  function moved(loc) {
    var m = loc.search.match(/[?&]path=\/(?:story|docs)\/([a-z0-9-]+--[a-z0-9-]+)/);
    var parts = loc.pathname.replace(/^\/+|\/+$/g, "").split("/");
    var group = m ? m[1].split("--")[0] : parts[0];
    var id = m ? m[1] : parts.length === 2 ? parts[0] + "--" + parts[1] : null;
    var hit = id && X.stories[id];
    var rest = query(loc.search, ["path", "example", "state"]).replace(/^\?/, "&");
    if (hit) return "/" + hit[0] + "?example=" + hit[1] + (hit[2] ? "&state=" + hit[2] : "") + rest;
    var whole = !id || /--docs$/.test(id) || !L[group];
    if (!whole || !X.groups[group]) return null;
    return "/" + X.groups[group] + (X.groups[group].indexOf("?") < 0 ? rest.replace(/^&/, "?") : rest);
  }
  /* Okunur adres → Storybook'un anladığı adres. */
  function toStorybook(loc) {
    if (/[?&]path=/.test(loc.search)) return null;
    var id = fromPath(loc.pathname);
    if (!id) return null;
    var kind = /--docs$/.test(id) ? "docs" : "story";
    var rest = query(loc.search, "path").replace(/^\?/, "");
    return "/?path=/" + kind + "/" + id + (rest ? "&" + rest : "") + loc.hash;
  }
  /* Storybook'un yazdığı adres → okunur adres. */
  function toPretty(loc) {
    var m = loc.search.match(/[?&]path=\/(story|docs)\/([a-z0-9-]+--[a-z0-9-]+)/);
    if (!m) return null;
    var id = m[2];
    // Gallery state (example, device, filters) belongs to the galleries and "Bütün Bileşenler"; it must not follow the visitor to a component page.
    var gallery = GALLERIES.concat("components").indexOf(id.split("--")[0]) >= 0;
    return toPath(id) + query(loc.search, gallery ? "path" : ["path"].concat(OWN_KEYS)) + loc.hash;
  }
  function tidy() {
    if (!ready) return;
    var next = toPretty(location);
    if (next && next !== location.pathname + location.search + location.hash) nativeReplace(history.state, "", next);
  }

  // 1. Açılış. Tanınmayan yol (/eski-bir-ad) ana sayfaya düşer; Storybook kapakla açılır.
  var old = moved(location);
  if (old) nativeReplace(history.state, "", old);
  var start = toStorybook(location);
  if (start) nativeReplace(history.state, "", start);
  else if (!/[?&]path=/.test(location.search)) {
    // The shell says so (shell.ts → mountLost): landing on the cover in silence looked like the wrong link worked.
    window.__DS_LOST__ = location.pathname;
    nativeReplace(history.state, "", toStorybook({ pathname: "/", search: location.search, hash: location.hash }));
  }

  // 2. Storybook her adres yazdığında, yazdıktan hemen sonra toparla.
  history.pushState = function () { nativePush.apply(null, arguments); setTimeout(tidy, 0); };
  history.replaceState = function () { nativeReplace.apply(null, arguments); setTimeout(tidy, 0); };

  // 3. Geri/ileri: Storybook'un dinleyicisinden önce (yakalama evresi) çevir.
  window.addEventListener("popstate", function () {
    var back = toStorybook(location);
    if (back) nativeReplace(history.state, "", back);
    setTimeout(tidy, 0);
  }, true);

  // Ready flag: the manager sets it once the router has picked a story (shell.ts → mountReady).
  // The frame address cannot tell (it stays "id=*" from the root), and neither can the sidebar row
  // (on a phone the tree does not exist until the drawer opens, so the address was never cleaned).
  var wait = setInterval(function () {
    if (window.__DS_READY__) { ready = true; clearInterval(wait); tidy(); }
  }, 50);
})();
