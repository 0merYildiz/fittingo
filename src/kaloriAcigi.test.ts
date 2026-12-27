import { expect, test } from 'vitest'
import { acigiDegerlendir, kaloriAcigiMi } from './kaloriAcigi'

const ogun = (kalori: number) => ({ toplam: { kalori, protein: 0, karbonhidrat: 0, yag: 0 } })
const durum = (...kaloriler: number[]) => acigiDegerlendir(kaloriler.map(ogun), { kalori: 2000 }).durum

test("toplam hedefin %85-105'i arasındaysa tamam, sınırlar dahil", () => {
  expect([1699, 1700, 2000, 2100, 2101].map((kalori) => durum(kalori))).toEqual([
    'disinda',
    'aralikta',
    'aralikta',
    'aralikta',
    'disinda',
  ])
  expect(durum(900, 900)).toBe('aralikta')
})

test('ekranda aynı yazan sayılar aynı sonucu verir', () => {
  // 1850'nin %85'i 1572,5: aralık 1573'ten başlar yazar.
  const sonuc = acigiDegerlendir([ogun(1572.6)], { kalori: 1850 })
  expect(sonuc).toMatchObject({ durum: 'aralikta', toplam: 1573, enAz: 1573 })
})

test('kayıtsız veya kalori hedefi olmayan gün tamam sayılmaz', () => {
  expect(durum()).toBe('kayitsiz')
  expect(durum(0)).toBe('disinda')
  expect(acigiDegerlendir([ogun(1800)], null)).toEqual({ durum: 'hedefsiz' })
})

test('hedef elle yazılınca da tanınır, benzeri tanınmaz', () => {
  expect(['Kalori açığı', 'kalori acigi'].map(kaloriAcigiMi)).toEqual([true, true])
  expect(['', 'Kalori açığı ve koşu'].map(kaloriAcigiMi)).toEqual([false, false])
})
