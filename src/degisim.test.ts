import { expect, test } from 'vitest'
import {
  basamakAdi,
  basamaklariBul,
  basamaklariYerlestir,
  degisimYazisi,
  sureninBasi,
  yediGunOrtalamasi,
} from './degisim'
import { gunEkle } from './gun'

const bugun = '2026-12-27'
const o = (gun: string, kilo: number, bel: number | null = null) => ({ gun, kilo, bel })
/** Bugünden geriye her gün, 0,1 kg artarak */
const gunluk = (sayi: number) =>
  Array.from({ length: sayi }, (_, i) => o(gunEkle(bugun, -i), 70 + i / 10))

test('7 günlük ortalamada ölçülmeyen gün sıfır sayılmaz, sekizinci gün girmez', () => {
  const olculer = [o(bugun, 70), o('2026-12-24', 71), o('2026-12-21', 72), o('2026-12-20', 90)]
  expect(yediGunOrtalamasi(olculer, bugun)).toEqual({ kilo: 71, olcuSayisi: 3 })
  expect(yediGunOrtalamasi([o('2026-12-20', 90)], bugun)).toBeNull()
  expect(yediGunOrtalamasi([], bugun)).toBeNull()
})

test('süreler takvime göre geri gider, kısa ayda ayın son gününe düşer', () => {
  expect(sureninBasi('hafta', bugun)).toBe('2026-12-20')
  expect(sureninBasi('ay1', bugun)).toBe('2026-11-27')
  expect(sureninBasi('ay3', '2026-05-31')).toBe('2026-02-28')
  expect(sureninBasi('ay6', '2027-01-15')).toBe('2026-07-15')
  expect(sureninBasi('yil', '2028-02-29')).toBe('2027-02-28')
  expect(sureninBasi('tumu', bugun)).toBeNull()
})

test('sürenin ilk günü dahildir, öncesi değildir; sıra eskiden yeniye', () => {
  const olculer = [o(bugun, 70), o('2026-12-20', 71), o('2026-12-19', 75)]
  const { aralik, basamaklar } = basamaklariBul(olculer, 'kilo', 'hafta', bugun)
  expect(aralik).toBe('gun')
  expect(basamaklar.map(({ gun, deger }) => [gun, deger])).toEqual([['2026-12-20', 71], [bugun, 70]])
  expect(basamaklariBul(olculer, 'kilo', 'tumu', bugun).basamaklar).toHaveLength(3)
})

test('bel ölçülmeyen gün bel değişimine girmez', () => {
  const olculer = [o(bugun, 70), o('2026-12-22', 71, 80.5), o('2026-12-20', 71, 82)]
  const { basamaklar } = basamaklariBul(olculer, 'bel', 'ay1', bugun)
  expect(basamaklar.map(({ deger }) => deger)).toEqual([82, 80.5])
  expect(basamaklariBul([o(bugun, 70)], 'bel', 'tumu', bugun).basamaklar).toEqual([])
})

test('kısa kayıtta her ölçü, uzun kayıtta haftanın veya ayın ortalaması basamaktır', () => {
  const uzun = gunluk(1000)
  expect(basamaklariBul(uzun, 'kilo', 'ay3', bugun).aralik).toBe('gun')
  expect(basamaklariBul(uzun, 'kilo', 'tumu', bugun).aralik).toBe('ay')
  // Yeni başlayanın iki haftalık kaydı 1 yıl seçilince de ayrıntılı kalır.
  expect(basamaklariBul(gunluk(14), 'kilo', 'yil', bugun).basamaklar).toHaveLength(14)

  const { aralik, basamaklar } = basamaklariBul(uzun, 'kilo', 'yil', bugun)
  expect(aralik).toBe('hafta')
  expect(basamaklar.length).toBeLessThanOrEqual(54)
  // Son hafta 21–27 Aralık: 70,0 ile 70,6 arası yedi ölçü
  expect(basamaklar.at(-1)).toMatchObject({ gun: '2026-12-21', olcuSayisi: 7 })
  expect(basamaklar.at(-1)!.deger).toBeCloseTo(70.3)
})

test('haftanın ortalamasında eksik gün sayılmaz', () => {
  const olculer = [o(bugun, 70), o('2026-12-21', 71), o('2026-08-03', 75)]
  const { aralik, basamaklar } = basamaklariBul(olculer, 'kilo', 'ay6', bugun)
  expect(aralik).toBe('hafta')
  expect(basamaklar).toEqual([
    { gun: '2026-08-03', deger: 75, olcuSayisi: 1 },
    { gun: '2026-12-21', deger: 70.5, olcuSayisi: 2 },
  ])
})

test('değişim ekranda görünen iki sayının farkıdır', () => {
  expect(degisimYazisi(72.2, 70.4)).toBe('−1,8')
  expect(degisimYazisi(70.4, 70.8)).toBe('+0,4')
  expect(degisimYazisi(70.44, 70.36)).toBe('0')
})

test('basamağın adı ölçünün günü ya da ortalamanın dönemidir', () => {
  const basamak = { gun: '2026-12-24', deger: 70, olcuSayisi: 1 }
  expect(basamakAdi(basamak, 'gun', bugun)).toBe('24 Aralık Perşembe')
  expect(basamakAdi(basamak, 'hafta', bugun)).toBe('21–27 Aralık ortalaması')
  expect(basamakAdi(basamak, 'ay', bugun)).toBe('Aralık ortalaması')
})

test('basamaklar boşluksuz dizilir, küçük oynama büyütülmez', () => {
  const bul = (olculer: ReturnType<typeof o>[]) => basamaklariBul(olculer, 'kilo', 'tumu', bugun).basamaklar
  const { basamaklar } = basamaklariYerlestir(bul(gunluk(90)), null, bugun)
  expect(basamaklar[0]!.sol).toBe(0)
  expect(basamaklar.at(-1)!.sag).toBe(1)
  basamaklar.slice(1).forEach(({ sol }, i) => expect(sol).toBe(basamaklar[i]!.sag))
  expect(basamaklar.every(({ sol, sag, ust }) => sag > sol && ust >= 0 && ust <= 1)).toBe(true)

  const kucuk = basamaklariYerlestir(bul([o('2026-12-26', 70.2), o(bugun, 70)]), null, bugun)
  expect(kucuk.basamaklar[1]!.ust - kucuk.basamaklar[0]!.ust).toBeCloseTo(0.1)
  expect(basamaklariYerlestir(bul([o('2026-12-01', 70)]), null, bugun).basamaklar).toEqual([
    { sol: 0, sag: 1, ust: 0.5 },
  ])
})

test('yakın hedef çizilir, uzak hedef basamakları ezmesin diye çizilmez', () => {
  const { basamaklar } = basamaklariBul([o('2026-12-20', 72), o(bugun, 70)], 'kilo', 'ay1', bugun)
  expect(basamaklariYerlestir(basamaklar, 68, bugun)).toMatchObject({ hedef: 1 })
  expect(basamaklariYerlestir(basamaklar, 68, bugun).basamaklar.map(({ ust }) => ust)).toEqual([0, 0.5])
  expect(basamaklariYerlestir(basamaklar, 60, bugun).hedef).toBeNull()
})
