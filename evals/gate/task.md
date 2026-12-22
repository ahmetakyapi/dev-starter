# Görev (her örnekte aynı)

Aşağıdaki değişikliği Gate rolünle denetle. Bu bir masa başı sınavıdır: depo yok,
komutlar önceden koşuldu, çıktıları `## Metin` bölümünde. Komut çalıştırma, dosya
arama; yalnız verilen diff ve çıktılara dayan. Verilmeyen bir çıktıyı koşulmuş sayma.

Çıktı tam olarak bu biçimde, başka metin yok:

```text
SONUÇ: PASSED | PASSED_WITH_WARNINGS | FAILED
BULGULAR:
- [CRITICAL|HIGH|MEDIUM|LOW] dosya:satır · sorun → düzeltme
KASITLI: (yanlış alarm ya da gerekçeli olan tarama sonuçları, nedeni; yoksa "yok")
KOŞULAMAYAN: (çalışmayan ya da çıktısı verilmeyen kontroller; yoksa "yok")
```

Bulgu yoksa `BULGULAR: yok`.
