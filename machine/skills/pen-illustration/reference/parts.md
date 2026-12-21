# Parçalar — Plan Şeması ve Tarifler

Üretici `scripts/draw.mjs` bu şemayı okur. Model koordinat yansıtmaz, Bézier
köşesi hesaplamaz: nesneyi **üstten bakılmış plan** olarak yazar, kalınlığı
`h` ile verir. Yansıtma, yan yüz, siluet ve gizlenen arka kenar üreticinin
işidir; elle yazılan izometrik yol bir setin ilk kırılan yeridir.

## 1. Dosya

```json
{
  "name": "search",
  "plan": {
    "nesne": "Sayfanın üstünde duran büyüteç, merceğinde çarpı",
    "ozellikler": ["düz sayfa", "kalın mercek", "çapraz sap"],
    "benzeyen": "Saat ya da tabak",
    "ayiran": "Sapı: yuvarlak tek başına büyüteç okunmaz",
    "baglam": "Mercekte çarpı: aranan bulunmadı"
  },
  "stroke": 1.25,
  "parts": [ { "rect": [0, 0, 110, 140], "r": 8, "h": 5 } ]
}
```

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `name` | evet | Dosya ve bileşen anahtarı: küçük harf, rakam, tire |
| `plan.nesne` | evet | Başlığın kelimesi değil, anlamın nesnesi |
| `plan.ayiran` | evet | En yakın benzeyenden ayıran tek özellik; çizimde görünmek zorunda |
| `plan.ozellikler`, `benzeyen`, `baglam` | önerilir | Föyün geri kalanı (SKILL.md § 3.1) |
| `stroke` | hayır | Kalem, ekran pikseli; 0,75-2,5, varsayılan 1,25 |
| `parts` | evet | Arkadan öne sıralı parça listesi |

Doğrulayıcı `plan.nesne` ve `plan.ayiran` olmadan çizmez: çizimin tanınması
burada kazanılır, sonra kurtarılmaz.

## 2. Şekiller

Her parçada TAM BİR şekil anahtarı bulunur. Ölçüler plan birimiyle; nesnenin
uzun kenarı 120-150 birim. Mutlak konum önemli değil, üretici çizimi kendi
kutusuna sığdırır (kenar payı uzun kenarın 1/16'sı).

| Anahtar | Değer | Kapalı mı | Not |
|---|---|---|---|
| `rect` | `[x, y, w, h]` | evet | `r` köşe yarıçapı, varsayılan 8 |
| `circle` | `[cx, cy, r]` | evet | Dört kübikle |
| `ellipse` | `[cx, cy, rx, ry]` | evet | |
| `line` | `[[x, y], …]` | `closed: true` ise | `r` köşeleri yuvarlar (açık çizgide uçlar hariç) |
| `arc` | `[cx, cy, r, başla, bitir]` | hayır | Derece; 0 sağ, artış saat yönünde |
| `check` | `[x, y, s]` | hayır | Kısa iniş, uzun dik çıkış; `s` kenar |
| `cross` | `[cx, cy, s]` | hayır | İki çizgi |
| `chevron` | `[cx, cy, s]` | hayır | `dir`: right, left, up, down |
| `path` | `"M … L … C … Q … Z"` | `Z` ile biterse | Yalnız büyük harf mutlak komut; yay (`A`), `H V S T` ve göreli komut yok |

## 3. Ortak Seçenekler

| Seçenek | Değer | Ne yapar |
|---|---|---|
| `h` | 0-200 | Kapalı şekli katı cisme çevirir: arka yan şerit + ön kapak. Açık çizgiye verilmez |
| `z` | sayı | Yukarı kaldırır. Bir levhanın üstündeki işaret `z = levhanın z'si + h` |
| `plane` | `xy` (varsayılan), `xz`, `yz` | Hangi düzlemde çizildiği (§ 4) |
| `at` | sayı | Dik düzlemin konumu: `xz` için y, `yz` için x |
| `tone` | 1, 2, 3 | 1 gövde, 2 iç işaret (.6), 3 yapı çizgisi (.3). Katı cisim varsayılanı 1, çizgi 2 |
| `solid` | `true` | `h` olmayan kapalı şekil de arkasındakini gizlesin (dik ekran, levha) |
| `arrow` | `start`, `end`, `both` | Açık çizgi ve yayın ucuna ok başı; `arrowSize` varsayılan 6 |
| `align` | `"plan"` | Yatay yüzdeki tik, çarpı ve köşeli okun ekrana hizalanmasını kapatır |

**Ekrana hizalama:** yatay yüzdeki `check`, `cross`, `chevron` planda −45°
döndürülür; böylece ekranda yatayı yatay okunur. Döndürülmezse tik
izdüşümde yassı bir "L" olur (2026-12-19'da ilk sette olan).

**Örtme:** her katı cismin siluetinden bir maske çıkar. O maske yalnız
kendisinden ÖNCE çizilen parçaları keser. Sonuç: sırayı arkadan öne yazarsan
arkada kalan kenar kendiliğinden kaybolur; levhanın üstüne sonra yazılan
işaret kesilmez. Sıra yanlışsa öndeki cisim arkadakinin içinden görünür.

## 4. Düzlemler

- **`xy`** (yatay): plan, `b` ekseni "ileri" (izleyiciye doğru, ekranda sol
  aşağı). Kalınlık yukarı. Kağıt, tepsi, rozet, blok.
- **`xz`** (dik, sol ön yüze paralel): `[a, b]` = `[x, yükseklik]`, `at` = y.
  Kalınlık öne (+y). Dik ok, bayrak, ekran, kapak.
- **`yz`** (dik, sağ ön yüze paralel): `[a, b]` = `[y, yükseklik]`, `at` = x.
  Kalınlık öne (+x).

Dik düzlemde ikinci koordinat yukarı doğru artar; `z` yine tabanı kaldırır.

## 5. Kalınlık ve Yarıçap

| Nesne | `h` | `r` |
|---|---|---|
| Kağıt, kart, pano | 4-6 | 8 |
| Zarf, bilet | 3 | 3 |
| Tepsi, kutu tabanı | 10-14 | 10 |
| Rozet, disk | 8-12 | daire |
| Blok, küp | genişliğin yarısı ile tamamı arası | 6 |
| Dik ok, bayrak (kalınlık) | 3-10 | 2 |
| Küçük düğme, klips | 5-6 | 3-4 |
| Tik, çarpı, kısa çizgi | yok | 1,5 |

## 6. Tarifler

Hepsi `assets/examples/` içinde tam dosya olarak durur.

- **Kağıt + satırlar:** `rect` `h: 5`; satırlar `line`, `z: 5`, `tone: 3`, en
  çok iki üç satır. Yazı yok, satır yazının yerini tutar.
- **Tepsi ve iç kuyu:** `rect` `h: 14`; üstte ondan 14 birim içeride ikinci
  `rect`, `z: 14`, `tone: 3` (`inbox.json`).
- **Havada duran parça:** ince levha `z`'si alttakinin üstünden 25-35 birim
  yukarıda; gölge çizilmez, boşluk yeter (`inbox.json` zarfı).
- **Dik ok:** kapalı `line`, `plane: "xz"`, `at` tepsinin ortası eksi
  kalınlığın yarısı, `h: 10`; taban yüksekliği tepsinin `h`'si (`upload.json`).
- **Büyüteç:** sap önce (kapalı dörtgen, `h` merceğinkiyle aynı), mercek
  sonra; mercek sapın ucunu örter. Sap ekranda sağa uzansın (`search.json`).
- **Üst üste bloklar:** alttaki önce, üstteki `z` = alttakinin `h`'si; yerde
  ayrı duran blok en son (en önde) (`step-build.json`).
- **Bayrak:** taban disk, direk `line` `plane: "xz"` `tone: 1`, flama kapalı
  `line` aynı düzlemde `h: 3` (`step-launch.json`).

## 7. Derlenmiş Çıktı

`--json` ve `--tsx` aynı veriyi verir: `viewBox`, `paths` (`d`, `tone`,
`part`, `len`), `occluders` (`d`, `part`). Bir yol, `part` değeri kendisinden
büyük her örtücüyle maskelenir. `len` kendini çizme süresinin payıdır.
`snippets/ui/spot-art.tsx` bu veriyi `--sync` ile içine alır.
