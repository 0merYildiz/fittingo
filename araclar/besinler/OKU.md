# Hazır besin listesi

Bilgisayarda çalışır, uygulamaya girmez.

| Dosya | Görevi |
|---|---|
| `secim.ts` | Hangi besinlerin alınacağı: USDA numarası, Türkçe ad, kategori, porsiyon. Elle yazılır, besin değeri içermez |
| `yemekler.ts` | Türk yemeklerinin malzeme gramları, pişme oranı ve notları. Elle yazılır |
| `besinler.ts` | Değerleri çıkaran ve denetleyen hesaplar |
| `calistir.mjs` | Dosyaları okur, sonucu yazar |
| `besinler.json` | Script'in çıkardığı liste. Elle değiştirilmez |
| `rapor.md` | Denetim raporu. Elle değiştirilmez |

## Çalıştırma

1. Şu iki dosyayı indirip zip'lerini projedeki `kaynak-veri/` klasörüne aç (Git'e girmez):
   - https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_json_2018-04.zip
   - https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-10-29.zip
2. `npm run besinler`

Bir hata varsa `besinler.json` değişmez; neden `rapor.md`'de yazar.

## Kaynak

U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov (CC0 1.0)
