import { expect, test } from 'vitest'
import { adimiOku, oncekiMetinler, tamamlananlar, type GununHedefleri } from './hedefler'

const gun = '2026-12-27'
const tam: GununHedefleri = {
  adimHedefi: { baslangic: gun, adim: 6500 },
  suHedefi: { baslangic: gun, ml: 1500 },
  su: [{ id: '1', gun, ml: 1500, eklenme: 1 }],
  gunHedefi: { gun, adimYapildi: true, metin: 'Koşu', yapildi: true, kaloriAcigi: false, ogunlerTamam: false },
  kayitlar: [],
  hedef: null,
}

test('üç hedef ayrı ayrı tamamlanır, su içilenden hesaplanır', () => {
  expect(tamamlananlar(tam)).toEqual({ adim: true, su: true, degisen: true })
  expect(tamamlananlar({ ...tam, su: [{ ...tam.su[0]!, ml: 1499 }] }).su).toBe(false)
  expect(tamamlananlar({ ...tam, gunHedefi: null })).toEqual({ adim: false, su: true, degisen: false })
})

test('girilmemiş hedef tamam sayılmaz', () => {
  expect(tamamlananlar({ ...tam, adimHedefi: null, suHedefi: null })).toEqual({
    adim: false,
    su: false,
    degisen: true,
  })
})

test('adım hedefi binlik noktasıyla da okunur', () => {
  for (const yazi of ['7500', '7.500', ' 7 500 ']) expect(adimiOku(yazi)).toEqual({ sayi: 7500 })
  for (const yazi of ['', '7,5', '100', '900000', 'çok']) expect(adimiOku(yazi)).toHaveProperty('hata')
})

test('önceki hedefler yinelenmeden, en son kullanılandan başlar', () => {
  const h = (g: string, metin: string) => ({ gun: g, adimYapildi: true, metin, yapildi: false, kaloriAcigi: false, ogunlerTamam: false })
  const liste = [h('2026-12-01', 'Koşu'), h('2026-12-02', 'Yüzme'), h('2026-12-03', ''), h('2026-12-04', 'koşu'), h('2026-12-05', 'Kalori açığı')]
  expect(oncekiMetinler(liste)).toEqual(['koşu', 'Yüzme'])
  expect(oncekiMetinler(liste, 1)).toEqual(['koşu'])
})

test('kalori açığı yalnızca öğünler tamam denince ve toplam aralıktaysa tamamlanır', () => {
  const degerler = { protein: 0, karbonhidrat: 0, yag: 0 }
  const degisen = (ogunlerTamam: boolean, ...kaloriler: number[]) =>
    tamamlananlar({
      ...tam,
      gunHedefi: { ...tam.gunHedefi!, metin: 'Kalori açığı', yapildi: false, kaloriAcigi: true, ogunlerTamam },
      hedef: { baslangic: gun, kalori: 2000, ...degerler },
      kayitlar: kaloriler.map((kalori) => ({ toplam: { kalori, ...degerler } })) as GununHedefleri['kayitlar'],
    }).degisen
  expect(degisen(true, 1000, 900)).toBe(true)
  expect(degisen(false, 1000, 900)).toBe(false)
  expect(degisen(true, 1200)).toBe(false)
  expect(degisen(true, 2500)).toBe(false)
  expect(degisen(true)).toBe(false)
})
