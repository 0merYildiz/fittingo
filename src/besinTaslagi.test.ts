import { expect, test } from 'vitest'
import { KENDI_BESINI } from './veritabani'
import { taslagiDenetle, taslakOlustur, type BesinTaslagi } from './besinTaslagi'

const yumurta: BesinTaslagi = {
  ad: ' Yumurta ',
  birim: 'g',
  kalori: '143',
  protein: '12,6',
  karbonhidrat: '0.7',
  yag: '9,5',
  porsiyonAdi: 'adet',
  porsiyonMiktari: '55',
}

function hatalar(degisiklik: Partial<BesinTaslagi>) {
  const sonuc = taslagiDenetle({ ...yumurta, ...degisiklik })
  return 'hatalar' in sonuc ? Object.keys(sonuc.hatalar) : []
}

test('geçerli besin sayılara çevrilir', () => {
  expect(taslagiDenetle(yumurta)).toEqual({
    veri: {
      ad: 'Yumurta',
      birim: 'g',
      degerler: { kalori: 143, protein: 12.6, karbonhidrat: 0.7, yag: 9.5 },
      porsiyon: { ad: 'adet', miktar: 55 },
    },
  })
})

test('porsiyon boş bırakılabilir, yarım bırakılamaz', () => {
  expect(hatalar({ porsiyonAdi: '', porsiyonMiktari: '' })).toEqual([])
  expect(hatalar({ porsiyonAdi: '' })).toEqual(['porsiyonAdi'])
  expect(hatalar({ porsiyonMiktari: '' })).toEqual(['porsiyonMiktari'])
  expect(hatalar({ porsiyonMiktari: '0' })).toEqual(['porsiyonMiktari'])
})

test('boş, eksi, bozuk ve imkânsız değerler reddedilir', () => {
  expect(hatalar({ ad: '  ' })).toEqual(['ad'])
  expect(hatalar({ kalori: '' })).toEqual(['kalori'])
  expect(hatalar({ protein: '-5' })).toEqual(['protein'])
  expect(hatalar({ yag: 'az' })).toEqual(['yag'])
  expect(hatalar({ kalori: '901' })).toEqual(['kalori'])
  expect(hatalar({ protein: '120' })).toEqual(['protein'])
  expect(hatalar({ protein: '50', karbonhidrat: '50', yag: '10' })).toEqual(['yag'])
})

test('sınırdaki gerçek besinler kabul edilir', () => {
  expect(hatalar({ kalori: '900', protein: '0', karbonhidrat: '0', yag: '100' })).toEqual([])
  expect(hatalar({ birim: 'ml', kalori: '430', protein: '0,4', karbonhidrat: '115', yag: '0' })).toEqual([])
})

test('değeri eksik eski besin boş kutularla açılır, 0 yazılmaz', () => {
  const taslak = taslakOlustur({ id: 'a', ad: 'yulaf', birim: 'g', degerler: null, porsiyon: null, favori: false, ...KENDI_BESINI })
  expect(taslak.ad).toBe('yulaf')
  expect(taslak.kalori).toBe('')
  expect('hatalar' in taslagiDenetle(taslak)).toBe(true)
})
