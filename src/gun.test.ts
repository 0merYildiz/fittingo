import { expect, test } from 'vitest'
import { gunEkle, gunTarihi, gununuBul, gunYaz, tarihVeSaat } from './gun'

test('takvim günü, yerel saatle gece yarısı değişir', () => {
  expect(gunYaz(new Date(2026, 11, 24, 23, 59, 59))).toBe('2026-12-24')
  expect(gunYaz(new Date(2026, 11, 25, 0, 0, 0))).toBe('2026-12-25')
  expect(gunYaz(new Date(2026, 0, 5, 1, 30))).toBe('2026-01-05')
})

test("kayıtların günü 04.00'te başlar", () => {
  const gun = (...an: [number, number, number, number, number]) => gununuBul(new Date(...an))
  expect(gun(2026, 11, 27, 23, 59)).toBe('2026-12-27')
  expect(gun(2026, 11, 28, 0, 30)).toBe('2026-12-27')
  expect(gun(2026, 11, 28, 3, 59)).toBe('2026-12-27')
  expect(gun(2026, 11, 28, 4, 0)).toBe('2026-12-28')
})

test('kayıtların günü ay, yıl ve artık yıl sonunda doğrudur', () => {
  const gece = (yil: number, ay: number, gun: number) =>
    [3, 4].map((saat) => gununuBul(new Date(yil, ay, gun, saat, saat === 3 ? 59 : 0)))
  expect(gece(2026, 4, 1)).toEqual(['2026-04-30', '2026-05-01'])
  expect(gece(2027, 0, 1)).toEqual(['2026-12-31', '2027-01-01'])
  expect(gece(2028, 2, 1)).toEqual(['2028-02-29', '2028-03-01'])
})

test('gece yarısından sonraki kayıt kendi gününü ve gerçek saatini yazar', () => {
  const an = new Date(2027, 0, 1, 0, 30)
  expect(tarihVeSaat(gununuBul(an), an.getTime(), '2026-12-31')).toBe('31 Aralık Perşembe, 00:30')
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
  expect(tarihVeSaat('2026-12-24', aksam, '2026-12-25')).toBe('24 Aralık Perşembe, 18:05')
})
