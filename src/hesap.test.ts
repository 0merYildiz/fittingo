import { expect, test } from 'vitest'
import { KENDI_BESINI } from './veritabani'
import { besinKopyala, degerleriTopla, miktarinDegerleri, miktariDenetle, ogunKaydiOlustur } from './hesap'
import { kaloriGoster, sayiGoster } from './metin'
import type { Besin } from './veritabani'

const yumurta: Besin = {
  id: 'y',
  favori: false,
  ...KENDI_BESINI,
  ad: 'Yumurta',
  birim: 'g',
  degerler: { kalori: 143, protein: 12.6, karbonhidrat: 0.7, yag: 9.5 },
  porsiyon: { ad: 'adet', miktar: 55 },
}
const kopya = besinKopyala(yumurta)!

test('gramla girilen miktar hesaplanır', () => {
  const sonuc = miktarinDegerleri(kopya, { tur: 'birim', sayi: 200 })
  expect(sonuc.kalori).toBeCloseTo(286)
  expect(sonuc.protein).toBeCloseTo(25.2)
  expect(sonuc.karbonhidrat).toBeCloseTo(1.4)
  expect(sonuc.yag).toBeCloseTo(19)
})

test('2 adet, 110 gram ile aynı sonucu verir', () => {
  const adetle = miktarinDegerleri(kopya, { tur: 'porsiyon', sayi: 2 })
  expect(adetle).toEqual(miktarinDegerleri(kopya, { tur: 'birim', sayi: 110 }))
  expect(adetle.kalori).toBeCloseTo(157.3)
})

test('yarım porsiyon girilebilir', () => {
  expect(miktarinDegerleri(kopya, { tur: 'porsiyon', sayi: 0.5 }).kalori).toBeCloseTo(39.325)
})

test('toplam, yuvarlanmamış değerlerden hesaplanır', () => {
  const kucuk = { kalori: 0.4, protein: 0.04, karbonhidrat: 0, yag: 0 }
  const toplam = degerleriTopla([kucuk, kucuk, kucuk])
  // Her biri önce yuvarlansaydı ikisi de 0 çıkardı.
  expect(kaloriGoster(toplam.kalori)).toBe('1')
  expect(sayiGoster(toplam.protein)).toBe('0,1')
})

test('kayıt olmayan günün toplamı sıfırdır', () => {
  expect(degerleriTopla([])).toEqual({ kalori: 0, protein: 0, karbonhidrat: 0, yag: 0 })
})

test('besin sonradan değişse de kayıttaki kopya ve toplam değişmez', () => {
  const besin = structuredClone(yumurta)
  const kayit = ogunKaydiOlustur('2026-12-24', 'kahvalti', besin.id, besinKopyala(besin)!, {
    tur: 'porsiyon',
    sayi: 2,
  })
  besin.ad = 'Başka'
  besin.degerler!.kalori = 999
  besin.porsiyon!.miktar = 1
  expect(kayit.kopya.ad).toBe('Yumurta')
  expect(kayit.toplam.kalori).toBeCloseTo(157.3)
  // Miktar sonradan düzeltilirse de eski değerler kullanılır.
  expect(miktarinDegerleri(kayit.kopya, { tur: 'porsiyon', sayi: 1 }).kalori).toBeCloseTo(78.65)
})

test('değerleri eksik besin öğüne eklenemez', () => {
  expect(besinKopyala({ ...yumurta, degerler: null })).toBeNull()
})

test('miktar denetlenir', () => {
  expect(miktariDenetle('1,5', 'porsiyon', kopya)).toEqual({ miktar: { tur: 'porsiyon', sayi: 1.5 } })
  for (const yazi of ['', '0', '-1', 'iki']) {
    expect(miktariDenetle(yazi, 'birim', kopya)).toHaveProperty('hata')
  }
  expect(miktariDenetle('5000', 'birim', kopya)).toHaveProperty('miktar')
  expect(miktariDenetle('5001', 'birim', kopya)).toHaveProperty('hata')
  expect(miktariDenetle('100', 'porsiyon', kopya)).toHaveProperty('hata')
})
