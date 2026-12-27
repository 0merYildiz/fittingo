import { expect, test } from 'vitest'
import { gunEkle } from './gun'
import { gunSeviyeleri, seriyiHesapla, seriYazisi } from './seri'

/** Son sayı `son` gününe, öncekiler ondan önceki günlere yazılır. */
const gunler = (son: string, seviyeler: number[]) =>
  new Map(seviyeler.map((s, i) => [gunEkle(son, i - seviyeler.length + 1), s]))

const bugun = '2027-01-02'
const uzunluk = (...seviyeler: number[]) => seriyiHesapla(gunler(bugun, seviyeler), bugun).uzunluk

test('2 ve 3 hedefli günler seriye eklenir, 1 ve 0 bozar', () => {
  expect(uzunluk(2, 3, 2, 3)).toBe(4)
  expect(uzunluk(3, 3, 1, 2, 2)).toBe(2)
  expect(uzunluk(3, 3, 0, 2, 2)).toBe(2)
})

test('bugün bitmeden seri bozulmaz, dün eksikse bozulur', () => {
  expect(uzunluk(2, 2, 2, 0)).toBe(3)
  expect(uzunluk(2, 2, 2, 1)).toBe(3)
  expect(uzunluk(2, 2, 1, 1)).toBe(0)
  expect(uzunluk(2, 2, 1, 2)).toBe(1)
})

test('kayıt olmayan gün seriyi bozar, gelecek günler sayılmaz', () => {
  expect(seriyiHesapla(new Map([['2026-12-30', 3], ['2027-01-01', 3]]), bugun).uzunluk).toBe(1)
  expect(seriyiHesapla(new Map(), bugun)).toEqual({ uzunluk: 0, enUzun: 0, buAyTam: 0 })
  expect(seriyiHesapla(new Map([['2027-01-03', 3]]), bugun)).toEqual({ uzunluk: 0, enUzun: 0, buAyTam: 0 })
})

test('en uzun seri eskide kalabilir, ay sayısı yalnızca bu ayındır', () => {
  const seviyeler = gunler(bugun, [2, 2, 3, 2, 3, 0, 3, 3, 3])
  expect(seriyiHesapla(seviyeler, bugun)).toEqual({ uzunluk: 3, enUzun: 5, buAyTam: 2 })
})

test('uzun seri de hızlı hesaplanır', () => {
  const seviyeler = gunler(bugun, Array.from({ length: 1500 }, () => 2))
  expect(seriyiHesapla(seviyeler, bugun)).toMatchObject({ uzunluk: 1500, enUzun: 1500 })
})

test('her gün o gün geçerli olan hedefe göre sayılır', () => {
  const su = (gun: string, ml: number) => ({ id: gun + ml, gun, ml, eklenme: 1 })
  const seviyeler = gunSeviyeleri({
    adimHedefleri: [{ baslangic: '2026-12-21', adim: 6500 }],
    // Hedef 23'ünde büyüdü; önceki gün eski hedefiyle tamam kalır.
    suHedefleri: [
      { baslangic: '2026-12-23', ml: 1800 },
      { baslangic: '2026-12-21', ml: 1000 },
    ],
    suKayitlari: [su('2026-12-20', 3000), su('2026-12-22', 600), su('2026-12-22', 400), su('2026-12-23', 1000)],
    gunHedefleri: [
      { gun: '2026-12-22', adimYapildi: true, metin: 'Koşu', yapildi: true, kaloriAcigi: false, ogunlerTamam: false },
      { gun: '2026-12-23', adimYapildi: true, metin: 'Koşu', yapildi: false, kaloriAcigi: false, ogunlerTamam: false },
      { gun: '2026-12-29', adimYapildi: false, metin: 'Yüzme', yapildi: false, kaloriAcigi: false, ogunlerTamam: false },
    ],
    hedefler: [],
    ogunKayitlari: [],
  })
  expect(Object.fromEntries(seviyeler)).toEqual({
    '2026-12-20': 0,
    '2026-12-22': 3,
    '2026-12-23': 1,
    '2026-12-29': 0,
  })
})

test('penceredeki yazı eksik hedef sayısını söyler', () => {
  expect(seriYazisi(0, 5)).toEqual({
    durum: 'Bugün henüz tamamlanan hedef yok',
    ek: 'Seriyi sürdürmek için 2 hedef daha.',
  })
  expect(seriYazisi(1, 0)).toEqual({
    durum: "Bugün 3 hedefin 1'i tamam",
    ek: '1 hedef daha tamamla, serin başlasın.',
  })
  expect(seriYazisi(3, 5).ek).toBe('Alev bütünüyle yanıyor.')
})

test('kalori açığı, o gün geçerli olan kalori hedefiyle ve öbür hedefler gibi bir sayılır', () => {
  const gunHedefi = (gun: string, ogunlerTamam: boolean) => ({
    gun, adimYapildi: true, metin: 'Kalori açığı', yapildi: false, kaloriAcigi: true, ogunlerTamam,
  })
  const degerler = { protein: 0, karbonhidrat: 0, yag: 0 }
  const ogun = (gun: string, kalori: number) => ({ gun, toplam: { kalori, ...degerler } })
  const seviyeler = gunSeviyeleri({
    adimHedefleri: [{ baslangic: '2026-12-01', adim: 6500 }],
    suHedefleri: [],
    suKayitlari: [],
    gunHedefleri: [gunHedefi('2026-12-21', true), gunHedefi('2026-12-22', true), gunHedefi('2026-12-23', false), gunHedefi('2026-12-24', true)],
    hedefler: [
      { baslangic: '2026-12-01', kalori: 2000, ...degerler },
      { baslangic: '2026-12-22', kalori: 3000, ...degerler },
    ],
    ogunKayitlari: [ogun('2026-12-21', 1900), ogun('2026-12-22', 1900)] as never,
  })
  expect([...seviyeler.values()]).toEqual([2, 1, 1, 1])
})
