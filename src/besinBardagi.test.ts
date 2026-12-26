import { expect, test } from 'vitest'
import { besinKatmanlari } from './besinBardagi'

test('katmanların boyu 100 gramdaki gramlar kadardır ve üst üste biner', () => {
  const katmanlar = besinKatmanlari({ kalori: 379, karbonhidrat: 50, protein: 25, yag: 5 })
  expect(katmanlar).toEqual([
    { renk: '--karbonhidrat', alt: 0, ust: 0.5 },
    { renk: '--protein', alt: 0.5, ust: 0.75 },
    { renk: '--yag', alt: 0.75, ust: 0.8 },
  ])
})

test('sıfır makro katman oluşturmaz, saf yağ bardağı doldurur', () => {
  const yag = { kalori: 884, karbonhidrat: 0, protein: 0, yag: 100 }
  expect(besinKatmanlari(yag)).toEqual([{ renk: '--yag', alt: 0, ust: 1 }])
  expect(besinKatmanlari({ ...yag, yag: 0 })).toEqual([])
})

test('100 gramı aşan makrolar taşmaz', () => {
  const katmanlar = besinKatmanlari({ kalori: 450, karbonhidrat: 110, protein: 10, yag: 5 })
  expect(katmanlar.at(-1)!.ust).toBeCloseTo(1)
  expect(katmanlar[0]!.ust).toBeCloseTo(110 / 125)
})
