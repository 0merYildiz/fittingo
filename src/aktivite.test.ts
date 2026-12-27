import { expect, test } from 'vitest'
import {
  aktiviteOzeti,
  aktiviteTaslagiOlustur,
  aktiviteyiDenetle,
  kosuSuresi,
  tempoYazisi,
  type AktiviteTaslagi,
} from './aktivite'
import { SPORLAR, sporHizi } from './sporlar'
import type { AktiviteTuru, AktiviteVerisi, SporTuru, SporVerisi } from './veritabani'

const denetle = (tur: AktiviteTuru, alanlar: Partial<AktiviteTaslagi>) =>
  aktiviteyiDenetle(tur, { ...aktiviteTaslagiOlustur(null), ...alanlar })

test('tempo, süre ve mesafeden hesaplanır', () => {
  expect(tempoYazisi(30 * 60, 5)).toBe('6:00')
  expect(tempoYazisi(31 * 60 + 12, 5.2)).toBe('6:00')
  expect(tempoYazisi(25 * 60, 5.5)).toBe('4:33')
  expect(tempoYazisi(12 * 60, 1)).toBe('12:00')
  // 359,6 saniye 5:60 değil, 6:00 yazılır.
  expect(tempoYazisi(3596, 10)).toBe('6:00')
})

test('koşu süresi bir saati geçince saatiyle yazılır', () => {
  expect(kosuSuresi(1872)).toBe('31:12')
  expect(kosuSuresi(1805)).toBe('30:05')
  expect(kosuSuresi(3912)).toBe('1:05:12')
})

test('koşuda süre ve mesafe zorunludur, saniye boş kalabilir', () => {
  expect(denetle('kosu', { dakika: '30', mesafe: '5,2', not: ' Sahilde ' })).toEqual({
    veri: { tur: 'kosu', sure: 1800, mesafe: 5.2, not: 'Sahilde' },
  })
  expect(denetle('kosu', { dakika: '31', saniye: '12', mesafe: '5' })).toHaveProperty('veri.sure', 1872)
  expect(denetle('kosu', { dakika: '30' })).toHaveProperty('alan', 'mesafe')
  expect(denetle('kosu', { mesafe: '5' })).toHaveProperty('alan', 'dakika')
  expect(denetle('kosu', { mesafe: '0', dakika: '30' })).toHaveProperty('alan', 'mesafe')
  expect(denetle('kosu', { mesafe: '501', dakika: '30' })).toHaveProperty('alan', 'mesafe')
  expect(denetle('kosu', { mesafe: '5', dakika: '30', saniye: '60' })).toHaveProperty('alan', 'saniye')
  expect(denetle('kosu', { mesafe: '5', dakika: '2,5' })).toHaveProperty('alan', 'dakika')
  expect(denetle('kosu', { mesafe: '5', dakika: '1441' })).toHaveProperty('alan', 'dakika')
})

test('halı sahada süre, yürüyüşte mesafe isteğe bağlıdır ama yazılırsa doğru olmalı', () => {
  const mac = { biz: 7, onlar: 5, gol: 2, asist: 1 }
  expect(denetle('saha', mac)).toEqual({ veri: { tur: 'saha', ...mac, sure: null, not: '' } })
  expect(denetle('saha', { ...mac, dakika: '60' })).toHaveProperty('veri.sure', 3600)
  expect(denetle('saha', { ...mac, dakika: 'bir saat' })).toHaveProperty('alan', 'dakika')
  expect(denetle('yuruyus', { dakika: '45' })).toEqual({
    veri: { tur: 'yuruyus', sure: 2700, mesafe: null, not: '' },
  })
  expect(denetle('yuruyus', { dakika: '45', mesafe: 'x' })).toHaveProperty('alan', 'mesafe')
  expect(denetle('yuruyus', { mesafe: '3' })).toHaveProperty('alan', 'dakika')
})

test('dinlenme tek dokunuşla, özel tür adı ve süresiyle kaydedilir', () => {
  expect(denetle('dinlenme', {})).toEqual({ veri: { tur: 'dinlenme', not: '' } })
  expect(denetle('ozel', { ad: ' Yüzme ', dakika: '30' })).toEqual({
    veri: { tur: 'ozel', ad: 'Yüzme', sure: 1800, not: '' },
  })
  expect(denetle('ozel', { ad: ' ', dakika: '30' })).toHaveProperty('alan', 'ad')
  expect(denetle('ozel', { ad: 'Yüzme' })).toHaveProperty('alan', 'dakika')
})

test('kayıt düzenlemeye açılıp değiştirilmeden kaydedilince aynı kalır', () => {
  const kayitlar: AktiviteVerisi[] = [
    { tur: 'kosu', sure: 1872, mesafe: 5.25, not: 'Sahilde' },
    { tur: 'saha', biz: 7, onlar: 5, gol: 2, asist: 1, sure: null, not: '' },
    { tur: 'saha', biz: 0, onlar: 0, gol: 0, asist: 0, sure: 3600, not: '' },
    { tur: 'yuruyus', sure: 2700, mesafe: null, not: '' },
    { tur: 'yuruyus', sure: 2700, mesafe: 3, not: '' },
    { tur: 'dinlenme', not: 'Yorgun' },
    { tur: 'ozel', ad: 'Yüzme', sure: 1800, not: '' },
    { tur: 'yuzme', sure: 1800, olculer: { metre: 1500 }, cesit: 'Kurbağa', not: 'Havuz' },
    { tur: 'bisiklet', sure: 3600, olculer: { km: 24.5, tirmanis: 350 }, cesit: null, not: '' },
    { tur: 'basketbol', sure: null, olculer: { biz: 78, onlar: 0, sayi: 14 }, cesit: null, not: '' },
    { tur: 'yoga', sure: 1200, olculer: {}, cesit: 'Pilates', not: '' },
  ]
  for (const veri of kayitlar) {
    const taslak = aktiviteTaslagiOlustur({ ...veri, id: 'a', gun: '2026-12-27', eklenme: 1 })
    expect(aktiviteyiDenetle(veri.tur, taslak)).toEqual({ veri })
  }
})

test('kart özeti türüne göre yazılır', () => {
  expect(aktiviteOzeti({ tur: 'kosu', sure: 1872, mesafe: 5.2, not: '' })).toEqual({
    buyuk: { sayi: '5,2', birim: 'km' },
    ayrinti: '31:12, tempo 6:00 dk/km',
  })
  const mac = { tur: 'saha', biz: 7, onlar: 5, gol: 2, asist: 1, not: '' } as const
  expect(aktiviteOzeti({ ...mac, sure: null }).ayrinti).toBe('2 gol, 1 asist')
  expect(aktiviteOzeti({ ...mac, sure: 3600 }).ayrinti).toBe('2 gol, 1 asist, 1 sa')
  expect(aktiviteOzeti({ tur: 'yuruyus', sure: 2700, mesafe: null, not: '' }).buyuk?.sayi).toBe('45 dk')
})

test('her sporun hızı kendi birimiyle hesaplanır', () => {
  const hiz = (tur: SporTuru, sure: number, olculer: SporVerisi['olculer']) =>
    sporHizi({ tur, sure, olculer, cesit: null })
  expect(hiz('yuzme', 30 * 60, { metre: 1500 })).toBe('2:00')
  expect(hiz('yuzme', 25 * 60, { metre: 1100 })).toBe('2:16')
  expect(hiz('bisiklet', 60 * 60, { km: 24.5 })).toBe('24,5')
  expect(hiz('bisiklet', 90 * 60, { km: 40 })).toBe('26,7')
  expect(hiz('kurek', 10 * 60, { metre: 2500 })).toBe('2:00')
  expect(hiz('ip', 10 * 60, { atlama: 1200 })).toBe('120')
  expect(hiz('yuzme', 1800, {})).toBeUndefined()
  expect(hiz('doga', 3600, { km: 5 })).toBeUndefined()
})

test('sporlarda ölçüler isteğe bağlıdır; süre yalnızca skorlu sporda boş kalabilir', () => {
  for (const tur of Object.keys(SPORLAR) as SporTuru[]) {
    const yalnizSure = denetle(tur, { dakika: '30' })
    expect(yalnizSure, tur).toHaveProperty('veri.sure', 1800)
    if (SPORLAR[tur].skor) {
      expect(denetle(tur, {}), tur).toHaveProperty('veri.olculer', { biz: 0, onlar: 0 })
    } else expect(denetle(tur, {}), tur).toHaveProperty('alan', 'dakika')
  }
  const yuzme = (metre: string) => denetle('yuzme', { dakika: '30', yazilar: { metre } })
  expect(yuzme('1500')).toHaveProperty('veri.olculer', { metre: 1500 })
  expect(yuzme('1,5')).toHaveProperty('alan', 'metre')
  expect(yuzme('0')).toHaveProperty('alan', 'metre')
  expect(yuzme('100001')).toHaveProperty('alan', 'metre')
  expect(denetle('bisiklet', { dakika: '30', yazilar: { km: '12,5' } })).toHaveProperty('veri.olculer', {
    km: 12.5,
  })
})

test('spor kartında en önemli değer büyük yazılır', () => {
  expect(
    aktiviteOzeti({ tur: 'yuzme', sure: 1800, olculer: { metre: 1500 }, cesit: 'Kurbağa', not: '' }),
  ).toEqual({ buyuk: { sayi: '1.500', birim: 'm' }, ayrinti: 'Kurbağa, 30 dk, 2:00 /100 m' })
  expect(
    aktiviteOzeti({ tur: 'bisiklet', sure: 3600, olculer: { km: 24.5, tirmanis: 350 }, cesit: null, not: '' }),
  ).toEqual({ buyuk: { sayi: '24,5', birim: 'km' }, ayrinti: '1 sa, 24,5 km/sa, 350 m tırmanış' })
  expect(
    aktiviteOzeti({
      tur: 'basketbol',
      sure: null,
      olculer: { biz: 78, onlar: 65, sayi: 14, asist: 3 },
      cesit: null,
      not: '',
    }),
  ).toEqual({
    skor: [
      { taraf: 'Biz', sayi: 78 },
      { taraf: 'Onlar', sayi: 65 },
    ],
    ayrinti: '14 sayı, 3 asist',
  })
  expect(aktiviteOzeti({ tur: 'yoga', sure: 1200, olculer: {}, cesit: 'Pilates', not: '' })).toEqual({
    buyuk: { sayi: '20 dk', birim: '' },
    ayrinti: 'Pilates',
  })
})
