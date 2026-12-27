import { expect, test } from 'vitest'
import { hareketiDenetle, sablonuDenetle, sablonunHareketleri, tasi } from './antrenman'
import type { Hareket, Sablon } from './veritabani'

const bench: Hareket = { id: 'b', ad: 'Bench Press', tur: 'agirlikli' }
const sinav: Hareket = { id: 's', ad: 'Şınav', tur: 'vucut' }
const EK = { tur: null, not: '', hedefler: {} }
const itis: Sablon = { ...EK, id: 'i', ad: 'İtiş günü', hareketler: ['b', 's'] }

test('hareket adındaki fazla boşluklar temizlenir', () => {
  expect(hareketiDenetle({ ad: '  Omuz   press ', tur: 'agirlikli' }, undefined, [bench])).toEqual({
    veri: { ad: 'Omuz press', tur: 'agirlikli' },
  })
})

test('boş ve aynı adlı hareket reddedilir', () => {
  for (const ad of ['', '   ', 'bench press', 'BENCH  PRESS', 'şınav', 'Sinav']) {
    expect(hareketiDenetle({ ad, tur: 'vucut' }, undefined, [bench, sinav]), ad).toHaveProperty('hata')
  }
})

test('hareket kendi adıyla yeniden kaydedilebilir, başkasının adını alamaz', () => {
  expect(hareketiDenetle({ ad: 'bench press', tur: 'vucut' }, 'b', [bench, sinav])).toHaveProperty('veri')
  expect(hareketiDenetle({ ad: 'Şınav', tur: 'vucut' }, 'b', [bench, sinav])).toHaveProperty('hata')
})

test('şablon denetlenir', () => {
  const hatalar = (ad: string, hareketler: string[], id?: string) => {
    const sonuc = sablonuDenetle({ ...EK, ad, hareketler }, id, [itis])
    return 'hatalar' in sonuc ? Object.keys(sonuc.hatalar) : []
  }
  expect(hatalar('Çekiş günü', ['b'])).toEqual([])
  expect(hatalar('İtiş günü', ['b'], 'i')).toEqual([])
  expect(hatalar('itiş günü', ['b'])).toEqual(['ad'])
  expect(hatalar(' ', [])).toEqual(['ad', 'hareketler'])
})

test('şablondan çıkarılan hareketin ve boş bırakılanın hedefi kaydedilmez', () => {
  const taslak = { ad: 'Yeni', tur: 'bacak' as const, not: ' Isınma ', hareketler: ['b', 's'], hedefler: { b: ' 3 × 10 ', s: '  ', x: '4 × 8' } }
  expect(sablonuDenetle(taslak, undefined, [itis])).toEqual({
    veri: { ad: 'Yeni', tur: 'bacak', not: 'Isınma', hareketler: ['b', 's'], hedefler: { b: '3 × 10' } },
  })
})

test('hareket yukarı ve aşağı taşınır, uçta yerinde kalır', () => {
  const liste = ['a', 'b', 'c']
  expect(tasi(liste, 2, -1)).toEqual(['a', 'c', 'b'])
  expect(tasi(liste, 0, 1)).toEqual(['b', 'a', 'c'])
  expect(tasi(liste, 0, -1)).toEqual(liste)
  expect(tasi(liste, 2, 1)).toEqual(liste)
  expect(liste).toEqual(['a', 'b', 'c'])
})

test('hareketler alfabetik değil, şablondaki sırayla gelir', () => {
  expect(sablonunHareketleri(['s', 'b'], [bench, sinav])).toEqual([sinav, bench])
})
