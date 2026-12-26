import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { VoiceNote, VoiceNotePlayer } from "@/components/ui/voice-note";
import { testOnly } from "../_lib/testOnly";

/* Mikrofon yok: düzeyler tohumlu bir dalgadan gelir (hikaye gerçek ses kaydetmez). */
const dalga = (i: number) => Math.min(1, Math.abs(Math.sin(i * 0.9) * 0.55 + Math.sin(i * 0.31) * 0.35) + 0.08);
const TEPELER = Array.from({ length: 40 }, (_, i) => dalga(i + 3));

function Kayit({ onSend, onCancel, onStart }: { onSend: (sec: number) => void; onCancel: () => void; onStart: () => void }) {
  const [kayitta, setKayitta] = useState(false);
  const [duzeyler, setDuzeyler] = useState<number[]>([]);

  useEffect(() => {
    if (!kayitta) return;
    let i = 0;
    const id = window.setInterval(() => setDuzeyler((l) => [...l.slice(-63), dalga(i++)]), 90);
    return () => window.clearInterval(id);
  }, [kayitta]);

  const bitir = () => {
    setKayitta(false);
    setDuzeyler([]);
  };

  return (
    <div className="flex min-h-14 items-center gap-2 rounded-xl bg-overlay p-1.5 pl-4 shadow-raised ring-1 ring-line">
      {kayitta ? null : <span className="flex-1 text-base text-muted">Bir Mesaj Yaz</span>}
      <VoiceNote
        recording={kayitta}
        levels={duzeyler}
        onStart={() => {
          setKayitta(true);
          onStart();
        }}
        onCancel={() => {
          bitir();
          onCancel();
        }}
        onSend={(sec) => {
          bitir();
          onSend(sec);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Bileşenler/Yapay Zeka/Sesli Not",
  id: "voice-note",
  component: VoiceNote,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Sesli not çubuğu: mikrofon butonu kayıt çubuğuna açılır (süre sayacı, canlı dalga formu, vazgeç, gönder). Kaydı uygulama yönetir: bileşen `recording` ve `levels` alır, mikrofona kendisi erişmez. `VoiceNotePlayer` kaydedilmiş notun dalgasını, oynat/duraklat butonunu ve süresini gösterir. Durum `aria-live` ile duyurulur, Esc iptal eder. Hikaye gerçek ses kaydetmez.",
      },
    },
  },
  args: { recording: false, onStart: fn(), onCancel: fn(), onSend: fn() },
  render: (args) => (
    <div className="mx-auto w-full max-w-md rounded-xl bg-surface p-5">
      <Kayit onStart={args.onStart} onCancel={args.onCancel} onSend={args.onSend} />
    </div>
  ),
} satisfies Meta<typeof VoiceNote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const live = canvasElement.querySelector("[aria-live]")!;
    await userEvent.click(canvas.getByRole("button", { name: "Sesli Not Kaydet" }));
    await expect(args.onStart).toHaveBeenCalledTimes(1);
    await expect(live).toHaveTextContent("Kayıt başladı");
    await expect(canvas.getByRole("timer")).toHaveTextContent("0:00");
    // Odak kaybolmaz: Gönder'e geçer.
    const send = canvas.getByRole("button", { name: "Sesli Notu Gönder" });
    await waitFor(() => expect(send).toHaveFocus());
    await expect(canvasElement.querySelectorAll("[data-wave] > span")).toHaveLength(28);

    // Esc iptal eder, odak mikrofona döner.
    await userEvent.keyboard("{Escape}");
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    await expect(live).toHaveTextContent("Kayıt iptal edildi");
    const mic = canvas.getByRole("button", { name: "Sesli Not Kaydet" });
    await waitFor(() => expect(mic).toHaveFocus());

    await userEvent.click(mic);
    await userEvent.click(canvas.getByRole("button", { name: "Sesli Notu Gönder" }));
    await expect(args.onSend).toHaveBeenCalledWith(expect.any(Number));
    await expect(live).toHaveTextContent("Sesli not gönderildi");
  }),
};

function Oynatici() {
  const [caliyor, setCaliyor] = useState(false);
  const [konum, setKonum] = useState(0);
  return (
    <VoiceNotePlayer
      label="Sesli Not, Elif"
      peaks={TEPELER}
      durationSec={42}
      playing={caliyor}
      progress={konum / 42}
      onToggle={() => setCaliyor((v) => !v)}
      onSeek={setKonum}
    />
  );
}

export const Player: Story = {
  name: "Kayıtlı Not",
  render: () => (
    <div className="mx-auto grid w-full max-w-md gap-3 rounded-xl bg-surface p-5">
      <Oynatici />
      <VoiceNotePlayer label="Sesli Not, Yalnız Görsel" peaks={TEPELER.slice(8)} durationSec={75} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const player = within(canvas.getByRole("group", { name: "Sesli Not, Elif" }));
    await userEvent.click(player.getByRole("button", { name: "Oynat" }));
    await expect(player.getByRole("button", { name: "Duraklat" })).toBeInTheDocument();

    const slider = player.getByRole("slider", { name: "Sesli Not, Elif: Konum" });
    slider.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(slider).toHaveAttribute("aria-valuenow", "10");
    await expect(slider).toHaveAttribute("aria-valuetext", "10 saniye / 42 saniye");
    await expect(player.getByText(/0:10 \/ 0:42/)).toBeInTheDocument();
    await userEvent.keyboard("{End}");
    await expect(slider).toHaveAttribute("aria-valuenow", "42");

    // Ses öğesi ve niyet yoksa yalnız görsel: buton kapalı, sürgü yok.
    const still = within(canvas.getByRole("group", { name: "Sesli Not, Yalnız Görsel" }));
    await expect(still.getByRole("button", { name: "Oynat" })).toBeDisabled();
    await expect(still.queryByRole("slider")).toBeNull();
    await expect(still.getByText("1:15")).toBeInTheDocument();
  },
};

function Chat() {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(16);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setAt((s) => (s >= 42 ? 0 : s + 1)), 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  return (
    <div className="grid w-[min(100vw-2rem,25rem)] gap-3 rounded-2xl bg-surface p-4">
      <p className="max-w-[85%] justify-self-start rounded-2xl rounded-bl-sm bg-overlay px-4 py-2.5 text-base text-strong shadow-raised">Cumartesi teslimatını kaçta alabiliriz?</p>
      <div className="grid w-[92%] justify-self-end">
        <VoiceNotePlayer label="Sesli Not, Elif" peaks={TEPELER} durationSec={42} playing={playing} progress={at / 42} onToggle={() => setPlaying((v) => !v)} onSeek={setAt} />
      </div>
      <p className="max-w-[85%] justify-self-start rounded-2xl rounded-bl-sm bg-overlay px-4 py-2.5 text-base text-strong shadow-raised">Tamam, 10.30 bizim için uygun.</p>
      <Kayit onStart={() => undefined} onCancel={() => undefined} onSend={() => undefined} />
    </div>
  );
}

/** A voice note where it lives: between two messages, with the recorder underneath. */
export const InChat: Story = { name: "Sohbette", parameters: { layout: "centered" }, render: () => <Chat /> };
