import { expect, test } from 'vitest'
import {
  ayinGunleri,
  ayYazisi,
  farkYazisi,
  gunEtiketi,
  gunuOzetle,
  haftaninGunleri,
  haftaYazisi,
  gunleriTopla,
  sigdir,
  type TakvimKayitlari,
} from './hafta'
import { haftaGunuSirasi } from './gun'
import { gununuBul } from './gun'
import type { Aktivite, Antrenman, OgunKaydi } from './veritabani'

const uclar = (gun: string) => {
  const gunler = haftaninGunleri(gun)
  expect(gunler).toHaveLength(7)
  return [gunler[0], gunler[6]]
}

test('hafta pazartesi başlar, pazar biter; ay ve yıl sınırında da doğrudur', () => {
  expect(uclar('2026-10-24')).toEqual(['2026-10-19', '2026-10-25'])
  expect(uclar('2026-10-19')).toEqual(['2026-10-19', '2026-10-25'])
  expect(uclar('2026-10-25')).toEqual(['2026-10-19', '2026-10-25'])
  expect(uclar('2026-12-31')).toEqual(['2026-12-28', '2027-01-03'])
  expect(uclar('2027-01-01')).toEqual(['2026-12-28', '2027-01-03'])
  expect(uclar('2028-02-29')).toEqual(['2028-02-28', '2028-03-05'])
  // Saatlerin değiştiği haftada gün atlanmaz.
  expect(haftaninGunleri('2026-03-29')).toEqual([
    '2026-03-23',
    '2026-03-24',
    '2026-03-25',
    '2026-03-26',
    '2026-03-27',
    '2026-03-28',
    '2026-03-29',
  ])
})

test('haftanın adı ay ve yıl sınırını gösterir', () => {
  const yazi = (gun: string, bugun: string) => haftaYazisi(haftaninGunleri(gun), bugun)
  expect(yazi('2026-10-24', '2026-12-27')).toBe('19–25 Ekim')
  expect(yazi('2026-10-01', '2026-12-27')).toBe('28 Eylül – 4 Ekim')
  expect(yazi('2026-12-31', '2026-12-31')).toBe('28 Aralık – 3 Ocak')
  expect(yazi('2026-12-31', '2027-01-20')).toBe('28 Aralık – 3 Ocak')
  expect(yazi('2026-10-24', '2027-01-20')).toBe('19–25 Ekim 2026')
})

const ogun = (gun: string, kalori: number) =>
  ({ gun, toplam: { kalori, protein: 0, karbonhidrat: 0, yag: 0 } }) as OgunKaydi
const hedef = (baslangic: string, kalori: number) => ({
  baslangic,
  kalori,
  protein: 1,
  karbonhidrat: 1,
  yag: 1,
})
const dinlenme = (gun: string, eklenme: number): Aktivite => ({
  id: gun + eklenme,
  gun,
  eklenme,
  tur: 'dinlenme',
  not: '',
})
const antrenman = (baslangic: Date, bitti: boolean): Antrenman => ({
  id: String(baslangic),
  ad: 'İtiş günü',
  tur: null,
  not: '',
  gun: gununuBul(baslangic),
  baslangic: baslangic.getTime(),
  bitis: bitti ? baslangic.getTime() + 3_600_000 : null,
  hareketler: [],
})
const bos: TakvimKayitlari = { aktiviteler: [], antrenmanlar: [], ogunKayitlari: [], hedefler: [] }

test('kalori farkı, o gün geçerli olan hedefe göre hesaplanır', () => {
  const kayitlar = {
    ...bos,
    ogunKayitlari: [
      ogun('2026-10-20', 1500.4),
      ogun('2026-10-20', 899.8),
      ogun('2026-10-21', 1800),
      ogun('2026-10-22', 2000),
      ogun('2026-10-10', 2000),
    ],
    // Sırası karışık gelse de doğru hedef bulunur.
    hedefler: [hedef('2026-10-21', 2000), hedef('2026-10-15', 2200)],
  }
  const fark = (gun: string) => gunuOzetle(gun, kayitlar).kaloriFarki
  expect(fark('2026-10-20')).toBe(200)
  expect(fark('2026-10-21')).toBe(-200)
  expect(fark('2026-10-22')).toBe(0)
  // Öğün yoksa veya henüz hedef yoksa açık uydurulmaz.
  expect(fark('2026-10-23')).toBeNull()
  expect(fark('2026-10-10')).toBeNull()
})

test('hafta toplamı sporları ve dinlenmeyi sayar, her günün kalori farkı kendisinindir', () => {
  const kayitlar = {
    ...bos,
    aktiviteler: [dinlenme('2026-10-21', 1)],
    antrenmanlar: [antrenman(new Date(2026, 9, 19, 18), true)],
    ogunKayitlari: [ogun('2026-10-19', 1700), ogun('2026-10-20', 2100), ogun('2026-10-24', 300)],
    hedefler: [hedef('2026-10-01', 2000)],
  }
  const gunler = haftaninGunleri('2026-10-24').map((gun) => gunuOzetle(gun, kayitlar))
  expect(gunler.map(({ kaloriFarki }) => kaloriFarki)).toEqual([
    -300,
    100,
    null,
    null,
    null,
    -1700,
    null,
  ])
  expect(gunleriTopla(gunler)).toEqual({ aktivite: 1, dinlenme: 1 })
})

test('gece yarısından sonra başlayan antrenman önceki günde görünür', () => {
  const kayitlar = { ...bos, antrenmanlar: [antrenman(new Date(2026, 10, 1, 0, 30), true)] }
  expect(gunuOzetle('2026-10-31', kayitlar).kayitlar).toHaveLength(1)
  expect(gunuOzetle('2026-11-01', kayitlar).kayitlar).toHaveLength(0)
})

test('biten antrenman başladığı günde görünür, süren görünmez; sıra zamana göredir', () => {
  const gece = antrenman(new Date(2026, 9, 20, 23, 30), true)
  const kayitlar = {
    ...bos,
    aktiviteler: [
      dinlenme('2026-10-20', new Date(2026, 9, 20, 23, 50).getTime()),
      dinlenme('2026-10-20', new Date(2026, 9, 20, 9).getTime()),
    ],
    antrenmanlar: [antrenman(new Date(2026, 9, 20, 12), false), gece],
  }
  expect(gunuOzetle('2026-10-20', kayitlar).kayitlar.map(({ tur }) => tur)).toEqual([
    'dinlenme',
    'antrenman',
    'dinlenme',
  ])
  expect(gunuOzetle('2026-10-21', kayitlar).kayitlar).toEqual([])
})

test('fark işaretiyle yazılır, sığmayan ikonlar sayılır', () => {
  expect([200, -200, -1250, 0].map(farkYazisi)).toEqual(['+200', '−200', '−1.250', '0'])
  expect(sigdir([1, 2])).toEqual({ gorunen: [1, 2], kalan: 0 })
  expect(sigdir([1, 2, 3])).toEqual({ gorunen: [1], kalan: 2 })
})

test('ayın günleri eksiksizdir: 28, 29, 30 ve 31 çeken aylar', () => {
  const ay = (gun: string) => {
    const gunler = ayinGunleri(gun)
    expect(new Set(gunler).size).toBe(gunler.length)
    return [gunler.length, gunler[0], gunler.at(-1)]
  }
  expect(ay('2027-02-14')).toEqual([28, '2027-02-01', '2027-02-28'])
  expect(ay('2028-02-29')).toEqual([29, '2028-02-01', '2028-02-29'])
  expect(ay('2026-11-30')).toEqual([30, '2026-11-01', '2026-11-30'])
  expect(ay('2026-12-31')).toEqual([31, '2026-12-01', '2026-12-31'])
  expect(ay('2027-01-01')).toEqual([31, '2027-01-01', '2027-01-31'])
  // Saatlerin değiştiği aylar
  expect(ay('2026-03-29')).toEqual([31, '2026-03-01', '2026-03-31'])
  expect(ay('2026-10-25')).toEqual([31, '2026-10-01', '2026-10-31'])
})

test('ayın ilk günü doğru sütundadır', () => {
  expect(haftaGunuSirasi('2026-06-01')).toBe(0)
  expect(haftaGunuSirasi('2026-11-01')).toBe(6)
  expect(haftaGunuSirasi('2026-12-01')).toBe(1)
})

test('ayın adı başka yılda yılıyla yazılır', () => {
  expect(ayYazisi('2026-12-05', '2026-12-27')).toBe('Aralık')
  expect(ayYazisi('2026-12-05', '2027-01-03')).toBe('Aralık 2026')
})

test('aynı gün haftada ve ayda aynı özeti verir; başka ayın kaydı karışmaz', () => {
  const kayitlar = {
    ...bos,
    aktiviteler: [dinlenme('2026-12-31', 1), dinlenme('2027-01-01', 2)],
    antrenmanlar: [antrenman(new Date(2026, 11, 31, 18), true)],
    ogunKayitlari: [ogun('2026-12-31', 1800)],
    hedefler: [hedef('2026-12-01', 2000)],
  }
  const ozetle = (gunler: string[]) => gunler.map((gun) => gunuOzetle(gun, kayitlar))
  const hafta = ozetle(haftaninGunleri('2026-12-31'))
  const ay = ozetle(ayinGunleri('2026-12-31'))
  expect(ay.at(-1)).toEqual(hafta[3])
  expect(gunEtiketi(ay.at(-1)!, '2026-12-31')).toBe(
    '31 Aralık Perşembe, Dinlenme, İtiş günü, hedefe göre −200 kcal',
  )
  expect(gunleriTopla(ay)).toEqual({ aktivite: 1, dinlenme: 1 })
  expect(gunleriTopla(hafta)).toEqual({ aktivite: 1, dinlenme: 2 })
})
