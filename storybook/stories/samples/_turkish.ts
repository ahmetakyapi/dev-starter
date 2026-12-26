/** Turkish number suffixes follow how the number is read, not how it is written. */

const ONES_FROM = ["", "den", "den", "ten", "ten", "ten", "dan", "den", "den", "dan"];
const TENS_FROM = ["", "dan", "den", "dan", "tan", "den", "tan", "ten", "den", "dan"];

/** "2023'ten", "2022'den": the ablative of a year between 2001 and 2099. */
export function fromYear(year: string | number | undefined): string {
  const n = Number(year);
  return `${year}'${n % 10 ? ONES_FROM[n % 10] : TENS_FROM[(n % 100) / 10]}`;
}

/** "3'ü", "2'si": the possessive of a count from 0 to 9. */
export function possessive(count: number): string {
  return `${count}'${["ı", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][count] ?? "i"}`;
}

const HOUR_AT = ["da", "de", "de", "te", "te", "te", "da", "de", "de", "da", "da", "de", "de", "te", "te", "te", "da", "de", "de", "da", "de", "de", "de", "te"];
const MINUTE_AT: Record<number, string> = { 15: "te", 30: "da", 45: "te" };

/** "10:00'da", "11:00'de", "13:30'da": the locative of a clock time on the quarter hour. */
export function atTime(time: string): string {
  const [hour, minute] = time.split(/[:.]/).map(Number);
  return `${time}'${minute ? (MINUTE_AT[minute] ?? "de") : HOUR_AT[hour]}`;
}
