import sayfa from '../index.html?raw'
import { expect, test } from 'vitest'
import { kayitliTema, koyuMu, TEMA_ANAHTARI, temaOku, temayiSakla, type Tema } from './tema'

function sahteDepo() {
  const kayitlar = new Map<string, string>()
  return {
    getItem: (ad: string) => kayitlar.get(ad) ?? null,
    setItem: (ad: string, deger: string) => void kayitlar.set(ad, deger),
  }
}

test('otomatik telefonu izler, açık ve koyu telefona bakmaz', () => {
  expect([koyuMu('otomatik', true), koyuMu('otomatik', false)]).toEqual([true, false])
  expect([koyuMu('acik', true), koyuMu('acik', false)]).toEqual([false, false])
  expect([koyuMu('koyu', true), koyuMu('koyu', false)]).toEqual([true, true])
})

test('seçim hatırlanır, hiç seçilmemişse otomatiktir', () => {
  const depo = sahteDepo()
  expect(kayitliTema(() => depo)).toBe('otomatik')
  for (const tema of ['koyu', 'acik', 'otomatik'] satisfies Tema[]) {
    temayiSakla(tema, () => depo)
    expect(kayitliTema(() => depo)).toBe(tema)
  }
})

test('bozuk veya okunamayan ayar uygulamayı bozmaz', () => {
  expect(temaOku('mor')).toBe('otomatik')
  const kapali = () => {
    throw new Error('depo kapalı')
  }
  expect(kayitliTema(kapali)).toBe('otomatik')
  expect(() => temayiSakla('koyu', kapali)).not.toThrow()
})

test('index.html aynı ayarı okur', () => {
  expect(sayfa).toContain(`'${TEMA_ANAHTARI}'`)
})
