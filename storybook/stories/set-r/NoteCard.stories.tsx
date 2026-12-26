import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { AtSign } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { NoteCard, NoteList, NoteMedia } from "@/components/ui/note-card";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const NOW = new Date("2026-11-27T10:00:00");
const AUTHOR = { name: "Derin Aksoy", handle: "derinaksoy" };

function Tabs() {
  return (
    <div className="grid aspect-[16/9] place-items-center">
      <div className="flex gap-1 rounded-full bg-overlay p-1 text-small shadow-raised">
        {["Keşfet", "Kişisel", "Çalışma Alanı", "Paylaşılan"].map((t, i) => (
          <span key={t} className={i === 3 ? "rounded-full bg-surface px-3 py-1 text-strong" : "px-3 py-1 text-muted"}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A note with working actions: reply opens a box, repost counts you in, play runs the scene. */
function LiveNote(props: ComponentProps<typeof NoteCard> & { scene?: ReactNode; sceneLabel?: string }) {
  const { scene, sceneLabel = "", ...note } = props;
  const [writing, setWriting] = useState(false);
  const [mine, setMine] = useState<string[]>([]);
  const [reposted, setReposted] = useState(false);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="grid gap-2">
      <NoteCard
        {...note}
        replies={(note.replies ?? 0) + mine.length}
        reposts={(note.reposts ?? 0) + (reposted ? 1 : 0)}
        onReply={() => setWriting((open) => !open)}
        onRepost={() => setReposted((value) => !value)}
        media={
          scene ? (
            <NoteMedia label={sceneLabel} onPlay={playing ? undefined : () => setPlaying(true)}>
              {scene}
              {playing ? (
                <button type="button" onClick={() => setPlaying(false)} className="absolute right-2 bottom-2 min-h-11 rounded-full bg-overlay px-4 text-small font-medium text-strong shadow-raised">
                  Durdur
                </button>
              ) : null}
            </NoteMedia>
          ) : (
            note.media
          )
        }
      />
      {reposted ? (
        <p role="status" className="px-2 text-small text-muted">
          Kendi akışında paylaştın. Geri almak için aynı butona bas.
        </p>
      ) : null}
      {playing ? (
        <p role="status" className="px-2 text-small text-muted">
          Oynatılıyor: {sceneLabel}
        </p>
      ) : null}
      {mine.map((text, i) => (
        <p key={i} className="ml-8 rounded-xl bg-surface px-3 py-2 text-base text-body">
          <span className="font-medium text-strong">Sen: </span>
          {text}
        </p>
      ))}
      {writing ? (
        <form
          className="ml-8 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const text = String(new FormData(event.currentTarget).get("yanit") ?? "").trim();
            if (!text) return;
            setMine((list) => [...list, text]);
            setWriting(false);
          }}
        >
          <input
            name="yanit"
            aria-label="Yanıtın"
            required
            autoFocus
            onKeyDown={(event) => event.key === "Escape" && setWriting(false)}
            className="min-h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-surface-sunken px-3 text-base text-strong focus-visible:border-line-focus focus-visible:shadow-focus"
          />
          <Button type="submit">Yanıtla</Button>
        </form>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Not Kartı",
  id: "note-card",
  component: NoteCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Kısa not ya da gönderi: avatar, ad, @kullanıcı · göreli zaman, sağ üstte kaynak ikonu; boş satırlarda paragraflanan metin, isteğe oynat butonlu poster, altta yanıt / yeniden paylaş / beğeni. Her kart `<article>`, adı yazar + zaman. `NoteList` 8 px aralıkla dizer.",
      },
    },
  },
  args: {
    author: AUTHOR,
    time: "2026-11-26T22:00:00",
    now: NOW,
    children: "arayüz, durum değişince kayarsa daha yumuşak hissettiriyor.\n\nsekmeler, anahtarlar, menüler. bir şeyi oynat, gerisi takip etsin.",
    likes: 14,
    replies: 2,
  },
  render: (args) => (
    <Frame width="md">
      <LiveNote {...args} />
    </Frame>
  ),
} satisfies Meta<typeof NoteCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("article", { name: "Derin Aksoy 12 sa" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("paragraph").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Beğen, 14 beğeni" }));
    await expect(canvas.getByRole("button", { name: "Beğen, 15 beğeni" })).toHaveAttribute("aria-pressed", "true");
  }),
};

export const Feed: Story = {
  name: "Not Akışı",
  render: () => (
    <Frame width="md">
      <NoteList label="Notlar">
        <LiveNote author={AUTHOR} time="2026-11-27T08:00:00" now={NOW} source={<AtSign />} sourceLabel="İlk yayımlandığı yer" likes={6} replies={1}>
          {"sekmelerde seçili zemin aralarında gezince daha yumuşak.\n\ntek hap hem yerini hem genişliğini yayla değiştirir.\nyay sertliği: 260\nsönüm oranı: 0,725"}
        </LiveNote>
        <LiveNote
          author={AUTHOR}
          time="2026-11-16T09:00:00"
          now={NOW}
          likes={220}
          liked
          replies={14}
          sceneLabel="Sekme geçişi"
          scene={<Tabs />}
        >
          {"kenar çubuğu yerinde kalsın, içerik üstünden kaysın. daha az yarışan hareket, daha az zıplama."}
        </LiveNote>
      </NoteList>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: "Notlar" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("article")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: "Oynat: Sekme geçişi" }));
    await expect(canvas.getByText("Oynatılıyor: Sekme geçişi")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Yanıtla, 1 yanıt" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Yanıtın" }), "Katılıyorum{Enter}");
    await expect(canvas.getByRole("button", { name: "Yanıtla, 2 yanıt" })).toBeInTheDocument();
  },
};
