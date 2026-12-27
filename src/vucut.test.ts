import { expect, test } from 'vitest'
import {
  bilgiyiDenetle,
  kadranHesapla,
  kiloDurumu,
  olcuTaslagiOlustur,
  olcuYazisi,
  olcuyuDenetle,
} from './vucut'

const bugun = '2026-12-27'

test('ölçü virgül ve noktayla okunur, bel boş kalabilir', () => {
  expect(olcuyuDenetle({ kilo: '70,4', bel: ' ', gun: bugun }, bugun)).toEqual({
    olcu: { gun: bugun, kilo: 70.4, bel: null },
  })
  const olcu = { gun: '2026-12-20', kilo: 70.4, bel: 80.5 }
  expect(olcuyuDenetle({ kilo: '70.4', bel: '80,5', gun: '2026-12-20' }, bugun)).toEqual({ olcu })
  expect(olcuyuDenetle(olcuTaslagiOlustur(olcu, bugun), bugun)).toEqual({ olcu })
})

test('eksik, bozuk ve sınır dışı ölçü kendi kutusunda hata verir', () => {
  const alanlar = (kilo: string, bel: string, gun: string) => {
    const sonuc = olcuyuDenetle({ kilo, bel, gun }, bugun)
    return 'hatalar' in sonuc ? Object.keys(sonuc.hatalar) : []
  }
  expect(alanlar('', '', bugun)).toEqual(['kilo'])
  expect(alanlar('-70', 'abc', bugun)).toEqual(['kilo', 'bel'])
  expect(alanlar('704', '805', bugun)).toEqual(['kilo', 'bel'])
  expect(alanlar('70', '', '')).toEqual(['gun'])
  expect(alanlar('70', '', '2026-12-28')).toEqual(['gun'])
  expect(alanlar('20', '250', bugun)).toEqual([])
})

test('boy ve hedef ayrı ayrı boş bırakılabilir', () => {
  expect(bilgiyiDenetle({ boy: '', hedefKilo: '65,5' })).toEqual({ bilgi: { boy: null, hedefKilo: 65.5 } })
  expect(bilgiyiDenetle({ boy: '1,70', hedefKilo: '' })).toEqual({
    hatalar: { boy: '50 ile 250 cm arasında olmalı.' },
  })
})

test('hedefe kalan yazısı ekrandaki sayılarla tutar', () => {
  expect(kiloDurumu(70.4, 65)).toBe('5,4 kg kaldı, hedef 65 kg')
  expect(kiloDurumu(64.2, 65)).toBe('Hedefinin 0,8 kg altındasın')
  expect(kiloDurumu(65.04, 65)).toBe('Hedefindesin: 65 kg')
  // Ekranda 70,3 ve 70,1 görünür; farkları 0,2 yazmalı.
  expect(kiloDurumu(70.25, 70.14)).toBe('0,2 kg kaldı, hedef 70,1 kg')
  expect(olcuYazisi({ gun: bugun, kilo: 70.4, bel: 80 })).toBe('70,4 kg, bel 80 cm')
})

test('kadranda kilo ortadadır, hedef uzak olsa da görünür', () => {
  const yakin = kadranHesapla(70, 68)
  expect(yakin.hedefAcisi).toBe(-34)
  expect(yakin.cizgiler.find(({ yazi }) => yazi === '70')!.aci).toBe(0)
  expect(yakin.cizgiler.filter(({ yazi }) => yazi).map(({ yazi }) => yazi)).toEqual(
    ['66', '67', '68', '69', '70', '71', '72', '73', '74'],
  )
  expect(kadranHesapla(70, null).hedefAcisi).toBeNull()
  for (const hedef of [20, 45, 58, 66.2, 70, 85, 130, 400]) {
    const { cizgiler, hedefAcisi } = kadranHesapla(70.4, hedef)
    expect(Math.abs(hedefAcisi!)).toBeLessThan(68)
    expect(Math.sign(hedefAcisi!)).toBe(Math.sign(hedef - 70.4))
    // Sayılar birbirine girmemeli.
    expect(cizgiler.filter(({ yazi }) => yazi).length).toBeLessThanOrEqual(10)
    expect(cizgiler.length).toBeLessThanOrEqual(51)
    expect(cizgiler.every(({ aci }) => Math.abs(aci) <= 68)).toBe(true)
  }
})
