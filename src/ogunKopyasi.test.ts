import { expect, test } from 'vitest'
import { kisaGunAdi, kopyaKayitlari, kopyalanacakGunler, miktariDegistir } from './ogunKopyasi'
import type { OgunKaydi, OgunTuru } from './veritabani'

const bugun = '2027-01-01'
const degerler = { kalori: 200, protein: 10, karbonhidrat: 20, yag: 4 }
const kayit = (gun: string, ogun: OgunTuru, ad: string, eklenme = 1): OgunKaydi => ({
  id: gun + ogun + ad,
  gun,
  ogun,
  besinId: ad,
  eklenme,
  kopya: { ad, birim: 'g', degerler, porsiyon: { ad: 'dilim', miktar: 30 } },
  miktar: { tur: 'birim', sayi: 50 },
  toplam: { kalori: 100, protein: 5, karbonhidrat: 10, yag: 2 },
})
const kahvalti = { gun: bugun, ogun: 'kahvalti' as const }

test('yalnızca o öğünün günleri, en yenisi başta ve ekleme sırasıyla gelir', () => {
  const kayitlar = [
    kayit('2026-12-30', 'kahvalti', 'Muz'),
    kayit('2026-12-31', 'kahvalti', 'Yulaf', 5),
    kayit('2026-12-31', 'kahvalti', 'Süt', 2),
    kayit('2026-12-31', 'aksam', 'Köfte'),
  ]
  const gunler = kopyalanacakGunler(kayitlar, 'kahvalti', kahvalti, bugun)
  expect(gunler.map(({ gun, kayitlar }) => [gun, kayitlar.map(({ besinId }) => besinId)])).toEqual([
    ['2026-12-31', ['Süt', 'Yulaf']],
    ['2026-12-30', ['Muz']],
  ])
  expect(kopyalanacakGunler(kayitlar, 'kahvalti', kahvalti, bugun, 1)).toHaveLength(1)
})

test('öğün kendisine kopyalanamaz, aynı günün başka öğünü kopyalanabilir; gelecek gün çıkmaz', () => {
  const kayitlar = [
    kayit(bugun, 'kahvalti', 'Muz'),
    kayit(bugun, 'ogle', 'Pilav'),
    kayit('2027-01-02', 'kahvalti', 'Yarınki'),
  ]
  expect(kopyalanacakGunler(kayitlar, 'kahvalti', kahvalti, bugun)).toEqual([])
  expect(kopyalanacakGunler(kayitlar, 'ogle', kahvalti, bugun)).toHaveLength(1)
})

test('kopya eski besin değerleriyle, yeni gün ve öğüne yazılır; değişen miktar yeniden hesaplanır', () => {
  const eski = [kayit('2026-12-31', 'aksam', 'Ekmek'), kayit('2026-12-31', 'aksam', 'Peynir')]
  const once = structuredClone(eski)
  const [ekmek, peynir] = kopyaKayitlari(kahvalti, [
    miktariDegistir(eski[0]!, { tur: 'porsiyon', sayi: 2 }),
    eski[1]!,
  ])
  expect(ekmek).toEqual({
    ...kahvalti,
    besinId: 'Ekmek',
    kopya: eski[0]!.kopya,
    miktar: { tur: 'porsiyon', sayi: 2 },
    toplam: { kalori: 120, protein: 6, karbonhidrat: 12, yag: 2.4 },
  })
  expect(peynir).toMatchObject({ gun: bugun, miktar: { sayi: 50 }, toplam: { kalori: 100 } })
  expect(eski).toEqual(once)
})

test('yakın günler adıyla yazılır', () => {
  expect(['2027-01-01', '2026-12-31'].map((gun) => kisaGunAdi(gun, bugun))).toEqual(['Bugün', 'Dün'])
  expect(kisaGunAdi('2026-12-30', bugun)).toContain('30 Aralık 2026')
})
