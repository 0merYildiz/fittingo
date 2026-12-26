import { expect, test } from 'vitest'
import { KATEGORILER } from '../araclar/besinler/besinler'
import { HAZIR_BESINLER } from './hazirBesinler'
import { doluRaflar, rafBilgisi, raftakiler } from './kategoriler'
import { KENDI_BESINI, type Besin } from './veritabani'

const besin = (kategori: string | null, favori = false): Besin => ({
  id: String(kategori),
  ad: 'x',
  birim: 'g',
  degerler: null,
  porsiyon: null,
  ...KENDI_BESINI,
  kategori,
  favori,
})

test('her besin tam bir rafta durur; kategorisiz ve tanınmayan kategori Eklediklerim olur', () => {
  const besinler = [...KATEGORILER.map((ad) => besin(ad)), besin(null), besin('Bilinmeyen')]
  const raflar = doluRaflar(besinler)
  expect(raflar).toHaveLength(KATEGORILER.length + 1)
  expect(raflar.at(-1)).toEqual({ kimlik: null, sayi: 2 })
  expect(raflar.reduce((toplam, raf) => toplam + raf.sayi, 0)).toBe(besinler.length)
  expect(rafBilgisi(null).ad).toBe('Eklediklerim')
})

test('boş raf görünmez, favoriler bütün raflardan toplanır', () => {
  const besinler = [besin('Sebzeler', true), besin('Meyveler'), besin(null, true)]
  expect(doluRaflar(besinler).map((raf) => raf.kimlik)).toEqual(['Sebzeler', 'Meyveler', null])
  expect(raftakiler(besinler, 'favoriler')).toEqual([besinler[0], besinler[2]])
})

test('hazır listedeki her kategorinin rafı var', () => {
  for (const { kategori } of HAZIR_BESINLER) expect(KATEGORILER).toContain(kategori)
})
