import { expect, test } from 'vitest'
import {
  farkYazisi,
  gunuOzetle,
  haftaninGunleri,
  haftaYazisi,
  haftayiTopla,
  sigdir,
  type HaftaKayitlari,
} from './hafta'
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
  baslangic: baslangic.getTime(),
  bitis: bitti ? baslangic.getTime() + 3_600_000 : null,
  hareketler: [],
})
const bos: HaftaKayitlari = { aktiviteler: [], antrenmanlar: [], ogunKayitlari: [], hedefler: [] }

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
  expect(haftayiTopla(gunler)).toEqual({ aktivite: 1, dinlenme: 1 })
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
