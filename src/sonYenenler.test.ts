import { expect, test } from 'vitest'
import { sonMiktarlar, sonYenenler, uygunMiktar } from './sonYenenler'
import { KENDI_BESINI, type Besin, type Miktar, type OgunKaydi, type Tarif } from './veritabani'

const degerler = { kalori: 100, protein: 10, karbonhidrat: 10, yag: 2 }
const besin = (id: string, porsiyonlu = true): Besin => ({
  id,
  ad: id,
  birim: 'g',
  ...KENDI_BESINI,
  degerler,
  porsiyon: porsiyonlu ? { ad: 'kase', miktar: 60 } : null,
  favori: false,
})
const tarif: Tarif = {
  id: 'tarif',
  ad: 'Çorba',
  malzemeler: [{ besinId: 'a', kopya: { ad: 'a', birim: 'g', degerler, porsiyon: null }, miktar: { tur: 'birim', sayi: 200 } }],
  porsiyonSayisi: 2,
  pismisAgirlik: null,
  favori: false,
}
const kase = (sayi: number): Miktar => ({ tur: 'porsiyon', sayi })
const gram = (sayi: number): Miktar => ({ tur: 'birim', sayi })
/** Kayıttaki eski değerler listedekinden farklıdır; sonuçta kullanılmamalı. */
const kayit = (besinId: string, eklenme: number, miktar: Miktar) =>
  ({ besinId, eklenme, miktar, kopya: { ...besin(besinId), ad: 'Eski' } }) as unknown as OgunKaydi

test('en son eklenen başta, her besin bir kez ve son miktarıyla gelir', () => {
  // Kayıtlar karışık sırada gelse de sonuç aynıdır.
  const kayitlar = [kayit('a', 5, kase(2)), kayit('b', 9, gram(80)), kayit('a', 1, kase(1)), kayit('a', 3, gram(30))]
  const sonuc = sonYenenler([besin('a'), besin('b'), besin('c')], sonMiktarlar(kayitlar))
  expect(sonuc.map(({ kaynak, miktar }) => [kaynak.id, miktar])).toEqual([
    ['b', gram(80)],
    ['a', kase(2)],
  ])
  expect(sonuc[1]!.kopya).toEqual({ ad: 'a', birim: 'g', degerler, porsiyon: { ad: 'kase', miktar: 60 } })
})

test('silinen ve değerleri eksik besin çıkmaz, yerine sıradaki gelir', () => {
  const kayitlar = ['silinen', 'eksik', 'a', 'b', 'c'].map((id, i) => kayit(id, 10 - i, gram(50)))
  const liste = [{ ...besin('eksik'), degerler: null }, besin('a'), besin('b'), besin('c')]
  expect(sonYenenler(liste, sonMiktarlar(kayitlar), 2).map(({ kaynak }) => kaynak.id)).toEqual(['a', 'b'])
})

test('tarifler de çıkar; kullanılamayan eski ölçü miktarsız gelir', () => {
  const kayitlar = [kayit('tarif', 2, kase(1.5)), kayit('a', 1, kase(2))]
  expect(sonYenenler([besin('a', false), tarif], sonMiktarlar(kayitlar)).map(({ miktar }) => miktar)).toEqual([
    kase(1.5),
    undefined,
  ])
  // Pişmiş ağırlığı bilinmeyen tarif gramla eklenemez.
  const { kopya } = sonYenenler([tarif], sonMiktarlar(kayitlar))[0]!
  expect(uygunMiktar(kopya, gram(100))).toBeUndefined()
  expect(uygunMiktar(kopya, undefined)).toBeUndefined()
})
