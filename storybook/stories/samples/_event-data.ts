/** Programme of the made-up conference, shared by the poster scene and the timetable. */

export type Session = { title: string; who?: string };
export type Slot = { start: string; end: string } & ({ shared: Session } | { main: Session; lab: Session });
export type Hall = "main" | "lab";

export const HALLS = { main: "Ana Salon", lab: "Atölye Salonu" } as const;

export const PROGRAMME: readonly Slot[] = [
  { start: "09:00", end: "09:45", shared: { title: "Kayıt ve Kahve" } },
  { start: "09:45", end: "10:00", shared: { title: "Açılış Konuşması" } },
  { start: "10:00", end: "11:00", main: { title: "Şehrin Tabelaları Ne Anlatıyor", who: "Melis Tunç" }, lab: { title: "Kağıt Üzerinde Arayüz Denemesi", who: "Arda Güneş" } },
  { start: "11:15", end: "12:15", main: { title: "Az Ekranla Çok İş", who: "Cem Bulut" }, lab: { title: "Erişilebilirlik Denetimi Uygulaması", who: "Sude Aktaş" } },
  { start: "12:15", end: "13:30", shared: { title: "Öğle Arası" } },
  { start: "13:30", end: "14:30", main: { title: "Harflerin Ses Tonu", who: "İpek Sönmez" }, lab: { title: "Araştırma Notundan Karara", who: "Kaan Eren" } },
  { start: "14:45", end: "15:45", main: { title: "Yanlış Giden Bir Yeniden Tasarım", who: "Cem Bulut" }, lab: { title: "Hareketi Kodla Çizmek", who: "Arda Güneş" } },
  { start: "16:00", end: "17:00", shared: { title: "Kapanış Söyleşisi ve Soru Cevap" } },
];

export const HALL_KEYS = Object.keys(HALLS) as Hall[];

export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export function phaseOf(slot: Slot, now: string | null) {
  if (!now) return "next";
  if (minutes(now) >= minutes(slot.end)) return "past";
  return minutes(now) >= minutes(slot.start) ? "now" : "next";
}

/** One picked talk: the slot it sits in and the hall. */
export const pickKey = (slot: Slot, hall: Hall) => `${slot.start}-${hall}`;
