import { expect, test } from 'vitest'
import { haftaHedefiniDenetle, oncekiHaftaHedefleri } from './haftaHedefi'
import type { HaftaHedefi } from './veritabani'

const h = (hafta: string, ad: string, kez: number, eklenme: number): HaftaHedefi => ({
  id: String(eklenme),
  hafta,
  ad,
  kez,
  isaretler: [],
  eklenme,
})

test('ad ve kaç kez olacağı denetlenir', () => {
  expect(haftaHedefiniDenetle({ ad: '  Uzun  yürüyüş ', kez: '3' }, [])).toEqual({ ad: 'Uzun yürüyüş', kez: 3 })
  expect(haftaHedefiniDenetle({ ad: ' ', kez: '' }, [])).toMatchObject({
    hatalar: { ad: expect.any(String), kez: expect.any(String) },
  })
  for (const kez of ['0', '15', '1,5', 'üç']) {
    expect(haftaHedefiniDenetle({ ad: 'Spor', kez }, [])).toHaveProperty('hatalar.kez')
  }
})

test('aynı haftaya aynı hedef iki kez eklenmez', () => {
  const digerleri = [h('2026-12-21', 'Koşu', 2, 1)]
  expect(haftaHedefiniDenetle({ ad: 'KOŞU', kez: '1' }, digerleri)).toHaveProperty('hatalar.ad')
})

test('öneriler yinelenmez, son sayısıyla gelir, o haftada olanı göstermez', () => {
  const hepsi = [
    h('2026-12-14', 'Koşu', 2, 1),
    h('2026-12-14', 'Yüzme', 1, 2),
    h('2026-12-21', 'koşu', 3, 3),
    h('2026-12-28', 'Yüzme', 1, 4),
  ]
  expect(oncekiHaftaHedefleri(hepsi, '2026-12-28')).toEqual([{ ad: 'koşu', kez: 3 }])
  expect(oncekiHaftaHedefleri(hepsi, '2027-01-04').map(({ ad }) => ad)).toEqual(['Yüzme', 'koşu'])
})
