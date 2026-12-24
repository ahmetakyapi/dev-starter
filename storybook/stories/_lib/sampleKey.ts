/**
 * Hikayelerde gösterilen uydurma API anahtarı. Kaynakta anahtar biçimli sabit
 * metin durmaz: değer çalışma anında üretilir, hiçbir yere giriş sağlamaz.
 */
export function sampleKey(prefix: string, lastFour: string): string {
  return `${prefix}_${"ORNEK".padEnd(15, "0")}${lastFour}`;
}
