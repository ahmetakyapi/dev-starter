import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/spinner";
import { useDelayedFlag } from "@/components/ui/use-delayed-flag";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** İki iş: biri 80 ms (gösterge hiç çıkmamalı), biri 1,2 sn (300 ms sonra çıkar). */
function Demo({ delay = 300, min = 500 }: { delay?: number; min?: number }) {
  const [busy, setBusy] = useState(false);
  const [shownCount, setShownCount] = useState(0);
  const spinning = useDelayedFlag(busy, delay, min);
  const was = useRef(false);
  useEffect(() => {
    if (spinning && !was.current) setShownCount((n) => n + 1);
    was.current = spinning;
  }, [spinning]);

  const run = async (ms: number) => {
    setBusy(true);
    await wait(ms);
    setBusy(false);
  };

  return (
    <Frame width="sm">
      <div className="grid gap-4" aria-busy={busy || undefined}>
        <div className="flex h-11 items-center justify-center gap-2 rounded-lg bg-surface text-base text-body">
          {spinning ? <Spinner size="sm" label="Yükleniyor" /> : <span>{busy ? "Bekleniyor" : "Hazır"}</span>}
        </div>
        <p className="text-small text-muted">
          Gösterge <strong className="text-strong tabular-nums">{shownCount}</strong> kez çıktı.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => void run(80)}>
            Hızlı İş
          </Button>
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => void run(1200)}>
            Yavaş İş
          </Button>
        </div>
      </div>
    </Frame>
  );
}

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Gecikmeli Gösterge (useDelayedFlag)",
  id: "use-delayed-flag",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Bekleme göstergesinin bir an görünüp kaybolmasını önleyen kanca: `useDelayedFlag(active, 300, 500)`. Hızlı biten iş hiç gösterge çizmez; çıkan gösterge en az 500 ms kalır. Bölge göstergesinde 300 / 500, buton içi spinner'da 100 / 500. Bekleme durumunun kendisi (`aria-busy`, devre dışı) gecikmez, yalnız gösterge gecikir.",
      },
    },
  },
  args: { delay: 300, min: 500 },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 80 ms'lik iş: gösterge hiç çıkmaz.
    await userEvent.click(canvas.getByRole("button", { name: "Hızlı İş" }));
    await waitFor(() => expect(canvas.getByText("Hazır")).toBeInTheDocument());
    await wait(400);
    await expect(canvas.getByText("0")).toBeInTheDocument();
    // 1,2 sn'lik iş: gösterge çıkar, bir kez.
    await userEvent.click(canvas.getByRole("button", { name: "Yavaş İş" }));
    await waitFor(() => expect(canvas.getByRole("status")).toBeInTheDocument(), { timeout: 1000 });
    await waitFor(() => expect(canvas.getByText("Hazır")).toBeInTheDocument(), { timeout: 3000 });
    await expect(canvas.getByText("1")).toBeInTheDocument();
  }),
};
