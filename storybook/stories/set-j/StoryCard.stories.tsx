import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Avatar } from "@/components/ui/avatar";
import { StoryCard, StoryGrid } from "@/components/ui/story-card";
import { Wallpaper } from "@/components/ui/wallpaper";
import { testOnly } from "../_lib/testOnly";

// ÖRNEK veri: markalar ve sözler uydurmadır, `sample` künyesi bunun için.
const Mark = ({ children }: { children: string }) => <span className="font-medium tracking-tight">{children}</span>;

/** Where "Tam Hikayeyi Oku" leads: the full (sample) story on the same page. */
function Full({ id, title, body }: { id: string; title: string; body: string }) {
  return (
    <article id={id} className="scroll-mt-4 rounded-xl bg-overlay p-5 shadow-raised target:ring-2 target:ring-primary">
      <p className="text-read font-semibold text-strong">{title}</p>
      <p className="mt-2 max-w-prose text-base text-muted">{body}</p>
    </article>
  );
}

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Hikaye Kartı",
  id: "story-card",
  component: StoryCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Müşteri hikayesi karosu: logo, alıntı, kim söylediği ya da tek büyük sonuç rakamı. `photo` zemin yuvasını koyu örtüyle kaplar (metin fotoğrafa değil örtüye göre AA), `plain` sakin gri kuyu, `stat` büyük rakam. `href` karonun tamamını TEK bağlantı yapar, içinde ikinci bağlantı yok. Sahte söz, logo ve doğrulanamayan çarpan yazılmaz (`guides/08`); örnek veri `sample` ile \"ÖRNEK\" künyeli.",
      },
    },
  },
  args: {
    tone: "plain",
    logo: <Mark>Örnek Marka</Mark>,
    quote: "Ekibimizin haftalık işini bir sabaha sığdırdık; sonuçları tek yerde görüyoruz.",
    author: { name: "Örnek Kişi", role: "Dijital Direktör, Örnek Ajans", avatar: <Avatar name="Örnek Kişi" size="md" /> },
    href: "#hikaye",
    sample: true,
  },
  argTypes: { tone: { control: "inline-radio", options: ["photo", "plain", "stat"] } },
  render: (args) => (
    <div className="w-[min(100vw-2rem,30rem)]">
      <StoryCard {...args} />
      <div className="mt-4">
        <Full id="hikaye" title="Örnek Hikaye: Haftalık İş Bir Sabahta" body="Ekip önce raporları tek yerde topladı, sonra tekrarlayan adımları otomasyona devretti. Pazartesi toplantısı artık sayı toplamakla değil, karar vermekle geçiyor." />
      </div>
    </div>
  ),
} satisfies Meta<typeof StoryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Sade Karo",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    await expect(canvas.getByRole("link", { name: "Tam Hikayeyi Oku" })).toHaveAttribute("href", "#hikaye");
    await expect(canvas.getByText("ÖRNEK")).toBeInTheDocument();
  }),
};

export const Grid: Story = {
  name: "Dörtlü Izgara",
  render: () => (
    <div className="w-[min(100vw-2rem,72rem)]">
      <StoryGrid>
        <StoryCard
          tone="photo"
          sample
          background={<Wallpaper scene="dunes" />}
          logo={<Mark>Fotoğraflı</Mark>}
          quote="Müşterilerle daha etkileşimli buluşmak gündemimizin başında; keşiften satın almaya kesintisiz bir yol kuruyoruz."
          href="#hikaye-a"
        />
        <StoryCard
          sample
          logo={<Mark>Ajans</Mark>}
          quote="Altyapı katmanı gibi çalışıyor; bütün müşterilerimizi daha verimli yönetiyoruz."
          author={{ name: "Örnek Kişi", role: "Dijital Direktör", avatar: <Avatar name="Örnek Kişi" /> }}
          href="#hikaye-b"
        />
        <StoryCard
          sample
          logo={<Mark>Perakende</Mark>}
          quote="Kısa videoların bütün stratejimize etkisini anlamamıza yardım etti."
          author={{ name: "Örnek Kişi", role: "E-ticaret Direktörü", avatar: <Avatar name="Örnek Kişi" /> }}
          href="#hikaye-c"
        />
        <StoryCard
          tone="stat"
          sample
          background={<Wallpaper scene="lagoon" />}
          logo={<Mark>Stüdyo</Mark>}
          quote="Bakış açımızı değiştirdi: haftada birkaç videodan binlerce içeriğe."
          stat={{ value: "Örnek ×", label: "İçerik üretimi" }}
          href="#hikaye-d"
        />
      </StoryGrid>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Full id="hikaye-a" title="Fotoğraflı: Keşiften Satın Almaya" body="Ürün sayfası, sepet ve ödeme tek akışa alındı; müşteri aynı soruyu iki kez yanıtlamıyor." />
        <Full id="hikaye-b" title="Ajans: Bütün Müşteriler Tek Altyapıda" body="Her müşteri için ayrı tablo tutmak yerine ortak pano ve rol bazlı erişim kuruldu." />
        <Full id="hikaye-c" title="Perakende: Kısa Videonun Etkisi" body="Mağaza ve kampanya verisi yan yana okununca hangi videonun satışa döndüğü görünür oldu." />
        <Full id="hikaye-d" title="Stüdyo: Haftada Birkaç Videodan Fazlası" body="Şablon, onay ve yayın adımları sıraya kondu; ekip üretime daha çok zaman ayırıyor." />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("link")).toHaveLength(4);
  },
};
