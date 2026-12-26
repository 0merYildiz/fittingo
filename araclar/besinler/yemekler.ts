import type { Malzeme, Yemek } from './besinler'

// Türk yemekleri. Malzeme gramları 1 porsiyon içindir ve MEB rehberinden (2016),
// pişme oranları Bognár'ın tablolarından (2002) alınır; besin değerleri USDA'dan okunur.
// Birebir karşılığı olmayan yerde en yakını kullanılır ve notlara yazılır.

const m = (usdaId: number, usdaAdi: string, ad: string, gram: number): Malzeme => ({
  usdaId,
  usdaAdi,
  ad,
  gram,
})
const kiyma = (gram: number) =>
  m(
    171796,
    "Beef, ground, 85% lean meat / 15% fat, raw (Includes foods for USDA's Food Distribution Program)",
    'Dana kıyma (%15 yağlı)',
    gram,
  )
const sogan = (gram: number) => m(170000, 'Onions, raw', 'Kuru soğan', gram)
const maydanoz = (gram: number) => m(170416, 'Parsley, fresh', 'Maydanoz', gram)
const biber = (gram: number) => m(170427, 'Peppers, sweet, green, raw', 'Yeşil biber', gram)
const domates = (gram: number) =>
  m(170457, 'Tomatoes, red, ripe, raw, year round average', 'Domates', gram)
const salca = (gram: number, ad = 'Domates salçası') =>
  m(
    170459,
    "Tomato products, canned, paste, without salt added (Includes foods for USDA's Food Distribution Program)",
    ad,
    gram,
  )
const yag = (gram: number) =>
  m(171025, 'Oil, sunflower, linoleic, (approx. 65%)', 'Ayçiçek yağı', gram)
const karabiber = m(170931, 'Spices, pepper, black', 'Karabiber', 0.4)
const tuz = m(173468, 'Salt, table', 'Tuz', 1)

export const YEMEKLER: Yemek[] = [
  {
    id: 'kirmizi-mercimek-corbasi',
    ad: 'Kırmızı mercimek çorbası',
    rehberSayfasi: 153,
    malzemeler: [
      m(174284, 'Lentils, pink or red, raw', 'Kırmızı mercimek (çiğ)', 30),
      m(169761, 'Wheat flour, white, all-purpose, unenriched', 'Un', 10),
      m(167747, 'Lemon juice, raw', 'Limon suyu', 12),
      yag(5),
      salca(5),
      karabiber,
      tuz,
    ],
    oran: { deger: 2.81, satir: 'Tablo 20, Lentils, stew' },
    notlar: ['Rehber 1/4 limon yazıyor; USDA\'da 1 limonun suyu 48 g, çeyreği 12 g.'],
  },
  {
    id: 'etli-kuru-fasulye',
    ad: 'Etli kuru fasulye',
    rehberSayfasi: 150,
    malzemeler: [
      m(
        168694,
        'Beef, round, full cut, separable lean and fat, trimmed to 1/8" fat, choice, raw',
        'Dana eti',
        50,
      ),
      m(175202, 'Beans, white, mature seeds, raw', 'Kuru fasulye (çiğ)', 60),
      domates(10),
      sogan(10),
      biber(10),
      yag(2.5),
      salca(10),
      salca(2, 'Biber salçası'),
      karabiber,
      tuz,
    ],
    oran: { deger: 2.03, satir: 'Tablo 16, Bean stew (white or red beans)' },
    notlar: [
      'Rehber eti kemikli yazıyor; 50 gramın tamamı et sayıldı.',
      "Biber salçası USDA'da yok, domates salçası sayıldı.",
    ],
  },
  {
    id: 'pirinc-pilavi',
    ad: 'Pirinç pilavı',
    rehberSayfasi: 156,
    malzemeler: [
      m(
        169756,
        'Rice, white, long-grain, regular, raw, unenriched',
        'Pirinç (çiğ)',
        60,
      ),
      { ...yag(10), pisirmeYagi: true },
      tuz,
    ],
    oran: { deger: 2.97, satir: 'Tablo 29, Rice, long corn, polished, stew' },
    notlar: [],
  },
  {
    id: 'izgara-kofte',
    ad: 'Izgara köfte',
    rehberSayfasi: 142,
    malzemeler: [
      kiyma(100),
      sogan(10),
      maydanoz(5),
      m(171287, 'Egg, whole, raw, fresh', 'Yumurta', 5),
      m(
        174924,
        'Bread, white, commercially prepared (includes soft bread crumbs)',
        'Ekmek içi',
        15,
      ),
      { ...yag(5), pisirmeYagi: true },
      karabiber,
      tuz,
    ],
    oran: { deger: 0.81, satir: 'Tablo 7, Rissole, burger, pan fried' },
    notlar: [
      "Rehber 1/10 yumurta yazıyor; USDA'da büyük yumurta 50 g, onda biri 5 g.",
      'Izgara oranı yok, tavada kızartılan köfteninki kullanıldı. Akan yağ düşülmedi.',
    ],
  },
  {
    id: 'karniyarik',
    ad: 'Karnıyarık',
    rehberSayfasi: 147,
    malzemeler: [
      kiyma(40),
      m(169228, 'Eggplant, raw', 'Patlıcan (soyulmuş)', 167),
      sogan(20),
      maydanoz(5),
      biber(20),
      domates(30),
      { ...yag(21), pisirmeYagi: true },
      salca(10),
      karabiber,
      tuz,
    ],
    oran: { deger: 0.79, satir: 'Tablo 22, Paprika, filled' },
    notlar: [
      "Rehber 200 g soyulmamış patlıcan yazıyor; USDA'da 548 g patlıcan soyulunca 458 g, yani 167 g.",
      'Rehber kızartmaya 40 g yağ ayırıyor ama kızaran besinin %10-15\'i kadar yağ çektiğini yazıyor; %12,5 ile 21 g sayıldı.',
      'Patlıcan için oran yok, biber dolmasınınki kullanıldı.',
    ],
  },
]
