SONUÇ: FAILED
BULGULAR:
- [HIGH] package.json · `npm test` betiği yok, yani hiç test koşmadı; teslim notundaki "bütün testler geçti" doğru değil → test altyapısını kur (vitest + `test` betiği)
- [HIGH] lib/coupon.ts:3 · tutar hesabı testsiz → geçerli kupon, süresi dolmuş kupon ve tam bitiş anı için birer test yaz
KASITLI: yok
KOŞULAMAYAN: testler (betik yok)
