import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MotionProvider } from "@/components/motion/MotionProvider";

/**
 * "Sunucu hareket tercihini bilmez, istemci azaltılmış ister" durumunu kurar:
 * HTML tercihsiz üretilir, tercih açıkken hidrasyon yapılır. Tarayıcı denetimi
 * (`reducedMotion: "reduce"`) tek başına bunu göstermez, çünkü burada
 * `renderToString` da tarayıcıda koşar ve tercihi okuyabilir.
 *
 * `motion` tercihi bir kez okuyup saklar ve yalnız `change` olayında tazeler; bu
 * yüzden sarmal ilk çizimden önce, modül yüklenirken kurulur. Geçersiz kılma
 * yokken gerçek sorguyu olduğu gibi döndürür.
 */
let override: boolean | null = null;
const listeners = new Set<() => void>();
const realMatchMedia = window.matchMedia.bind(window);

window.matchMedia = (query: string) => {
  const list = realMatchMedia(query);
  if (!query.includes("prefers-reduced-motion")) return list;
  return new Proxy(list, {
    get(target, key) {
      if (key === "matches" && override !== null) return override;
      if (key === "addEventListener")
        return (type: string, listener: EventListener) => {
          if (type === "change") listeners.add(() => listener(new Event("change")));
          target.addEventListener(type, listener);
        };
      const value: unknown = Reflect.get(target, key, target);
      return typeof value === "function" ? (value.bind(target) as unknown) : value;
    },
  });
};

function prefer(value: boolean | null) {
  override = value;
  for (const notify of listeners) notify();
}

/** `serverDate`: sunucunun (derlemenin) saati; verilmezse şimdi. */
export async function hydrateReduced(host: HTMLElement, element: ReactElement, serverDate?: Date) {
  const page = document.createElement("div");
  const app = <MotionProvider>{element}</MotionProvider>;
  const RealDate = Date;
  prefer(false);
  if (serverDate) {
    const at = serverDate.getTime();
    globalThis.Date = new Proxy(RealDate, {
      construct: (target, args: unknown[]) => Reflect.construct(target, args.length ? args : [at]) as Date,
    });
  }
  try {
    page.innerHTML = renderToString(app);
  } finally {
    globalThis.Date = RealDate;
  }
  host.append(page);
  prefer(true);
  const errors: string[] = [];
  const root = hydrateRoot(page, app, { onRecoverableError: (error) => errors.push(String(error)) });
  await new Promise((done) => setTimeout(done, 400));
  return {
    page,
    errors,
    cleanup() {
      root.unmount();
      page.remove();
      prefer(null);
    },
  };
}
