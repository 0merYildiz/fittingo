import { expect, test } from 'vitest'
import {
  besinleriCikar,
  buyukSapma,
  pismisAgirlik,
  raporYaz,
  type Secim,
  type UsdaKaydi,
  type Yemek,
} from './besinler'
import cikti from './besinler.json'
import { SECIMLER } from './secim'
import { YEMEKLER } from './yemekler'

// Uydurma kayıtlar; gerçek besin değeri değildir.
const kayit = (
  fdcId: number,
  degerler: Record<number, number | undefined>,
  foodPortions: UsdaKaydi['foodPortions'] = [],
): UsdaKaydi => ({
  fdcId,
  description: `Food ${fdcId}`,
  dataType: 'SR Legacy',
  foodPortions,
  foodNutrients: Object.entries(degerler).map(([id, amount]) => ({
    nutrient: { id: Number(id), unitName: Number(id) === 1062 ? 'kJ' : [1008, 2047, 2048].includes(Number(id)) ? 'kcal' : 'g' },
    amount,
  })),
})
const sec = (usdaId: number, ek: Partial<Secim> = {}): Secim => ({
  usdaId,
  usdaAdi: `Food ${usdaId}`,
  ad: `Besin ${usdaId}`,
  kategori: 'Sebzeler',
  ...ek,
})
const harita = (...kayitlar: UsdaKaydi[]) => new Map(kayitlar.map((k) => [k.fdcId, k]))
const tam = { 1008: 170, 1003: 10, 1005: 10, 1004: 10 }

test('değerleri USDA kaydından okur, kaynak numarasını saklar', () => {
  const { besinler, hatalar } = besinleriCikar([sec(1)], harita(kayit(1, tam)))
  expect(hatalar).toEqual([])
  expect(besinler).toEqual([
    {
      kaynakId: 'usda:1',
      ad: 'Besin 1',
      kategori: 'Sebzeler',
      tahmini: false,
      degerler: { kalori: 170, protein: 10, karbonhidrat: 10, yag: 10 },
      porsiyon: null,
    },
  ])
})

test('kaloriyi sırayla 1008, 2048 ve 2047 numaralarından alır, kJ kullanmaz', () => {
  const makro = { 1003: 1, 1005: 1, 1004: 1 }
  const kalori = (degerler: Record<number, number>) =>
    besinleriCikar([sec(1)], harita(kayit(1, { ...makro, ...degerler }))).besinler[0]?.degerler.kalori
  expect(kalori({ 2047: 3, 2048: 2, 1008: 1 })).toBe(1)
  expect(kalori({ 2047: 3, 2048: 2 })).toBe(2)
  expect(kalori({ 2047: 3 })).toBe(3)
  expect(kalori({ 1062: 400 })).toBeUndefined()
})

test('eksik değer sıfır sayılmaz, gerçek sıfır kabul edilir', () => {
  const eksik = besinleriCikar([sec(1)], harita(kayit(1, { ...tam, 1004: undefined })))
  expect(eksik.besinler).toEqual([])
  expect(eksik.hatalar).toEqual(["Besin 1 (usda:1): USDA'da eksik değer: yağ"])
  expect(besinleriCikar([sec(1)], harita(kayit(1, { ...tam, 1004: 0 }))).besinler).toHaveLength(1)
})

test('yanlış numarayı, farklı adı ve tekrarları bildirir', () => {
  const { besinler, hatalar } = besinleriCikar(
    [sec(9), sec(1, { usdaAdi: 'Başka' }), sec(2), sec(2, { ad: 'BESİN 9' })],
    harita(kayit(1, tam), kayit(2, tam)),
  )
  expect(hatalar.join('\n')).toContain('usda:2 seçim listesinde birden çok kez var')
  expect(hatalar.join('\n')).toContain('"besin 9" adı birden çok besinde kullanılmış')
  expect(hatalar.join('\n')).toContain('Besin 9 (usda:9): USDA dosyalarında bulunamadı')
  expect(hatalar.join('\n')).toContain('USDA\'daki adı farklı: "Food 1"')
  expect(besinler.every(({ kaynakId }) => kaynakId === 'usda:2')).toBe(true)
})

test('porsiyonun gramını USDA kaydından, bir tanesi için hesaplar', () => {
  const kayitlar = harita(kayit(1, tam, [{ id: 5, amount: 2, gramWeight: 34 }]))
  const cikar = (usdaId: number) =>
    besinleriCikar([sec(1, { porsiyon: { usdaId, ad: 'kaşık' } })], kayitlar)
  expect(cikar(5).besinler[0]?.porsiyon).toEqual({ ad: 'kaşık', miktar: 17 })
  expect(cikar(6).hatalar).toEqual(['Besin 1 (usda:1): 6 numaralı porsiyon bulunamadı'])
})

test("sapma yalnızca hem 20 kcal'yi hem %15'i aşınca büyüktür", () => {
  expect(buyukSapma(200, 231)).toBe(true)
  expect(buyukSapma(200, 169)).toBe(true)
  expect(buyukSapma(200, 230)).toBe(false) // tam %15
  expect(buyukSapma(20, 40)).toBe(false) // tam 20 kcal
  expect(buyukSapma(800, 850)).toBe(false) // 50 kcal ama %6
  expect(buyukSapma(0, 21)).toBe(true)
})

test('sapan besin listelenir ama değeri değişmez', () => {
  const kayitlar = harita(kayit(1, { ...tam, 1008: 100 }))
  const sonuc = besinleriCikar([sec(1)], kayitlar)
  expect(sonuc.sapmalar).toEqual([
    { ad: 'Besin 1', kaynakId: 'usda:1', kalori: 100, makrodan: 170 },
  ])
  expect(sonuc.besinler[0]?.degerler.kalori).toBe(100)
  expect(raporYaz(sonuc, kayitlar)).toContain('Besin 1 (usda:1): 100 kcal, makrolardan 170 kcal')
})

test('seçimlerin sırası sonucu ve raporu değiştirmez', () => {
  const kayitlar = harita(kayit(1, tam), kayit(2, tam))
  const ilk = besinleriCikar([sec(1), sec(2)], kayitlar)
  const ters = besinleriCikar([sec(2), sec(1)], kayitlar)
  expect(ters).toEqual(ilk)
  expect(raporYaz(ters, kayitlar)).toBe(raporYaz(ilk, kayitlar))
})

const yemek: Yemek = {
  id: 'deneme',
  ad: 'Deneme yemeği',
  rehberSayfasi: 1,
  malzemeler: [
    { usdaId: 1, usdaAdi: 'Food 1', ad: 'Bir', gram: 50 },
    { usdaId: 2, usdaAdi: 'Food 2', ad: 'Yağ', gram: 10, pisirmeYagi: true },
  ],
  oran: { deger: 3, satir: 'uydurma' },
  notlar: [],
}

test('yemeği malzemelerden ve pişmiş ağırlıktan hesaplar', () => {
  const kayitlar = harita(
    kayit(1, { 1008: 300, 1003: 10, 1005: 60, 1004: 2 }),
    kayit(2, { 1008: 900, 1003: 0, 1005: 0, 1004: 100 }),
  )
  // Pişirme yağı orana girmez: 50 × 3 = 150 g. Kalori 150 + 90 = 240, 100 gramda 160.
  expect(pismisAgirlik(yemek)).toBe(150)
  const { besinler, hatalar } = besinleriCikar([], kayitlar, [yemek])
  expect(hatalar).toEqual([])
  expect(besinler).toEqual([
    {
      kaynakId: 'yemek:deneme',
      ad: 'Deneme yemeği',
      kategori: 'Türk yemekleri',
      tahmini: true,
      degerler: { kalori: 160, protein: 3.3, karbonhidrat: 20, yag: 7.3 },
      porsiyon: { ad: 'porsiyon', miktar: 150 },
    },
  ])
})

test('bir malzemesi okunamayan yemek listeye girmez', () => {
  const { besinler, hatalar } = besinleriCikar([], harita(kayit(1, tam)), [yemek])
  expect(besinler).toEqual([])
  expect(hatalar).toEqual([
    'Deneme yemeği (yemek:deneme), Yağ: USDA dosyalarında bulunamadı',
  ])
})

test('yemeklerin 100 gramında makrolar 100 gramı geçmez, suyu tamamen uçmuş görünen yemek olmaz', () => {
  const imkansiz = cikti
    .filter((b) => b.tahmini)
    .filter(({ degerler: d }) => d.protein + d.karbonhidrat + d.yag > 95)
    .map((b) => b.ad)
  expect(imkansiz).toEqual([])
})

test('kayıtlı liste, seçim listesiyle günceldir', () => {
  const ozet = (id: string, ad: string, kategori: string) => `${id} ${ad} ${kategori}`
  expect(cikti.map((b) => ozet(b.kaynakId, b.ad, b.kategori)).sort()).toEqual(
    [
      ...SECIMLER.map((s) => ozet(`usda:${s.usdaId}`, s.ad, s.kategori)),
      ...YEMEKLER.map((y) => ozet(`yemek:${y.id}`, y.ad, 'Türk yemekleri')),
    ].sort(),
  )
})
