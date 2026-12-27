import { expect, test } from 'vitest'
import {
  antrenmaniBitir,
  gecenSefer,
  hareketiCikar,
  hareketKopyala,
  hareketleriEkle,
  setDuzelt,
  setEkle,
  setiDenetle,
  setlerYazisi,
  setSayisi,
  setSil,
  setTaslagiOlustur,
  setYazisi,
  sureYazisi,
} from './antrenmanKaydi'
import { gunEkle } from './gun'
import type { Antrenman, Hareket } from './veritabani'

const bench: Hareket = { id: 'b', ad: 'Bench press', tur: 'agirlikli' }
const sinav: Hareket = { id: 's', ad: 'Şınav', tur: 'vucut' }
const DAKIKA = 60_000
const baslangic = new Date(2026, 11, 27, 18, 0).getTime()

const bos: Antrenman = {
  id: 'a',
  ad: 'İtiş günü',
  tur: 'itis',
  not: 'Isınma',
  gun: '2026-12-27',
  baslangic,
  bitis: null,
  hareketler: [bench, sinav].map(hareketKopyala),
}
const set = (agirlik: number | null, tekrar: number, dakika: number) => ({
  agirlik,
  tekrar,
  zaman: baslangic + dakika * DAKIKA,
})
const dolu = setEkle(setEkle(bos, 'b', set(60, 8, 5)), 'b', set(62.5, 6, 10))

test('ağırlık küsuratlı olabilir, virgül ve nokta kabul edilir', () => {
  for (const agirlik of ['22,5', '22.5']) {
    expect(setiDenetle({ agirlik, tekrar: '8' }, 'agirlikli')).toEqual({
      set: { agirlik: 22.5, tekrar: 8 },
    })
  }
})

test('vücut ağırlığında yalnızca tekrar istenir', () => {
  expect(setiDenetle({ agirlik: 'bozuk', tekrar: '12' }, 'vucut')).toEqual({
    set: { agirlik: null, tekrar: 12 },
  })
})

test('hatalı ağırlık ve tekrar reddedilir', () => {
  for (const agirlik of ['', '0', '-5', 'altmış', '1001']) {
    expect(setiDenetle({ agirlik, tekrar: '8' }, 'agirlikli')).toHaveProperty('alan', 'agirlik')
  }
  for (const tekrar of ['', '0', '-1', '7,5', 'sekiz', '1001']) {
    expect(setiDenetle({ agirlik: '60', tekrar }, 'agirlikli')).toHaveProperty('alan', 'tekrar')
  }
})

test('yeni set önceki setin sayılarıyla dolu gelir', () => {
  expect(setTaslagiOlustur(dolu.hareketler[0]!.setler.at(-1))).toEqual({
    agirlik: '62,5',
    tekrar: '6',
  })
  expect(setTaslagiOlustur(undefined)).toEqual({ agirlik: '', tekrar: '' })
})

test('set eklenir, düzeltilir, silinir; öbür hareketler etkilenmez', () => {
  expect(setSayisi(dolu)).toBe(2)
  const duzeltilen = setDuzelt(dolu, 'b', 0, { agirlik: 65, tekrar: 5 })
  expect(duzeltilen.hareketler[0]!.setler.map(setYazisi)).toEqual(['65 kg × 5', '62,5 kg × 6'])
  expect(duzeltilen.hareketler[1]).toEqual(dolu.hareketler[1])
  expect(setSil(dolu, 'b', 0).hareketler[0]!.setler).toEqual([set(62.5, 6, 10)])
  expect(setYazisi(set(null, 12, 0))).toBe('12 tekrar')
  // Eski hâl değişmemiş olmalı.
  expect(setSayisi(bos)).toBe(0)
})

test('aynı hareket ikinci kez eklenmez, setleri korunur', () => {
  const barfiks: Hareket = { id: 'x', ad: 'Barfiks', tur: 'vucut' }
  const sonuc = hareketleriEkle(dolu, [bench, barfiks])
  expect(sonuc.hareketler.map(({ ad }) => ad)).toEqual(['Bench press', 'Şınav', 'Barfiks'])
  expect(setSayisi(sonuc)).toBe(2)
  expect(hareketiCikar(sonuc, 'x')).toEqual(dolu)
})

const GUN = 24 * 60 * DAKIKA
/** Bench press'i verilen ağırlıkla yapılmış, bitmiş antrenman */
const eski = (gunOnce: number, agirlik: number, ad = 'İtiş günü'): Antrenman => ({
  ...setEkle(bos, 'b', set(agirlik, 8, 0)),
  id: `eski-${gunOnce}`,
  ad,
  gun: gunEkle('2026-12-27', -gunOnce),
  baslangic: baslangic - gunOnce * GUN,
  bitis: baslangic - gunOnce * GUN + 50 * DAKIKA,
})

test('geçen sefer, listenin sırasına ve şablona bakmadan en yakın önceki antrenmandır', () => {
  const liste = [eski(9, 55), eski(2, 65, 'Başka şablon'), dolu, eski(5, 60)]
  expect(gecenSefer('b', dolu, liste)).toEqual({
    gun: '2026-12-25',
    baslangic: baslangic - 2 * GUN,
    setler: [set(65, 8, 0)],
  })
  expect(gecenSefer('b', dolu, [...liste].reverse())?.setler[0]?.agirlik).toBe(65)
})

test('ilk seferde geçen sefer yoktur', () => {
  expect(gecenSefer('b', dolu, [dolu])).toBeUndefined()
  // Hareket eski antrenmanda var ama seti yok
  expect(gecenSefer('s', dolu, [eski(2, 65), dolu])).toBeUndefined()
})

test('bitmemiş antrenman geçen sefer sayılmaz', () => {
  expect(gecenSefer('b', dolu, [{ ...eski(2, 65), bitis: null }, eski(5, 60)])?.setler[0]?.agirlik).toBe(60)
})

test('eski antrenman açılınca ondan sonrakiler gösterilmez', () => {
  const liste = [dolu, eski(2, 65), eski(5, 60), eski(9, 55)]
  expect(gecenSefer('b', eski(5, 60), liste)?.setler[0]?.agirlik).toBe(55)
  expect(gecenSefer('b', eski(9, 55), liste)).toBeUndefined()
})

test('geçen seferin setleri tek satırda yazılır', () => {
  expect(setlerYazisi([set(60, 8, 0), set(62.5, 6, 1)])).toBe(
    '60\u00a0kg\u00a0×\u00a08 · 62,5\u00a0kg\u00a0×\u00a06',
  )
  expect(setlerYazisi([set(null, 12, 0), set(null, 9, 1)])).toBe('12, 9 tekrar')
})

test('bitirince set girilmeyen hareketler kayda girmez', () => {
  const simdi = baslangic + 50 * DAKIKA
  const biten = antrenmaniBitir(dolu, simdi)
  expect(biten.bitis).toBe(simdi)
  expect(biten.hareketler.map(({ ad }) => ad)).toEqual(['Bench press'])
  // Süren antrenmanda seti kalmayan hareket durur, bitmişte çıkar.
  const ikili = antrenmaniBitir(setEkle(dolu, 's', set(null, 12, 20)), simdi)
  expect(setSil(ikili, 's', 0).hareketler).toHaveLength(1)
  expect(setSil(setSil(dolu, 'b', 0), 'b', 0).hareketler).toHaveLength(2)
})

test('bitirmek unutulursa süre son sete göre hesaplanır', () => {
  expect(antrenmaniBitir(dolu, baslangic + 14 * 60 * DAKIKA).bitis).toBe(baslangic + 10 * DAKIKA)
  // Telefonun saati geri alınmış
  expect(antrenmaniBitir(bos, baslangic - 5 * DAKIKA).bitis).toBe(baslangic)
})

test('süre okunur yazılır', () => {
  expect([0, 52, 60, 65].map((dakika) => sureYazisi(dakika * DAKIKA))).toEqual([
    '1 dk',
    '52 dk',
    '1 sa',
    '1 sa 5 dk',
  ])
})
