import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ARTICLES, BlogIndex } from "./_blog-index";
import { replaceAddress } from "./_product-team-shared";

const meta = {
  title: "Ekranlar/Yazılar",
  id: "sample-blog-index",
  component: BlogIndex,
  tags: ["autodocs"],
  // The filter lives in the address; every story starts without it.
  beforeEach: () => replaceAddress((url) => url.searchParams.delete("konu")),
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Küçük bir ürün ekibinin yazı dizini: her yazının kendi çizimi var; üzerine gelince ya da odaklanınca yazının anlattığı şey oynar. Konu süzgeci adreste tutulur.\n\nBileşenler: `segmented-control`, `empty-state`, `Button`." } },
  },
} satisfies Meta<typeof BlogIndex>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const TopicFilter: Story = {
  name: "Konu Süzgeci",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole("radio", { name: "Tümü" });
    all.focus();
    // Arrow keys move the choice: Tümü, Ürün, Tasarım.
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const design = canvas.getByRole("radio", { name: "Tasarım" });
    await waitFor(() => expect(design).toHaveAttribute("aria-checked", "true"));
    await expect(design).toHaveFocus();
    await expect(new URLSearchParams(window.location.search).get("konu")).toBe("design");
    await expect(canvas.getByRole("heading", { level: 2, name: "Boş Ekran Bir Sonraki Adımı Söylemeli" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await expect(canvas.queryByText("Aramada Türkçe Harfler")).toBeNull();
  },
};

export const EmptyTopic: Story = {
  name: "Konuda Yazı Yok",
  args: { articles: ARTICLES.filter((article) => article.topic !== "team") },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Ekip" }));
    await expect(await canvas.findByRole("heading", { name: "Bu Konuda Henüz Yazı Yok" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Tüm Yazıları Göster" }));
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Tümü" })).toHaveAttribute("aria-checked", "true"));
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    // The story stays on the state it is named after.
    await userEvent.click(canvas.getByRole("radio", { name: "Ekip" }));
    await expect(await canvas.findByRole("heading", { name: "Bu Konuda Henüz Yazı Yok" })).toBeVisible();
  },
};

export const Single: Story = {
  name: "Tek Yazı",
  args: { articles: ARTICLES.slice(0, 1) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(1);
    await expect(canvas.queryByRole("list")).toBeNull();
    await expect(canvas.getByRole("link", { name: "Yazıyı Oku" })).toHaveAttribute("href", "#yazi-bos-ekran");
  },
};

export const NoImage: Story = {
  name: "Görselsiz Yazı",
  args: { articles: ARTICLES.map(({ cover: _cover, ...article }) => article) },
  play: async ({ canvasElement }) => {
    const lead = within(canvasElement).getByRole("article");
    await expect(lead.querySelector("[data-cover]")).toBeNull();
    // Without a drawing the text takes the whole column.
    const title = within(lead).getByRole("heading", { level: 2 });
    await expect(Math.abs(title.parentElement!.getBoundingClientRect().width - lead.getBoundingClientRect().width)).toBeLessThan(1);
  },
};

export const LongText: Story = {
  name: "Uzun ve Kısa Metin",
  args: {
    articles: [
      { slug: "uzun", topic: "engineering", title: "Takvim Eşitlemesinde Aynı Toplantının Üç Kez Görünmesine Yol Açan Saat Dilimi Varsayımını Nasıl Bulduk", excerpt: "Sorun yalnız yaz saatinin bittiği hafta ve yalnız iki takvimi birden bağlamış kişilerde görülüyordu. Kayıtları yan yana koyana kadar her seferinde başka bir yerde aradık, sonunda tek bir satırdaki varsayım çıktı.", author: "Ayşe Nur Karahanoğlu Büyükdemir", date: "2026-12-20", minutes: 14, cover: "offline" },
      { slug: "kisa", topic: "product", title: "Not", excerpt: "Kısa.", author: "Ali Ak", date: "2026-12-01", minutes: 1 },
      { slug: "bitisik", topic: "product", title: "Çokuzunvebölünemeyenbirürünözelliğiadlandırmasıdenemesi", excerpt: "Bölünemeyen başlık sütundan taşmamalı.", author: "Derya Aksoy", date: "2026-11-01", minutes: 2 },
    ],
  },
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const Empty: Story = {
  name: "Hiç Yazı Yok",
  args: { articles: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "İlk Yazı Henüz Yayında Değil" })).toBeVisible();
    await expect(canvas.queryByRole("radiogroup")).toBeNull();
  },
};
