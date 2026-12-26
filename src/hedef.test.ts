import { expect, test } from 'vitest'
import { hedefDurumu, hedefiDenetle, hedefTaslagiOlustur, type HedefTaslagi } from './hedef'

const taslak: HedefTaslagi = { kalori: '2200', protein: '150', karbonhidrat: '220,5', yag: '70' }

function hatalar(degisiklik: Partial<HedefTaslagi>) {
  const sonuc = hedefiDenetle({ ...taslak, ...degisiklik })
  return 'hatalar' in sonuc ? Object.keys(sonuc.hatalar) : []
}

test('geçerli hedef sayılara çevrilir ve düzenlemeye aynen açılır', () => {
  const degerler = { kalori: 2200, protein: 150, karbonhidrat: 220.5, yag: 70 }
  expect(hedefiDenetle(taslak)).toEqual({ degerler })
  expect(hedefTaslagiOlustur(degerler)).toEqual(taslak)
})

test('boş, eksi, bozuk ve çok büyük hedef reddedilir', () => {
  expect(hatalar({ kalori: '' })).toEqual(['kalori'])
  expect(hatalar({ kalori: '0' })).toEqual(['kalori'])
  expect(hatalar({ protein: '-5' })).toEqual(['protein'])
  expect(hatalar({ karbonhidrat: 'çok' })).toEqual(['karbonhidrat'])
  expect(hatalar({ kalori: '22000' })).toEqual(['kalori'])
  expect(hatalar({ yag: '1001' })).toEqual(['yag'])
})

test('kalan, aşılan ve tamamlanan hedef doğru yazılır', () => {
  expect(hedefDurumu(0, 2200)).toEqual({ sayi: '2.200', yazi: 'kcal kaldı' })
  expect(hedefDurumu(1550, 2200)).toEqual({ sayi: '650', yazi: 'kcal kaldı' })
  expect(hedefDurumu(2320, 2200)).toEqual({ sayi: '120', yazi: 'kcal fazla' })
  expect(hedefDurumu(2200, 2200)).toEqual({ sayi: '2.200', yazi: 'kcal, hedef tamam' })
  // Yarım kaloriden küçük fark "0 kcal fazla" diye görünmez.
  expect(hedefDurumu(2200.3, 2200)).toEqual({ sayi: '2.200', yazi: 'kcal, hedef tamam' })
  expect(hedefDurumu(1550, undefined)).toEqual({ sayi: '1.550', yazi: 'kcal yendi' })
})
