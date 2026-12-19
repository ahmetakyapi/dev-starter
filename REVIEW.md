# İnceleme Talimatı

<!-- Kısa kalır. /code-review ve taze bağlamlı inceleme bunu okur. -->

Bu depoda hatanın en kötü sonucu: bir kuralın her projeye bozuk yayılması.
Komutlar, hook'lar, şablonlar ve `machine/` bootstrap ile bütün projelere
bağlanır; burada kırılan şey her yerde kırılır. Buna giden bulgu Önemli'dir.

- Davranış hakkındaki her iddia dosya ve satırla kanıtlanır.
- Hook değiştiyse: engelleme yalnız exit 2 mi, `test-hooks.sh`te davranış testi var mı.
- Şablonlara ortak dosya eklendiyse: iki şablonda bayt bayt aynı mı (`SHARED_TEMPLATE_FILES`).
- Komut ya da skill içindeki yol `~/dev-starter/...` mutlak mı; göreli yol başka projede bulunmaz.
- Sayı değiştiyse README görselleri yenilendi mi (`npm run readme:assets`).
- Referans alınan sitenin ya da kaynağın adı depoya yazılmış mı; yazılmaz.
- Üslup ve adlandırma Ufak Not'tur; en çok beş tane yaz. Yeniden incelemede yalnız değişene bak.
