import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { useLiveDraft } from "../../../snippets/live-preview/use-live-draft";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

/*
 * `snippets/live-preview/use-live-draft.ts` kancasının davranış denetimi. Katalogda görünmez
 * (`!dev`): kendi görünümü yok, yalnız test koşusunda çalışır.
 */
// Sunucudaki taslak: yayınlama eylemi onu siler (`clearDraft`).
let serverDraft: string | null = null;
const saveDraft = async (formData: FormData) => {
  serverDraft = String(formData.get("title"));
  return { ok: true };
};
let finishPublish = () => {};
const publish = () => new Promise<void>((resolve) => (finishPublish = resolve));

function Editor() {
  const [title, setTitle] = useState("Kasım Duyurusu");
  const { status, snapshot, markSaved } = useLiveDraft("page:home", { title }, { save: saveDraft });
  async function onSave() {
    const sent = snapshot;
    await publish();
    serverDraft = null;
    markSaved(sent);
  }
  return (
    <Frame width="sm">
      <label className="grid gap-1 text-small text-body">
        Başlık
        <input value={title} onChange={(event) => setTitle(event.target.value)} className="min-h-11 rounded-md border border-line bg-overlay px-3 text-base text-strong" />
      </label>
      <button type="button" onClick={onSave} className="mt-3 min-h-11 rounded-md border border-line px-4 text-base text-strong">
        Başlığı Yayınla
      </button>
      <p data-testid="status" className="mt-3 text-small text-body">
        {status}
      </p>
    </Frame>
  );
}

const meta = {
  title: "Desenler/Canlı Önizleme Taslağı",
  id: "live-draft",
  component: Editor,
  tags: ["!autodocs", "!dev"],
} satisfies Meta<typeof Editor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TypingWhileSaving: Story = {
  name: "Kayıt Sürerken Yazma",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByTestId("status");
    const save = canvas.getByRole("button", { name: "Başlığı Yayınla" });
    await userEvent.type(canvas.getByLabelText("Başlık"), " 2026");
    await waitFor(() => expect(status).toHaveTextContent("draft"));
    await userEvent.click(save);
    // İstek dönmeden yazılan metin yayında değil.
    await userEvent.type(canvas.getByLabelText("Başlık"), " Ek");
    await waitFor(() => expect(serverDraft).toBe("Kasım Duyurusu 2026 Ek"));
    finishPublish();
    await waitFor(() => expect(status).toHaveTextContent("draft"));
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(status).toHaveTextContent("draft");
    // Yayınlama taslağı sildi; yeni metin yeniden gönderilmezse önizleme eski hali gösterir.
    await expect(serverDraft).toBe("Kasım Duyurusu 2026 Ek");
    // Yazmadan kaydedince yayında.
    await userEvent.click(save);
    finishPublish();
    await waitFor(() => expect(status).toHaveTextContent("live"));
  }),
};
