## Bağlam
blog · Next.js hata anlatısı; tarih sunucuda UTC'ye, tarayıcıda yerel saate göre biçimleniyordu, timeZone ayarı eklenince düzeldi
## Metin
Hydration hatası, sunucu ve istemcinin farklı HTML üretmesinden kaynaklanmaktadır. Bu durum, tarih biçimlendirmesinin sunucuda UTC ile, tarayıcıda ise yerel saat dilimiyle gerçekleştirilmesi nedeniyle meydana gelmekteydi. Çözüm olarak `timeZone: 'Europe/Istanbul'` parametresi eklendi.
