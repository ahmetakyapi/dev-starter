import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { AppShell } from "@/components/ui/app-shell";
import { Stat, StatGrid } from "@/components/ui/stat";
import { Cell, Gallery } from "../_lib/Frame";
import { BRAND, ContentBar, NAV, ROUTES, ShellCommands, SignOutButton, USER } from "./_shared";
import { testOnly } from "../_lib/testOnly";

const ACTIVITY = [
  { who: "Planlama Asistanı", what: "Destek talepleri özetini bitirdi", when: "12 dk önce" },
  { who: "Mert Aksoy", what: "Fatura iadesi talebini sana atadı", when: "40 dk önce" },
  { who: "Rapor Asistanı", what: "Ekim memnuniyet raporunu paylaşıma hazırladı", when: "2 sa önce" },
  { who: "Zeynep Kaya", what: "Kargo gecikmesi şablonunu güncelledi", when: "Dün 17:05" },
];

function PanoContent({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-h-full flex-col">
      <ContentBar title="Pano" meta="Pazartesi, 2 Kasım" />
      <div className="grid gap-8 p-4 sm:p-6">
        <StatGrid>
          <Stat label="Açık Talep" value="148" change={-6.2} changeLabel="geçen haftaya göre" positiveIsGood={false} />
          <Stat label="İlk Yanıt Süresi" value="18" unit="dk" change={-12.4} changeLabel="geçen haftaya göre" positiveIsGood={false} />
          {compact ? null : <Stat label="Memnuniyet" value="4,6" unit="/ 5" change={2.1} changeLabel="Geçen Aya Göre" />}
          {compact ? null : <Stat label="Ajan Çözümü" value="%37" change={8.5} changeLabel="Geçen Aya Göre" />}
        </StatGrid>
        <section aria-labelledby="pano-son" className="grid gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="pano-son" className="text-small font-semibold text-muted">
              Son Etkinlik
            </h2>
            <Link href={ROUTES.raporlar} className="text-small font-medium text-primary-ink underline-offset-4 hover:underline">
              Bütün Etkinlik
            </Link>
          </div>
          <ul className="divide-y divide-line-soft rounded-xl bg-surface px-4">
            {ACTIVITY.slice(0, compact ? 2 : 4).map((item) => (
              <li key={item.what} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 py-3 text-base">
                <span className="font-medium text-strong">{item.who}</span>
                <span className="text-body">{item.what}</span>
                <span className="ml-auto text-small text-muted">{item.when}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/**
 * The shell with its places wired up: a sidebar link moves the current mark and
 * the content, sign out closes the session and offers the way back.
 */
function LiveShell(props: ComponentProps<typeof AppShell>) {
  const [current, setCurrent] = useState(props.current);
  const [signedOut, setSignedOut] = useState(false);
  const place = NAV.flatMap((group) => group.items).find((item) => item.href === current);
  return (
    <div
      className="contents"
      onClick={(event) => {
        const link = (event.target as HTMLElement).closest("a[href]");
        const href = link?.getAttribute("href");
        if (!href || !Object.values<string>(ROUTES).includes(href)) return;
        event.preventDefault();
        setCurrent(href);
        setSignedOut(false);
      }}
    >
      <AppShell {...props} current={current} userAction={<SignOutButton onClick={() => setSignedOut(true)} />}>
        {signedOut ? (
          <div className="grid min-h-full place-items-center p-6">
            <EmptyState
              title="Oturum Kapatıldı"
              hint="Kaldığın yer hesabında duruyor."
              action={<Button onClick={() => setSignedOut(false)}>Yeniden Giriş Yap</Button>}
            />
          </div>
        ) : current === ROUTES.pano ? (
          props.children
        ) : (
          <div className="flex min-h-full flex-col">
            <ContentBar title={place?.label ?? "Sayfa"} />
            <div className="grid flex-1 place-items-center p-6">
              <EmptyState
                title={`${place?.label ?? "Sayfa"} Burada Açılır`}
                hint="Bu hikaye iskeleti gösterir; içerik alanına kendi sayfanı koyarsın."
                action={
                  <Button variant="secondary" onClick={() => setCurrent(ROUTES.pano)}>
                    Panoya Dön
                  </Button>
                }
              />
            </div>
          </div>
        )}
      </AppShell>
    </div>
  );
}

const meta = {
  title: "Bloklar/Uygulama İskeleti (App Shell)",
  id: "app-shell",
  component: AppShell,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Oturum açılmış her ekranın iskeleti: gri kuyuda kenar çubuğu, içerik beyaz karoda. Masaüstünde ⌘B ya da butonla ikon sütununa daralır; telefonda (< lg) üst çubuk ve alttan açılan çekmece. Tanıtım sayfası için değil; orada üst gezinme çubuğu kullan.",
      },
    },
  },
  args: {
    brand: BRAND,
    groups: NAV,
    current: ROUTES.pano,
    user: USER,
    userAction: <SignOutButton />,
    defaultCollapsed: false,
    storageKey: false,
    searchLabel: "Ara",
    contentAs: "main",
    children: <PanoContent />,
  },
  argTypes: {
    brand: { control: false },
    groups: { control: false },
    userAction: { control: false },
    children: { control: false },
    current: { control: "select", options: Object.values(ROUTES) },
  },
  render: (args) => <LiveShell {...args} />,
  decorators: [
    (Story) => (
      <>
        <Story />
        <ShellCommands />
      </>
    ),
  ],
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Masaüstü butonu telefonda gizli: yalnızca görünürse tıklanır. */
function visible(el: Element | null): el is HTMLElement {
  return !!el && (el as HTMLElement).offsetParent !== null;
}

export const Open: Story = {
  name: "Açık",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const current = canvas.queryAllByRole("link", { name: "Pano" }).find(visible);
    if (current) await expect(current).toHaveAttribute("aria-current", "page");
    const signOut = canvas.queryAllByRole("button", { name: "Çıkış Yap" }).find(visible);
    if (!signOut) return;
    await userEvent.click(signOut);
    await userEvent.click(await canvas.findByRole("button", { name: "Yeniden Giriş Yap" }));
  }),
};

export const Collapsed: Story = {
  name: "Daraltılmış",
  args: { defaultCollapsed: true, storageKey: "shell-sidebar-test" },
  play: async ({ canvasElement }) => {
    const toggle = canvasElement.querySelector("aside button[aria-expanded]");
    if (!visible(toggle)) return;
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // ⌘B iki kez: önce açılır, sonra yeniden daralır (hikaye daraltılmış kalır).
    await userEvent.keyboard("{Control>}b{/Control}");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "true"));
    await userEvent.keyboard("{Control>}b{/Control}");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "false"));
    // Buton da aynı işi görür; tercih kalıcıdır (çerez + localStorage).
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "true"));
    await expect(document.cookie).toContain("shell-sidebar-test=open");
    await expect(window.localStorage.getItem("shell-sidebar-test")).toBe("open");
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "false"));
    await expect(window.localStorage.getItem("shell-sidebar-test")).toBe("collapsed");
  },
};

export const Compact: Story = {
  name: "Yoğun Kabuk",
  args: {
    density: "compact",
    groups: NAV.map((group, index) => (index > 0 && group.label ? { ...group, collapsible: true } : group)),
  },
  parameters: {
    docs: { description: { story: "`density=\"compact\"` (Nötr Masa turu): 13 rem kenar çubuğu, ince işaretçide 28 piksel satır, içerik 8 piksel köşeli kıl çizgili kağıt. Başlıklı gruplar `collapsible`: başlığa basınca kapanır, etkin sayfanın satırı görünür kalır." } },
  },
  play: async ({ canvasElement }) => {
    const fold = canvasElement.querySelector("aside nav button[aria-expanded]");
    if (!visible(fold)) return;
    await expect(fold).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(fold);
    await waitFor(() => expect(fold).toHaveAttribute("aria-expanded", "false"));
    await userEvent.click(fold);
    await waitFor(() => expect(fold).toHaveAttribute("aria-expanded", "true"));
  },
};

export const MobileMenuOpen: Story = {
  tags: ["!autodocs"],
  name: "Telefonda Menü Açık",
  parameters: {
    docs: { description: { story: "Telefonda menü butonu gezinmeyi alttan açılan çekmecede açar. Masaüstü genişliğinde kenar çubuğu zaten görünür." } },
  },
  play: async ({ canvasElement }) => {
    const opener = canvasElement.querySelector('button[aria-label="Gezinmeyi Aç"]');
    if (!visible(opener)) return;
    await userEvent.click(opener);
    const sheet = await within(canvasElement).findByRole("dialog");
    await expect(within(sheet).getByRole("link", { name: /Gelen Kutusu/ })).toBeVisible();
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: {
    layout: "padded",
    docs: { description: { story: "İkinci kabuk yalnız görüntü (`inert`): bir sayfada iki kabuk yer işaretlerini yineler. Etkileşimli daraltma Daraltılmış hikayesinde." } },
  },
  render: (args) => (
    <Gallery cols={2}>
      <Cell label="Açık · Pano Etkin" className="block p-2">
        <LiveShell {...args} contentAs="div" className="h-[30rem] min-h-0 rounded-xl">
          <PanoContent compact />
        </LiveShell>
      </Cell>
      <Cell label="Daraltılmış · Gelen Kutusu Etkin" className="block p-2">
        {/* Sayfada iki kabuk olunca "Kenar Çubuğu" / "Ana Gezinme" yer işaretleri
            yinelenir; ikinci kopya yalnız görüntü olsun diye `inert`. */}
        <div inert data-specimen className="contents">
          <AppShell {...args} current={ROUTES.gelen} defaultCollapsed contentAs="div" className="h-[30rem] min-h-0 rounded-xl">
            <PanoContent compact />
          </AppShell>
        </div>
      </Cell>
    </Gallery>
  ),
};
