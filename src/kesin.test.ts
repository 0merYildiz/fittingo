import { expect, test } from 'vitest'
import { gununuBul } from './gun'
import { aksamMi, kesinGunler, yariniKesinlestir } from './kesin'

function sahteDepo() {
  const kayitlar = new Map<string, string>()
  return {
    getItem: (ad: string) => kayitlar.get(ad) ?? null,
    setItem: (ad: string, deger: string) => void kayitlar.set(ad, deger),
    kayitlar,
  }
}

test("kart 22.00'de başlar, 04.00'te biter", () => {
  const saat = (s: number, d: number) => aksamMi(new Date(2026, 11, 27, s, d))
  expect([saat(21, 59), saat(22, 0), saat(23, 59)]).toEqual([false, true, true])
  expect([saat(0, 0), saat(0, 30), saat(3, 59), saat(4, 0)]).toEqual([true, true, true, false])
})

test("gece yarısından sonra da kesinleşen gün, 04.00'te başlayacak olandır", () => {
  const depo = sahteDepo()
  yariniKesinlestir(gununuBul(new Date(2027, 0, 1, 0, 30)), () => depo)
  expect(kesinGunler(() => depo)).toEqual(['2027-01-01'])
})

test('yarın kesinleşir, bugünün kesinliği kalır, geçmiş günler düşer', () => {
  const depo = sahteDepo()
  yariniKesinlestir('2026-12-29', () => depo)
  yariniKesinlestir('2026-12-30', () => depo)
  expect(kesinGunler(() => depo)).toEqual(['2026-12-30', '2026-12-31'])
  yariniKesinlestir('2026-12-31', () => depo)
  yariniKesinlestir('2026-12-31', () => depo)
  expect(kesinGunler(() => depo)).toEqual(['2026-12-31', '2027-01-01'])
})

test('kayıt yoksa, bozuksa veya okunamazsa hiçbir gün kesin değildir', () => {
  const depo = sahteDepo()
  expect(kesinGunler(() => depo)).toEqual([])
  for (const bozuk of ['{', '{"a":1}', 'null', '[1]']) {
    const bozukDepo = { ...depo, getItem: () => bozuk }
    expect(kesinGunler(() => bozukDepo)).toEqual([])
  }
  expect(kesinGunler(() => { throw new Error('kapalı') })).toEqual([])
})
