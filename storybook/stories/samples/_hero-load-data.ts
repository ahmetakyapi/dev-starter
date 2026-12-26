/* One sample day of three sites, in kW. The furnace is the only movable load. */

export const LIMIT = 400;
export const FURNACE_KW = 150;
export const FURNACE_HOURS = 4;

const COLD = [80, 80, 80, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 125, 125, 120, 115, 105, 100, 95, 90, 85, 80, 80];
const SHOP = [10, 10, 10, 10, 10, 10, 15, 25, 45, 60, 62, 65, 66, 66, 64, 62, 62, 66, 70, 68, 55, 25, 12, 10];
const PLANT = [55, 55, 55, 55, 55, 60, 75, 110, 140, 148, 150, 150, 130, 140, 150, 148, 145, 130, 95, 75, 65, 60, 55, 55];

export const clock = (hour: number) => `${String(hour % 24).padStart(2, "0")}.00`;

export function day(start: number) {
  const hours = COLD.map((cold, hour) => {
    const furnace = hour >= start && hour < start + FURNACE_HOURS ? FURNACE_KW : 0;
    const base = cold + SHOP[hour] + PLANT[hour];
    return { hour, base, furnace, total: base + furnace };
  });
  const peak = hours.reduce((a, b) => (b.total > a.total ? b : a));
  const first = hours.find((h) => h.total > LIMIT);
  return { hours, peak, first };
}

export function verdict(start: number) {
  const { peak, first } = day(start);
  const span = `Fırın ${clock(start)} ile ${clock(start + FURNACE_HOURS)} arası.`;
  return first
    ? { over: true, span, text: `Saat ${clock(peak.hour)} toplamı ${peak.total} kW, sınır ${peak.total - LIMIT} kW aşılıyor.` }
    : { over: false, span, text: `Gün boyu sınırın altında, en yüksek ${peak.total} kW.` };
}
