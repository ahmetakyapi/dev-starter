import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { RouteProgress, startRouteProgress, stopRouteProgress, useRouteNavigating } from "@/components/ui/route-progress";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

function Controls() {
  const navigating = useRouteNavigating();
  return (
    <Frame width="md">
      <div className="grid gap-4 text-center">
        <p className="text-base text-body">
          Gezinme durumu: <strong className="text-strong">{navigating ? "Sürüyor" : "Boşta"}</strong>
        </p>
        <p className="text-small text-muted">Çubuk 300 ms sonra sayfanın en üstünde belirir (hızlı gezinmede hiç çıkmaz); 420 ms geçince ortada “Yükleniyor” hapı çıkar.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={startRouteProgress}>
            Gezinmeyi Başlat
          </Button>
          <Button variant="secondary" onClick={stopRouteProgress}>
            Durdur
          </Button>
        </div>
      </div>
    </Frame>
  );
}

/** Hikaye açılınca gezinme başlar, kapanınca durur (mağaza modül düzeyinde). */
function Running() {
  useEffect(() => {
    startRouteProgress();
    return stopRouteProgress;
  }, []);
  return <Page />;
}

const PAGES = ["Siparişler", "Stok", "Raporlar"];

/** A small app header under the bar: pressing a section runs the bar as a real navigation would. */
function Page() {
  const [current, setCurrent] = useState(PAGES[0]!);
  const navigating = useRouteNavigating();
  const go = (name: string) => {
    setCurrent(name);
    startRouteProgress();
    window.setTimeout(stopRouteProgress, 1600);
  };
  return (
    <div className="mx-auto mt-12 grid w-[min(100vw-2rem,28rem)] gap-3 rounded-2xl bg-surface p-4">
      <nav aria-label="Bölümler" className="flex gap-1">
        {PAGES.map((name) => (
          <button key={name} type="button" aria-current={name === current ? "page" : undefined} onClick={() => go(name)} className="min-h-11 rounded-full px-4 text-base text-muted hover:text-strong aria-[current=page]:bg-overlay aria-[current=page]:font-medium aria-[current=page]:text-strong aria-[current=page]:shadow-raised">
            {name}
          </button>
        ))}
      </nav>
      <div className="grid gap-2 rounded-xl bg-overlay p-4 shadow-raised">
        <p className="text-read font-semibold text-strong">{current}</p>
        <p className="text-base text-muted">{navigating ? "Yeni sayfa hazırlanırken eskisi yerinde kalır." : "Bir bölüme bas, çubuk üstte belirsin."}</p>
      </div>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Sayfa Yükleme Çubuğu",
  id: "route-progress",
  component: RouteProgress,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Tıklama ile yeni ekranın belirmesi arasındaki boşluğu doldurur: üstte süresiz salınan ince çubuk (300 ms sonra çıkar, en az 500 ms kalır, 200 ms'de dolup söner; hızlı gezinmede hiç yanmaz), gecikirse “Yükleniyor” hapı. Kök layout'a `<Suspense>` içinde bir kez konur; adresi değiştirmeyen beklemeler için `startRouteProgress()` / `stopRouteProgress()`.",
      },
    },
  },
  args: { label: "Yükleniyor" },
  render: (args) => (
    <>
      <RouteProgress {...args} />
      <Controls />
    </>
  ),
} satisfies Meta<typeof RouteProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan (Boşta)",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = () => document.querySelector("[data-state]");
    // Hızlı gezinme (300 ms altı): çubuk hiç yanmaz.
    await userEvent.click(canvas.getByRole("button", { name: "Gezinmeyi Başlat" }));
    await userEvent.click(canvas.getByRole("button", { name: "Durdur" }));
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(bar()).toBeNull();
    // Yavaş gezinme: çubuk ve hap çıkar, durunca bitişle kalkar.
    await userEvent.click(canvas.getByRole("button", { name: "Gezinmeyi Başlat" }));
    await expect(canvas.getByText("Sürüyor")).toBeInTheDocument();
    await expect(await canvas.findByText("Yükleniyor", {}, { timeout: 2000 })).toBeInTheDocument();
    await expect(bar()).toHaveAttribute("data-state", "running");
    await userEvent.click(canvas.getByRole("button", { name: "Durdur" }));
    await expect(canvas.getByText("Boşta")).toBeInTheDocument();
    await waitFor(() => expect(bar()).toBeNull(), { timeout: 2000 });
  }),
};

export const Navigating: Story = {
  name: "Gezinme Sürüyor",
  tags: ["!autodocs"],
  args: { label: "Sayfa yükleniyor" },
  render: (args) => (
    <>
      <RouteProgress {...args} />
      <Running />
    </>
  ),
};
