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

export interface Malzeme {
  usdaId: number
  usdaAdi: string
  ad: string
  gram: number
  /** Besin değerine girer, pişmiş ağırlık oranına girmez. */
  pisirmeYagi?: boolean
}

/** Değerleri malzemelerinden hesaplanan yemek; gramlar 1 porsiyon içindir. */
export interface Yemek {
  id: string
  ad: string
  rehberSayfasi: number
  malzemeler: Malzeme[]
  /** Pişmiş ağırlığın, su ve pişirme yağı dışındaki çiğ ağırlığa oranı. */
  oran: { deger: number; satir: string }
  notlar: string[]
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
  /** Malzemelerden hesaplandıysa true. */
  tahmini: boolean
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

/** Kaydın 100 gramlık değerlerini verir; güvenilmeyen kayıtta nedenini yazar. */
function degerleriOku(
  kayitlar: Map<number, UsdaKaydi>,
  usdaId: number,
  usdaAdi: string,
): { kayit: UsdaKaydi; degerler: HazirBesin['degerler'] } | string {
  const kayit = kayitlar.get(usdaId)
  if (!kayit) return 'USDA dosyalarında bulunamadı'
  if (kayit.description !== usdaAdi) return `USDA'daki adı farklı: "${kayit.description}"`

  const kalori = KALORI.map((numara) => oku(kayit, numara, 'kcal')).find((d) => d !== null) ?? null
  const protein = oku(kayit, PROTEIN, 'g')
  const karbonhidrat = oku(kayit, KARBONHIDRAT, 'g')
  const yag = oku(kayit, YAG, 'g')
  if (kalori === null || protein === null || karbonhidrat === null || yag === null) {
    const eksikler = Object.entries({ kalori, protein, karbonhidrat, yağ: yag })
      .filter(([, deger]) => deger === null)
      .map(([ad]) => ad)
    // Eksik değer sıfır sayılmaz.
    return `USDA'da eksik değer: ${eksikler.join(', ')}`
  }
  return { kayit, degerler: { kalori, protein, karbonhidrat, yag } }
}

const yuvarla = (sayi: number) => Math.round(sayi * 10) / 10

/** Pişmiş porsiyonun gramı. Pişirme yağı ve su, orana girmez. */
export function pismisAgirlik({ malzemeler, oran }: Yemek): number {
  const cig = malzemeler.reduce((t, { gram, pisirmeYagi }) => t + (pisirmeYagi ? 0 : gram), 0)
  return Math.round(cig * oran.deger)
}

export function besinleriCikar(
  secimler: Secim[],
  kayitlar: Map<number, UsdaKaydi>,
  yemekler: Yemek[] = [],
): Sonuc {
  const besinler: HazirBesin[] = []
  const hatalar = [
    ...tekrarlar([...secimler.map(({ usdaId }) => `usda:${usdaId}`), ...yemekler.map(({ id }) => `yemek:${id}`)]).map(
      (id) => `${id} seçim listesinde birden çok kez var`,
    ),
    ...tekrarlar([...secimler, ...yemekler].map(({ ad }) => ad.trim().toLocaleLowerCase('tr'))).map(
      (ad) => `"${ad}" adı birden çok besinde kullanılmış`,
    ),
  ]

  for (const secim of [...secimler].sort((a, b) => a.usdaId - b.usdaId)) {
    const kaynakId = `usda:${secim.usdaId}`
    const hata = (yazi: string) => hatalar.push(`${secim.ad} (${kaynakId}): ${yazi}`)

    const okunan = degerleriOku(kayitlar, secim.usdaId, secim.usdaAdi)
    if (typeof okunan === 'string') {
      hata(okunan)
      continue
    }

    let porsiyon: HazirBesin['porsiyon'] = null
    if (secim.porsiyon) {
      const { usdaId, ad } = secim.porsiyon
      const bulunan = okunan.kayit.foodPortions?.find(({ id }) => id === usdaId)
      const adet = bulunan?.amount ?? 1
      if (!bulunan || !(bulunan.gramWeight > 0) || !(adet > 0)) {
        hata(`${usdaId} numaralı porsiyon bulunamadı`)
        continue
      }
      // USDA "2 kaşık = 34 g" gibi yazabilir; burada 1 tanesi gerekir.
      porsiyon = { ad, miktar: bulunan.gramWeight / adet }
    }

    const { degerler } = okunan
    besinler.push({
      kaynakId,
      ad: secim.ad,
      kategori: secim.kategori,
      tahmini: false,
      degerler,
      porsiyon,
    })
  }

  for (const yemek of [...yemekler].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const kaynakId = `yemek:${yemek.id}`
    const toplam = { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0 }
    let tamam = true
    for (const { usdaId, usdaAdi, ad, gram } of yemek.malzemeler) {
      const okunan = degerleriOku(kayitlar, usdaId, usdaAdi)
      if (typeof okunan === 'string') {
        hatalar.push(`${yemek.ad} (${kaynakId}), ${ad}: ${okunan}`)
        tamam = false
        continue
      }
      toplam.kalori += (okunan.degerler.kalori * gram) / 100
      toplam.protein += (okunan.degerler.protein * gram) / 100
      toplam.karbonhidrat += (okunan.degerler.karbonhidrat * gram) / 100
      toplam.yag += (okunan.degerler.yag * gram) / 100
    }
    const agirlik = pismisAgirlik(yemek)
    if (!(agirlik > 0)) {
      hatalar.push(`${yemek.ad} (${kaynakId}): pişmiş ağırlık hesaplanamadı`)
      tamam = false
    }
    if (!tamam) continue
    const yuzde = (deger: number) => yuvarla((deger / agirlik) * 100)
    besinler.push({
      kaynakId,
      ad: yemek.ad,
      kategori: 'Türk yemekleri',
      tahmini: true,
      degerler: {
        kalori: yuzde(toplam.kalori),
        protein: yuzde(toplam.protein),
        karbonhidrat: yuzde(toplam.karbonhidrat),
        yag: yuzde(toplam.yag),
      },
      porsiyon: { ad: 'porsiyon', miktar: agirlik },
    })
  }

  const sapmalar = besinler
    .map(({ ad, kaynakId, degerler }) => ({
      ad,
      kaynakId,
      kalori: degerler.kalori,
      makrodan: makrodanKalori(degerler),
    }))
    .filter(({ kalori, makrodan }) => buyukSapma(kalori, makrodan))
  return { besinler, hatalar, sapmalar }
}

const yaz = (sayi: number) => String(yuvarla(sayi)).replace('.', ',')

/** İnsanın okuyacağı denetim raporu (Markdown). */
export function raporYaz(
  { besinler, hatalar, sapmalar }: Sonuc,
  kayitlar: Map<number, UsdaKaydi>,
  yemekler: Yemek[] = [],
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
    const usdaAdi = kayit ? `${kayit.description} (${kayit.dataType})` : 'Malzemelerden, tahmini'
    return `| ${ad} | ${kategori} | ${yaz(d.kalori)} | ${yaz(d.protein)} | ${yaz(d.karbonhidrat)} | ${yaz(d.yag)} | ${yaz(makrodanKalori(d))} | ${porsiyon ? `1 ${porsiyon.ad} = ${yaz(porsiyon.miktar)} g` : '–'} | ${kaynakId} | ${usdaAdi} |`
  })
  .join('\n')}
${yemekler.length ? yemekRaporu(besinler, yemekler) : ''}`
}

function yemekRaporu(besinler: HazirBesin[], yemekler: Yemek[]): string {
  return `
## Türk yemekleri

Hepsi tahminidir. Malzeme gramları 1 porsiyon içindir.

- Gramlar: Pansiyonlu Okullar İçin Beslenme Hizmetleri Rehberi, MEB, Sağlık Bakanlığı ve Gazi Üniversitesi, 2016
- Pişme oranları: Antal Bognár, Tables on weight yield of food, BFE-R-02-03, Karlsruhe, 2002
${yemekler
  .map((yemek) => {
    const besin = besinler.find(({ kaynakId }) => kaynakId === `yemek:${yemek.id}`)
    const agirlik = pismisAgirlik(yemek)
    const porsiyon = (deger: number) => yaz((deger * agirlik) / 100)
    const d = besin?.degerler
    return `
### ${yemek.ad}

${yemek.malzemeler
  .map(({ ad, gram, usdaId, pisirmeYagi }) => `- ${ad}: ${yaz(gram)} g (usda:${usdaId})${pisirmeYagi ? ', orana girmez' : ''}`)
  .join('\n')}

Rehber sayfası: ${yemek.rehberSayfasi}. Pişme oranı: ${String(yemek.oran.deger).replace('.', ',')} (${yemek.oran.satir}). Pişmiş porsiyon: ${agirlik} g.
${d ? `1 porsiyon: ${porsiyon(d.kalori)} kcal, P ${porsiyon(d.protein)}, K ${porsiyon(d.karbonhidrat)}, Y ${porsiyon(d.yag)}.` : 'Hesaplanamadı.'}
${yemek.notlar.map((not) => `\n> ${not}`).join('\n>')}
`
  })
  .join('')}`
}
