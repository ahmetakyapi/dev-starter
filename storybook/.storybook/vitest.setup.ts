import * as a11yAddonAnnotations from "@storybook/addon-a11y/preview";
import { setProjectAnnotations } from "@storybook/nextjs-vite";
import * as projectAnnotations from "./preview";

/**
 * Axe measures the page at rest. The style below ends CSS transitions, but Motion runs its
 * own animations (Web Animations API): on a slow CI machine axe read a list item half faded
 * in and reported a contrast that no visitor sees. So wait, after `play` and before axe,
 * until no finite animation runs for two frames. Nothing is excluded from the check: if the
 * wait runs out, axe still measures whatever is on the screen.
 */
const REST_LIMIT_MS = 3000;
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const moving = () => document.getAnimations().some((a) => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity);

async function rest() {
  const end = performance.now() + REST_LIMIT_MS;
  for (let quiet = 0; quiet < 2 && performance.now() < end; ) {
    await frame();
    quiet = moving() ? 0 : quiet + 1;
  }
}

// Hikayeler preview.tsx'in kök ayarlarıyla (dekoratörler, a11y) çizilir.
setProjectAnnotations([
  a11yAddonAnnotations,
  projectAnnotations,
  {
    // Listed last, so it runs before the a11y add-on's own afterEach (Storybook reverses the list).
    afterEach: rest,
    // Bileşen hikayeleri sayfa parçasıdır: sayfa düzeyi sıra kuralları (başlık sırası,
    // aynı adlı bölge) tek başına anlamsız ve galerilerde aynı bölge tekrar ediyor.
    // Gerçek sayfa ekranlarında bu iki kural elle denetlenir (guides/10 § 6).
    parameters: { a11y: { config: { rules: [{ id: "heading-order", enabled: false }, { id: "landmark-unique", enabled: false }] } } },
  },
]);

/**
 * Yalnız Vitest koşusu: geçişler ve animasyonlar neredeyse anında biter. Axe renk
 * kontrastını `play` biter bitmez ölçer; 150-600 ms'lik `transition-colors` ya da
 * giriş animasyonunun ORTASINDAKİ renk (ör. #fdfdfd metin, 1,01:1) sahte ihlal
 * üretiyordu. Süre sıfıra yakın tutulur (sıfır değil): `animation-fill-mode` ve
 * `transitionend` dinleyen kodlar yine tetiklenir, hikayede görünen son hal ölçülür.
 */
const style = document.createElement("style");
style.textContent = `*, *::before, *::after {
  transition-duration: 1ms !important;
  transition-delay: 0s !important;
  animation-duration: 1ms !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  scroll-behavior: auto !important;
}`;
document.head.append(style);
