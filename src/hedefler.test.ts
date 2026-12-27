import { expect, test } from 'vitest'
import { adimiOku, oncekiMetinler, tamamlananlar, type GununHedefleri } from './hedefler'

const gun = '2026-12-27'
const tam: GununHedefleri = {
  adimHedefi: { baslangic: gun, adim: 6500 },
  suHedefi: { baslangic: gun, ml: 1500 },
  su: [{ id: '1', gun, ml: 1500, eklenme: 1 }],
  gunHedefi: { gun, adimYapildi: true, metin: 'Koşu', yapildi: true },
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
  const h = (g: string, metin: string) => ({ gun: g, adimYapildi: true, metin, yapildi: false })
  const liste = [h('2026-12-01', 'Koşu'), h('2026-12-02', 'Yüzme'), h('2026-12-03', ''), h('2026-12-04', 'koşu')]
  expect(oncekiMetinler(liste)).toEqual(['koşu', 'Yüzme'])
  expect(oncekiMetinler(liste, 1)).toEqual(['koşu'])
})
