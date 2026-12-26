import { expect, test } from 'vitest'
import { gunEkle, gunTarihi, gunYaz, tarihVeSaat } from './gun'

test('gün, yerel saatle gece yarısı değişir', () => {
  expect(gunYaz(new Date(2026, 11, 24, 23, 59, 59))).toBe('2026-12-24')
  expect(gunYaz(new Date(2026, 11, 25, 0, 0, 0))).toBe('2026-12-25')
  expect(gunYaz(new Date(2026, 0, 5, 1, 30))).toBe('2026-01-05')
})

test('gün geçişi ay, yıl ve artık yıl sınırlarında doğrudur', () => {
  expect(gunEkle('2027-01-01', -1)).toBe('2026-12-31')
  expect(gunEkle('2026-12-31', 1)).toBe('2027-01-01')
  expect(gunEkle('2028-02-28', 1)).toBe('2028-02-29')
  expect(gunEkle('2026-03-01', -1)).toBe('2026-02-28')
})

test('tarih Türkçe yazılır, yıl yalnızca farklıysa görünür', () => {
  expect(gunTarihi('2026-12-24', '2026-12-25')).toBe('24 Aralık Perşembe')
  expect(gunTarihi('2025-12-24', '2026-01-02')).toContain('2025')
  const aksam = new Date(2026, 11, 24, 18, 5).getTime()
  expect(tarihVeSaat(aksam, '2026-12-25')).toBe('24 Aralık Perşembe, 18:05')
})
