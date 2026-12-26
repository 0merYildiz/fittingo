import { expect, test } from 'vitest'
import { favorileriAyir } from './favori'
import { KENDI_BESINI, type Besin } from './veritabani'

const besin = (ad: string, favori: boolean): Besin => ({
  id: ad,
  ad,
  birim: 'g',
  ...KENDI_BESINI,
  degerler: null,
  porsiyon: null,
  favori,
})
// Veritabanı besinleri alfabetik verir.
const besinler = [besin('Çilek', false), besin('Süt', true), besin('Yoğurt', false), besin('Yulaf', true)]

function adlar(arama: string) {
  const { favoriler, digerleri } = favorileriAyir(besinler, arama)
  return [favoriler.map((b) => b.ad), digerleri.map((b) => b.ad)]
}

test('favoriler ayrılır, iki bölüm de alfabetik kalır', () => {
  expect(adlar('')).toEqual([
    ['Süt', 'Yulaf'],
    ['Çilek', 'Yoğurt'],
  ])
})

test('arama iki bölümde de çalışır', () => {
  expect(adlar('y')).toEqual([['Yulaf'], ['Yoğurt']])
  expect(adlar('cilek')).toEqual([[], ['Çilek']])
  expect(adlar('yok')).toEqual([[], []])
})
