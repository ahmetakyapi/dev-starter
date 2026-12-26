import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowUpRight, Check, CreditCard, Wifi } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { testOnly } from "../_lib/testOnly";

function PaymentCard() {
  return (
    <ShowcaseCard>
      <p className="text-base text-muted">Ödenecek Tutar</p>
      <p className="mt-1 text-title font-semibold tabular-nums">₺1.240,00</p>
      <span className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-cta text-base font-medium text-on-brand shadow-cta">
        <Check aria-hidden className="size-4" /> Öde
      </span>
    </ShowcaseCard>
  );
}

function BalanceCard() {
  return (
    <ShowcaseCard>
      <div className="flex items-center justify-between gap-2">
        <p className="text-base text-muted">Bakiye</p>
        <span className="rounded-full bg-success-wash px-2 py-0.5 text-base text-success">+%4,2</span>
      </div>
      <p className="mt-1 text-title font-semibold tabular-nums">₺48.315</p>
      <div aria-hidden className="mt-4 flex h-12 items-end gap-1">
        {[38, 52, 44, 66, 58, 74, 90].map((h, i) => (
          <span key={i} className="flex-1 rounded-sm bg-primary-soft last:bg-primary" style={{ height: `${h}%` }} />
        ))}
      </div>
    </ShowcaseCard>
  );
}

function QuoteCard() {
  return (
    <ShowcaseCard>
      <p className="text-read text-pretty">“Faturaları artık akşam değil, öğlen kapatıyoruz.”</p>
      <p className="mt-3 text-base text-muted">Selin K. · Kıyı Kahve</p>
    </ShowcaseCard>
  );
}

function CardFace() {
  return (
    <div className="grid aspect-[1.6] content-between rounded-2xl bg-strong p-4 text-page shadow-raised">
      <div className="flex items-center justify-between">
        <CreditCard aria-hidden className="size-6" />
        <Wifi aria-hidden className="size-5 rotate-90" />
      </div>
      <div>
        <p className="font-mono text-read tracking-widest tabular-nums">•••• 4821</p>
        <p className="mt-1 text-base opacity-75">Ada Yıldız</p>
      </div>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Vitrin Şeridi",
  id: "showcase-strip",
  component: ShowcaseStrip,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Kahramanın altında 3-4 uzun panel: atmosferik zemin, ortasında havada duran küçük bir ürün parçası (`ShowcaseCard`). İnce imleçte panelin üstüne gelince parça 4 piksel yükselir; hareketi azaltanda durur. Telefonda şerit yatay kayar ve kenetlenir, sonraki panel yarım görünür; kayan şeridin kendisidir, sayfa taşmaz. Şerit klavyeyle odaklanan adlı bir bölgedir.",
      },
    },
  },
  args: {
    label: "Ürün Sahneleri",
    children: (
      <>
        <ShowcasePanel background="bg-sheen-ember" caption="Tek Dokunuşla Ödeme">
          <PaymentCard />
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-mist" caption="Anlık Bakiye">
          <BalanceCard />
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-lagoon" caption="Müşteri Sözü">
          <QuoteCard />
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-dawn" caption="Sanal Kart">
          <CardFace />
        </ShowcasePanel>
      </>
    ),
  },
} satisfies Meta<typeof ShowcaseStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Dört Sahne",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Ürün Sahneleri" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(within(region).getAllByRole("listitem")).toHaveLength(4);
    // Panel adları görünmez ama okunur.
    await expect(canvas.getByText("Tek Dokunuşla Ödeme")).toHaveClass("sr-only");
    await userEvent.tab();
    await expect(region).toHaveFocus();
    // Sayfa taşmıyor: kayan yalnız şeridin kendisi.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth + 1);
  }),
};

export const Captions: Story = {
  name: "Görünür Başlıklar",
  args: {
    children: (
      <>
        <ShowcasePanel background="bg-sheen-lagoon" caption="Tek Dokunuşla Ödeme" showCaption ink="light">
          <PaymentCard />
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-mint" caption="Anlık Bakiye" showCaption ink="dark">
          <BalanceCard />
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-ember" caption="Sanal Kart" showCaption ink="light">
          <CardFace />
        </ShowcasePanel>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Anlık Bakiye")).toHaveClass("text-horizon-dark");
    await expect(canvas.getByText("Sanal Kart")).toBeVisible();
    await expect(parseFloat(getComputedStyle(canvas.getByText("Sanal Kart")).fontSize)).toBeGreaterThanOrEqual(13);
  },
};

export const Plain: Story = {
  name: "Düz Zemin",
  args: {
    label: "Kısa Tur",
    children: (
      <>
        <ShowcasePanel caption="Ödeme">
          <PaymentCard />
        </ShowcasePanel>
        <ShowcasePanel caption="Bakiye">
          <BalanceCard />
        </ShowcasePanel>
        <ShowcasePanel caption="Görüş">
          <ShowcaseCard>
            <p className="flex items-center gap-2 text-read font-medium">
              Bütün Yorumlar <ArrowUpRight aria-hidden className="size-4" />
            </p>
          </ShowcaseCard>
        </ShowcasePanel>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(within(canvas.getByRole("region", { name: "Kısa Tur" })).getAllByRole("listitem")).toHaveLength(3);
  },
};
