// Bilgisayarda çalışır: npm run besinler
// kaynak-veri/ içindeki USDA dosyalarını okur, besinler.json ve rapor.md yazar.
import { readFileSync, writeFileSync } from 'node:fs'
import { besinleriCikar, raporYaz } from './besinler.ts'
import { SECIMLER } from './secim.ts'
import { YEMEKLER } from './yemekler.ts'

const DOSYALAR = {
  'FoodData_Central_sr_legacy_food_json_2018-04.json': 'SRLegacyFoods',
  'FoodData_Central_foundation_food_json_2026-10-29.json': 'FoundationFoods',
}
const burada = (ad) => new URL(ad, import.meta.url)

const kayitlar = new Map()
for (const [dosya, alan] of Object.entries(DOSYALAR)) {
  let yazi
  try {
    yazi = readFileSync(burada(`../../kaynak-veri/${dosya}`), 'utf8')
  } catch {
    console.error(`kaynak-veri/${dosya} okunamadı. Nereden ineceği araclar/besinler/OKU.md'de.`)
    process.exit(1)
  }
  for (const kayit of JSON.parse(yazi)[alan]) {
    if (kayitlar.has(kayit.fdcId)) throw new Error(`İki dosyada aynı numara: ${kayit.fdcId}`)
    kayitlar.set(kayit.fdcId, kayit)
  }
}

const sonuc = besinleriCikar(SECIMLER, kayitlar, YEMEKLER)
writeFileSync(burada('rapor.md'), raporYaz(sonuc, kayitlar, YEMEKLER))
console.log(
  `${kayitlar.size} USDA kaydı okundu. Besin: ${sonuc.besinler.length}, hata: ${sonuc.hatalar.length}, büyük sapma: ${sonuc.sapmalar.length}`,
)
if (sonuc.hatalar.length) {
  console.error(sonuc.hatalar.join('\n'))
  console.error('Hata olduğu için besinler.json değiştirilmedi.')
  process.exit(1)
}
writeFileSync(burada('besinler.json'), JSON.stringify(sonuc.besinler, null, 2) + '\n')
