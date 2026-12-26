import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChatComposer } from "@/components/ui/chat-composer";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { LiveComposer } from "./_live-composer";
import { MODELS } from "./_shared";
import { testOnly } from "../_lib/testOnly";

/*
 * "Model Seçimi" hikayesi menüyü gerçekten açar: snippet'te etiket radyo
 * grubunun dışındayken Base UI 1.8 menü açılır açılmaz "MenuGroupContext is
 * missing" (#31) fırlatıyordu. Bu hikaye o hatanın geri dönmemesinin testi.
 */
const meta = {
  title: "Bloklar/Mesaj Kutusu",
  id: "chat-composer",
  component: ChatComposer,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Sohbet giriş kutusu: içeriğe göre büyüyen metin alanı, ek, model seçici, mikrofon ve yuvarlak gönder. Enter gönderir, Shift+Enter satır açar, IME ile yazarken Enter göndermez. Yanıt akarken gönder butonu aynı yerde Durdur'a döner. Tek satırlık arama için `search-bar` daha doğru.",
      },
    },
  },
  args: {
    onSend: fn(),
    onStop: fn(),
    onModelChange: fn(),
    onAttach: fn(),
    onVoice: fn(),
    status: "idle",
    model: MODELS[0],
    models: MODELS,
    placeholder: "Bir şey sor ya da görev ver",
    label: "Mesaj",
    disabled: false,
  },
  argTypes: {
    status: { control: "inline-radio", options: ["idle", "streaming"] },
    model: { control: "select", options: [...MODELS] },
    models: { control: false },
  },
  render: (args) => (
    <Frame width="lg">
      <LiveComposer {...args} />
    </Frame>
  ),
} satisfies Meta<typeof ChatComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  name: "Boş",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dosya Ekle" }));
    await expect(canvas.getByRole("button", { name: "Kaldır: destek-kayitlari.csv" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Sesle Yaz" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Gönder" }, { timeout: 3000 }));
    await expect(args.onSend).toHaveBeenCalledWith("İade taleplerini ayrıca listele.");
    await expect(canvas.getByRole("status")).toHaveTextContent("1 ek");
  }),
};

export const Typed: Story = {
  tags: ["!autodocs"],
  name: "Yazılı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByLabelText("Mesaj");
    await userEvent.type(area, "Geçen çeyreğin destek taleplerini özetle.{Shift>}{Enter}{/Shift}En sık üç sorunu örnekleriyle çıkar.");
    await expect(area).toHaveValue("Geçen çeyreğin destek taleplerini özetle.\nEn sık üç sorunu örnekleriyle çıkar.");
    await expect(canvas.getByRole("button", { name: "Mesajı Gönder" })).toBeEnabled();
  },
};

export const Sending: Story = {
  tags: ["!autodocs"],
  name: "Gönderme",
  parameters: { docs: { description: { story: "Enter gönderir; alan boşalır ve odak alanda kalır." } } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByLabelText("Mesaj");
    await expect(canvas.getByRole("button", { name: "Mesajı Gönder" })).toBeDisabled();
    await userEvent.type(area, "Açık talepleri önceliğe göre sırala{Enter}");
    await expect(args.onSend).toHaveBeenCalledWith("Açık talepleri önceliğe göre sırala");
    await waitFor(() => expect(area).toHaveValue(""));
  },
};

export const StreamingStop: Story = {
  name: "Gönderiliyor / Durdur",
  args: { status: "streaming" },
  play: async ({ args, canvasElement }) => {
    const stop = within(canvasElement).getByRole("button", { name: "Yanıtı Durdur" });
    await userEvent.click(stop);
    await expect(args.onStop).toHaveBeenCalled();
  },
};

export const SingleModel: Story = {
  name: "Tek Model",
  parameters: { docs: { description: { story: "`models` verilmezse model yalnız etiket; `onAttach` / `onVoice` yoksa o butonlar hiç çizilmez." } } },
  args: { models: undefined, onAttach: undefined, onVoice: undefined, model: "Fable 5 Mini" },
};

export const Halo: Story = {
  name: "Işık Halkası (Boş Başlangıç Ekranı)",
  args: { look: "halo" },
  parameters: { docs: { description: { story: "Kutu sayfanın tek eylemiyken: karo, vurgunun açık tonunda bir ışık halkasının içinde; odakta halka koyulaşır. Gönder boşken soluk, yazınca dolar." } } },
};

export const Disabled: Story = { name: "Devre Dışı", args: { disabled: true, placeholder: "Bağlantı bekleniyor" } };

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  render: (args) => (
    <div className="grid gap-6">
      <Frame width="lg">
        <LiveComposer {...args} />
      </Frame>
      <div data-specimen>
        <Gallery cols={2}>
          <Cell label="Boş · Gönder Soluk" className="block">
            <ChatComposer {...args} />
          </Cell>
          <Cell label="Yanıt Akıyor · Durdur" className="block">
            <ChatComposer {...args} status="streaming" />
          </Cell>
          <Cell label="Tek Model · Ek ve Ses Yok" className="block">
            <ChatComposer {...args} models={undefined} onAttach={undefined} onVoice={undefined} />
          </Cell>
          <Cell label="Devre Dışı" className="block">
            <ChatComposer {...args} disabled placeholder="Bağlantı bekleniyor" />
          </Cell>
        </Gallery>
      </div>
    </div>
  ),
};

export const ModelSelection: Story = {
  tags: ["!autodocs"],
  name: "Model Seçimi",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(MODELS[0]) }));
    const body = within(canvasElement.ownerDocument.body);
    const next = await body.findByRole("menuitemradio", { name: MODELS[1] });
    await userEvent.click(next);
    await waitFor(() => expect(args.onModelChange).toHaveBeenCalledWith(MODELS[1]));
  },
};

