import { expect, test } from 'vitest'
import {
  antrenmaniBitir,
  hareketiCikar,
  hareketKopyala,
  hareketleriEkle,
  setDuzelt,
  setEkle,
  setiDenetle,
  setSayisi,
  setSil,
  setTaslagiOlustur,
  setYazisi,
  sureYazisi,
} from './antrenmanKaydi'
import type { Antrenman, Hareket } from './veritabani'

const bench: Hareket = { id: 'b', ad: 'Bench press', tur: 'agirlikli' }
const sinav: Hareket = { id: 's', ad: 'Şınav', tur: 'vucut' }
const DAKIKA = 60_000
const baslangic = new Date(2026, 11, 27, 18, 0).getTime()

const bos: Antrenman = {
  id: 'a',
  ad: 'İtiş günü',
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
