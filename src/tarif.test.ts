import { expect, test } from 'vitest'
import { miktarinDegerleri, miktariDenetle, ogunKaydiOlustur } from './hesap'
import { porsiyonOnizlemesi, tarifiDenetle, tarifKopyala, tarifTaslagiOlustur, type TarifTaslagi } from './tarif'
import type { Malzeme, Tarif } from './veritabani'

const mercimek: Malzeme = {
  besinId: 'm',
  kopya: {
    ad: 'Mercimek',
    birim: 'g',
    degerler: { kalori: 350, protein: 25, karbonhidrat: 60, yag: 1 },
    porsiyon: { ad: 'bardak', miktar: 150 },
  },
  miktar: { tur: 'porsiyon', sayi: 2 },
}
const yag: Malzeme = {
  besinId: 'y',
  kopya: {
    ad: 'Zeytinyağı',
    birim: 'ml',
    degerler: { kalori: 750, protein: 0, karbonhidrat: 0, yag: 90 },
    porsiyon: null,
  },
  miktar: { tur: 'birim', sayi: 20 },
}
// 300 g mercimek (1050 kcal) + 20 ml yağ (150 kcal) = 1200 kcal
const corba: Tarif = {
  id: 't',
  favori: false,
  ad: 'Mercimek çorbası',
  malzemeler: [mercimek, yag],
  porsiyonSayisi: 4,
  pismisAgirlik: 1500,
}

test('porsiyonla: malzeme toplamı ÷ porsiyon sayısı × yenen porsiyon', () => {
  const kopya = tarifKopyala(corba)
  const bir = miktarinDegerleri(kopya, { tur: 'porsiyon', sayi: 1 })
  expect(bir.kalori).toBeCloseTo(300)
  expect(bir.protein).toBeCloseTo(18.75)
  expect(bir.karbonhidrat).toBeCloseTo(45)
  expect(bir.yag).toBeCloseTo(5.25)
  expect(miktarinDegerleri(kopya, { tur: 'porsiyon', sayi: 1.5 }).kalori).toBeCloseTo(450)
})

test('gramla: malzeme toplamı ÷ pişmiş ağırlık × yenen gram', () => {
  const kopya = tarifKopyala(corba)
  expect(miktarinDegerleri(kopya, { tur: 'birim', sayi: 250 }).kalori).toBeCloseTo(200)
  expect(miktarinDegerleri(kopya, { tur: 'birim', sayi: 1500 }).kalori).toBeCloseTo(1200)
})

test('porsiyon sayısı küsuratlı olabilir', () => {
  const kopya = tarifKopyala({ ...corba, porsiyonSayisi: 2.5 })
  expect(miktarinDegerleri(kopya, { tur: 'porsiyon', sayi: 1 }).kalori).toBeCloseTo(480)
  expect(miktarinDegerleri(kopya, { tur: 'birim', sayi: 250 }).kalori).toBeCloseTo(200)
})

test('pişmiş ağırlık yoksa gramla eklenemez', () => {
  const kopya = tarifKopyala({ ...corba, pismisAgirlik: null })
  expect(miktariDenetle('250', 'birim', kopya)).toHaveProperty('hata')
  expect(miktariDenetle('1,5', 'porsiyon', kopya)).toHaveProperty('miktar')
  expect(miktariDenetle('51', 'porsiyon', kopya)).toHaveProperty('hata')
  expect(() => miktarinDegerleri(kopya, { tur: 'birim', sayi: 250 })).toThrow()
})

test('tarif değişince eski öğün kaydı aynı kalır', () => {
  const tarif = structuredClone(corba)
  const kayit = ogunKaydiOlustur('2026-12-27', 'ogle', tarif.id, tarifKopyala(tarif), {
    tur: 'porsiyon',
    sayi: 2,
  })
  const onceki = structuredClone(kayit)
  tarif.ad = 'Başka'
  tarif.porsiyonSayisi = 1
  tarif.malzemeler[0]!.kopya.degerler.kalori = 0
  tarif.malzemeler.pop()
  expect(kayit).toEqual(onceki)
  expect(kayit.toplam.kalori).toBeCloseTo(600)
})

const taslak: TarifTaslagi = tarifTaslagiOlustur(corba)

function hatalar(degisen: Partial<TarifTaslagi>) {
  const sonuc = tarifiDenetle({ ...taslak, ...degisen })
  return 'hatalar' in sonuc ? Object.keys(sonuc.hatalar) : []
}

test('geçerli tarif düzenlemeye açılıp aynen kaydedilir', () => {
  const { id, favori, ...veri } = corba
  expect(tarifiDenetle(taslak)).toEqual({ veri })
  expect(tarifiDenetle({ ...taslak, pismisAgirlik: ' ' })).toEqual({
    veri: { ...veri, pismisAgirlik: null },
  })
  expect(hatalar({ porsiyonSayisi: '2,5' })).toEqual([])
})

test('eksik ve hatalı tarif reddedilir', () => {
  expect(hatalar({ ad: '  ' })).toEqual(['ad'])
  expect(hatalar({ malzemeler: [] })).toEqual(['malzemeler'])
  for (const yazi of ['', '0', '-2', 'dört', '101']) {
    expect(hatalar({ porsiyonSayisi: yazi })).toEqual(['porsiyonSayisi'])
  }
  for (const yazi of ['0', '-5', 'bir', '50001']) {
    expect(hatalar({ pismisAgirlik: yazi })).toEqual(['pismisAgirlik'])
  }
  // 1200 kcal'lik yemek 100 g olamaz; büyük olasılıkla bir porsiyonun ağırlığı yazılmıştır.
  expect(hatalar({ pismisAgirlik: '100' })).toEqual(['pismisAgirlik'])
})

test('önizleme yazarken hesaplanır, eksikken boş kalır', () => {
  expect(porsiyonOnizlemesi(taslak)!.kalori).toBeCloseTo(300)
  expect(porsiyonOnizlemesi({ ...taslak, porsiyonSayisi: '' })).toBeNull()
  expect(porsiyonOnizlemesi({ ...taslak, malzemeler: [] })).toBeNull()
})
