import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Package, Truck, Users } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { StepAction, StepBack, StepCard, StepFlow, StepHeading, StepItem, StepLayout } from "@/components/ui/step-flow";
import { testOnly } from "../_lib/testOnly";

/** Üç adımlı küçük örnek: depo kurulumu (kurgusal). */
const STEPS = [
  { title: "Deponu Adlandır", text: "Siparişler bu adla etiketlenir.", icon: Package, field: "Depo Adı", value: "Kadıköy Depo" },
  { title: "Kargo Firmasını Seç", text: "Etiketler bu firmanın biçiminde basılır.", icon: Truck, field: "Firma", value: "Yolcuk Kargo" },
  { title: "Ekibini Ekle", text: "Paketleyenler siparişleri telefondan görür.", icon: Users, field: "E-posta", value: "selin@ornek.example" },
] as const;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 350));

function Demo() {
  const [step, setStep] = useState(0);
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const Icon = current.icon;
  return (
    <StepFlow step={step} total={STEPS.length} onStepChange={setStep} label="Depo Kurulumu">
      <StepLayout
        className="lg:h-[42rem]"
        brand={<span className="text-base font-semibold text-strong">Depo Kurulumu</span>}
        preview={
          <StepCard order={1} bodyClassName="grid justify-items-center gap-3 p-8 text-center">
            <span className="grid size-12 place-items-center rounded-xl bg-primary-wash text-primary-ink">
              <Icon aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <p className="text-base font-medium text-strong">{current.value}</p>
            <p className="text-small text-muted">
              {step + 1} / {STEPS.length}
            </p>
          </StepCard>
        }
        bar={
          <>
            {step > 0 ? <StepBack /> : <span className="text-base text-muted">Yaklaşık 1 dakika</span>}
            <StepAction to={step < STEPS.length - 1 ? step + 1 : undefined} task={wait} arrow={step < STEPS.length - 1}>
              {step < STEPS.length - 1 ? STEPS[step + 1].title : "Kurulumu Bitir"}
            </StepAction>
          </>
        }
      >
        <StepHeading description={current.text}>{current.title}</StepHeading>
        <StepItem order={1} className="mt-8 grid gap-1.5">
          <span className="text-small font-semibold text-strong">{current.field}</span>
          <span className="rounded-md border border-line-strong bg-surface-sunken px-3 py-2.5 text-base text-strong">{current.value}</span>
        </StepItem>
        <StepItem order={2} className="mt-4">
          <p className="text-base text-muted">Bu bilgiyi sonra ayarlardan değiştirebilirsin.</p>
        </StepItem>
      </StepLayout>
    </StepFlow>
  );
}

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Adım Akışı",
  id: "step-flow",
  component: StepFlow,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Kurulum ve karşılama ekranının kabuğu ve geçiş motoru. Solda içerik, sağda gri önizleme, altta sabit çubuk; telefonda önizleme içeriğin altına iner, çubuk ekranın altına yapışır. Birincil eylem işini beklerken ortada spinner (100 ms sonra, en az 500 ms); sonra bütün bölgeler 176 ms'de buğulanıp gider (`exitOf(0.32)`, ease-in), yeni adımın parçaları 320 ms'de buğudan çıkar (50 ms kademe, en çok 6 kademe), başlık aynı yerde çapraz geçer; önizleme kartı önce boş gelir, içeriği sonra. Adım değişince görünmez bölge \"Adım X / Y\" der, odak yeni başlığa geçer. Hareket azaltmada yalnız opaklık.",
      },
    },
  },
  args: { step: 0, total: 3, onStepChange: () => undefined, label: "Depo Kurulumu", children: null },
  render: () => <Demo />,
} satisfies Meta<typeof StepFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Üç Adım",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Deponu Adlandır" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Kargo Firmasını Seç" }));
    const next = await canvas.findByRole("heading", { level: 1, name: "Kargo Firmasını Seç" }, { timeout: 3000 });
    await waitFor(() => expect(canvasElement.querySelector("[data-step-announce]")).toHaveTextContent("Adım 2 / 3"));
    await waitFor(() => expect(next).toHaveFocus());
    // Çıkan katman ekran okuyucudan ve Tab'dan gizli, sonra sökülür.
    await waitFor(() => expect(canvasElement.querySelectorAll('[data-step-layer="leaving"]')).toHaveLength(0));
    await userEvent.click(canvas.getByRole("button", { name: "Geri" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Deponu Adlandır" }, { timeout: 3000 })).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 400));
  }),
};

export const Phone: Story = {
  name: "Telefonda",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  parameters: { docs: { description: { story: "390 px: tek sütun, önizleme içeriğin altında, çubuk altta yapışık." } } },
};
