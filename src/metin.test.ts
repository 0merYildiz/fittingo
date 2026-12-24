import { expect, test } from 'vitest'
import { aramayaUyar, sayiGoster, sayiOku, sayiYaz } from './metin'

test.each([
  ['3,5', 3.5],
  ['3.5', 3.5],
  [' 120 ', 120],
  ['0', 0],
])('"%s" sayı olarak okunur', (yazi, beklenen) => {
  expect(sayiOku(yazi)).toBe(beklenen)
})

test.each(['', '  ', '-5', 'abc', '3,', ',5', '1.234,5', '3 5', '1e3'])('"%s" reddedilir', (yazi) => {
  expect(sayiOku(yazi)).toBeNull()
})

test('düzenlemeye açılan sayı değişmeden geri okunur', () => {
  expect(sayiYaz(13.55)).toBe('13,55')
  expect(sayiOku(sayiYaz(13.55))).toBe(13.55)
})

test('ekranda en çok bir ondalık görünür', () => {
  expect(sayiGoster(13.56)).toBe('13,6')
  expect(sayiGoster(370)).toBe('370')
})

test('arama Türkçe harfleri ve büyük-küçük harfi ayırmaz', () => {
  expect(aramayaUyar('Çilek', 'cilek')).toBe(true)
  expect(aramayaUyar('Isırgan', 'ısır')).toBe(true)
  expect(aramayaUyar('İncir', 'INCIR')).toBe(true)
  expect(aramayaUyar('Yoğurt', 'yogurt')).toBe(true)
  expect(aramayaUyar('Tam yağlı süt', 'süt yağlı')).toBe(true)
  expect(aramayaUyar('Yulaf', '')).toBe(true)
  expect(aramayaUyar('Yulaf', 'süt')).toBe(false)
})
