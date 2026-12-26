import type { Secim } from './besinler'

// Buraya kalori veya makro yazılmaz: script onları USDA dosyasından okur.
// Şimdilik yalnızca scripti denemek için birkaç besin var; asıl örnek 3.3'te gelecek.
export const SECIMLER: Secim[] = [
  {
    usdaId: 171287,
    usdaAdi: 'Egg, whole, raw, fresh',
    ad: 'Yumurta (çiğ)',
    kategori: 'Yumurta',
    porsiyon: { usdaId: 88374, ad: 'büyük boy' },
  },
  {
    usdaId: 173944,
    usdaAdi: 'Bananas, raw',
    ad: 'Muz',
    kategori: 'Meyveler',
    porsiyon: { usdaId: 93515, ad: 'orta boy' },
  },
  { usdaId: 172420, usdaAdi: 'Lentils, raw', ad: 'Mercimek (çiğ)', kategori: 'Baklagiller' },
  {
    usdaId: 172421,
    usdaAdi: 'Lentils, mature seeds, cooked, boiled, without salt',
    ad: 'Mercimek (haşlanmış, tuzsuz)',
    kategori: 'Baklagiller',
  },
  {
    usdaId: 171413,
    usdaAdi: 'Oil, olive, salad or cooking',
    ad: 'Zeytinyağı',
    kategori: 'Yağlar ve soslar',
    porsiyon: { usdaId: 88667, ad: 'yemek kaşığı' },
  },
  {
    usdaId: 2710820,
    usdaAdi: 'Bulgur, dry, raw',
    ad: 'Bulgur (çiğ)',
    kategori: 'Ekmek, tahıl, makarna',
  },
]
