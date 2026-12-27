import { expect, test } from 'vitest'
import { dolulukOrani, litreYazisi, miktariOku, suDurumu, suHedefiniOku, suToplami } from './su'

test('bardaklar ve elle yazılanlar toplanır, litre iki ondalıkla yazılır', () => {
  const kayitlar = [200, 200, 330].map((ml, i) => ({ id: String(i), gun: '2026-12-27', ml, eklenme: i }))
  expect(suToplami(kayitlar)).toBe(730)
  expect(suToplami([])).toBe(0)
  expect([0, 200, 730, 1005, 2000].map(litreYazisi)).toEqual(['0', '0,2', '0,73', '1,01', '2'])
})

test('hedefe ulaşınca tamam olur, fazlası sorun değildir', () => {
  expect(suDurumu(1400, 1500)).toBe('0,1 litre kaldı')
  expect(suDurumu(1500, 1500)).toBe('Hedef tamam')
  expect(suDurumu(2600, 1500)).toBe('Hedef tamam')
})

test('doluluk hedefe, hedef yoksa sürahiye göredir ve taşmaz', () => {
  expect(dolulukOrani(750, 1500)).toBe(0.5)
  expect(dolulukOrani(1500)).toBe(0.5)
  expect(dolulukOrani(4000)).toBe(1)
})

test('elle yazılan miktar tam sayı ml olmalı', () => {
  expect(miktariOku(' 330 ')).toEqual({ sayi: 330 })
  for (const yazi of ['', '0', '0,5', '-200', '3001', 'iki']) expect(miktariOku(yazi)).toHaveProperty('hata')
})

test('hedef litre olarak okunur; ml yazılırsa uyarır', () => {
  expect(suHedefiniOku('1,5')).toEqual({ sayi: 1500 })
  expect(suHedefiniOku('2.25')).toEqual({ sayi: 2250 })
  for (const yazi of ['', '0', '2000', 'iki']) expect(suHedefiniOku(yazi)).toHaveProperty('hata')
})
