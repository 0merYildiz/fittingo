// USDA kayıtlarından uygulamanın besinlerini çıkarır ve denetler.
// Dosya okumaz, yazmaz; onları calistir.mjs yapar.

export const KATEGORILER = [
  'Süt, yoğurt, peynir',
  'Yumurta',
  'Et ve tavuk',
  'Balık ve deniz ürünleri',
  'Baklagiller',
  'Ekmek, tahıl, makarna',
  'Sebzeler',
  'Meyveler',
  'Kuruyemiş ve tohumlar',
  'Yağlar ve soslar',
  'Tatlı ve atıştırmalıklar',
  'İçecekler',
  'Türk yemekleri',
] as const
export type Kategori = (typeof KATEGORILER)[number]

/** Elle yazılan seçim. İçinde besin değeri yoktur, değerler USDA dosyasından okunur. */
export interface Secim {
  usdaId: number
  /** USDA'daki adın aynısı; yanlış yazılmış bir numarayı yakalar. */
  usdaAdi: string
  ad: string
  kategori: Kategori
  /** Gramı da USDA'daki porsiyon kaydından okunur. */
  porsiyon?: { usdaId: number; ad: string }
}

export interface UsdaKaydi {
  fdcId: number
  description: string
  dataType: string
  foodNutrients: { nutrient: { id: number; unitName: string }; amount?: number }[]
  foodPortions?: { id: number; amount?: number; gramWeight: number }[]
}

/** Değerler 100 gram içindir. */
export interface HazirBesin {
  kaynakId: string
  ad: string
  kategori: Kategori
  degerler: { kalori: number; protein: number; karbonhidrat: number; yag: number }
  porsiyon: { ad: string; miktar: number } | null
}

export interface Sapma {
  ad: string
  kaynakId: string
  kalori: number
  makrodan: number
}

export interface Sonuc {
  besinler: HazirBesin[]
  hatalar: string[]
  sapmalar: Sapma[]
}

const PROTEIN = 1003
const YAG = 1004
const KARBONHIDRAT = 1005
// Kalori üç ayrı numarayla yazılabiliyor; ilk bulunan alınır:
// genel kayıt, besine özel katsayılar, genel katsayılar.
const KALORI = [1008, 2048, 2047]

function oku(kayit: UsdaKaydi, numara: number, birim: string): number | null {
  const miktar = kayit.foodNutrients.find(
    ({ nutrient }) => nutrient.id === numara && nutrient.unitName === birim,
  )?.amount
  return miktar !== undefined && Number.isFinite(miktar) && miktar >= 0 ? miktar : null
}

/** 4P + 4K + 9Y */
export function makrodanKalori({ protein, karbonhidrat, yag }: HazirBesin['degerler']): number {
  return 4 * protein + 4 * karbonhidrat + 9 * yag
}

/** Fark hem 20 kcal'den hem kayıtlı kalorinin %15'inden fazlaysa büyüktür. */
export function buyukSapma(kalori: number, makrodan: number): boolean {
  const fark = Math.abs(kalori - makrodan)
  return fark > 20 && fark > kalori * 0.15
}

function tekrarlar(degerler: (string | number)[]): (string | number)[] {
  return [...new Set(degerler.filter((deger, sira) => degerler.indexOf(deger) !== sira))]
}

export function besinleriCikar(secimler: Secim[], kayitlar: Map<number, UsdaKaydi>): Sonuc {
  const besinler: HazirBesin[] = []
  const sapmalar: Sapma[] = []
  const hatalar = [
    ...tekrarlar(secimler.map(({ usdaId }) => usdaId)).map(
      (id) => `usda:${id} seçim listesinde birden çok kez var`,
    ),
    ...tekrarlar(secimler.map(({ ad }) => ad.trim().toLocaleLowerCase('tr'))).map(
      (ad) => `"${ad}" adı birden çok besinde kullanılmış`,
    ),
  ]

  for (const secim of [...secimler].sort((a, b) => a.usdaId - b.usdaId)) {
    const kaynakId = `usda:${secim.usdaId}`
    const hata = (yazi: string) => hatalar.push(`${secim.ad} (${kaynakId}): ${yazi}`)

    const kayit = kayitlar.get(secim.usdaId)
    if (!kayit) {
      hata('USDA dosyalarında bulunamadı')
      continue
    }
    if (kayit.description !== secim.usdaAdi) {
      hata(`USDA'daki adı farklı: "${kayit.description}"`)
      continue
    }

    const kalori = KALORI.map((numara) => oku(kayit, numara, 'kcal')).find((d) => d !== null) ?? null
    const protein = oku(kayit, PROTEIN, 'g')
    const karbonhidrat = oku(kayit, KARBONHIDRAT, 'g')
    const yag = oku(kayit, YAG, 'g')
    if (kalori === null || protein === null || karbonhidrat === null || yag === null) {
      const eksikler = Object.entries({ kalori, protein, karbonhidrat, yağ: yag })
        .filter(([, deger]) => deger === null)
        .map(([ad]) => ad)
      // Eksik değer sıfır sayılmaz.
      hata(`USDA'da eksik değer: ${eksikler.join(', ')}`)
      continue
    }

    let porsiyon: HazirBesin['porsiyon'] = null
    if (secim.porsiyon) {
      const { usdaId, ad } = secim.porsiyon
      const bulunan = kayit.foodPortions?.find(({ id }) => id === usdaId)
      const adet = bulunan?.amount ?? 1
      if (!bulunan || !(bulunan.gramWeight > 0) || !(adet > 0)) {
        hata(`${usdaId} numaralı porsiyon bulunamadı`)
        continue
      }
      // USDA "2 kaşık = 34 g" gibi yazabilir; burada 1 tanesi gerekir.
      porsiyon = { ad, miktar: bulunan.gramWeight / adet }
    }

    const degerler = { kalori, protein, karbonhidrat, yag }
    besinler.push({ kaynakId, ad: secim.ad, kategori: secim.kategori, degerler, porsiyon })
    const makrodan = makrodanKalori(degerler)
    if (buyukSapma(kalori, makrodan)) sapmalar.push({ ad: secim.ad, kaynakId, kalori, makrodan })
  }
  return { besinler, hatalar, sapmalar }
}

const yaz = (sayi: number) => String(Math.round(sayi * 10) / 10).replace('.', ',')

/** İnsanın okuyacağı denetim raporu (Markdown). */
export function raporYaz(
  { besinler, hatalar, sapmalar }: Sonuc,
  kayitlar: Map<number, UsdaKaydi>,
): string {
  const liste = (satirlar: string[]) =>
    satirlar.length ? satirlar.map((satir) => `- ${satir}`).join('\n') : 'Yok.'
  return `# Besin denetim raporu

Bu dosyayı script yazar, elle değiştirilmez. Değerler 100 gram içindir.

Kaynak: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov

- Alınan besin: ${besinler.length}
- Hata: ${hatalar.length}
- Büyük kalori sapması: ${sapmalar.length}

## Hatalar

${liste(hatalar)}

## Büyük kalori sapmaları

Kayıtlı kalori ile 4P + 4K + 9Y arasındaki fark hem %15'ten hem 20 kcal'den fazla olanlar. Değerler düzeltilmedi.

${liste(sapmalar.map((s) => `${s.ad} (${s.kaynakId}): ${yaz(s.kalori)} kcal, makrolardan ${yaz(s.makrodan)} kcal`))}

## Besinler

| Ad | Kategori | kcal | P | K | Y | 4P+4K+9Y | Porsiyon | Kaynak | USDA adı |
|---|---|---|---|---|---|---|---|---|---|
${besinler
  .map(({ ad, kategori, degerler: d, porsiyon, kaynakId }) => {
    const kayit = kayitlar.get(Number(kaynakId.replace('usda:', '')))
    return `| ${ad} | ${kategori} | ${yaz(d.kalori)} | ${yaz(d.protein)} | ${yaz(d.karbonhidrat)} | ${yaz(d.yag)} | ${yaz(makrodanKalori(d))} | ${porsiyon ? `1 ${porsiyon.ad} = ${yaz(porsiyon.miktar)} g` : '–'} | ${kaynakId} | ${kayit?.description} (${kayit?.dataType}) |`
  })
  .join('\n')}
`
}
