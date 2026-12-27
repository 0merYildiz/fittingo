import { gunEkle } from './gun'

const ANAHTAR = 'fittingo-kesin-gunler'
const AKSAM_SAATI = 22

type Depo = Pick<Storage, 'getItem' | 'setItem'>

/** Yarının hedefi 22.00'den gece yarısına kadar kesinleştirilir. */
export function aksamMi(an: Date): boolean {
  return an.getHours() >= AKSAM_SAATI
}

/** Hedefi kesinleştirilmiş günler. Okunamazsa hiçbiri kesin sayılmaz. */
export function kesinGunler(depo: () => Depo = () => localStorage): string[] {
  try {
    const okunan: unknown = JSON.parse(depo().getItem(ANAHTAR) ?? '[]')
    return Array.isArray(okunan) ? okunan.filter((gun) => typeof gun === 'string') : []
  } catch {
    return []
  }
}

/** Yarını kesinleştirir. Geçmiş günler artık gerekmediği için listeden düşer. */
export function yariniKesinlestir(bugun: string, depo: () => Depo = () => localStorage): void {
  const kalan = kesinGunler(depo).filter((gun) => gun === bugun)
  depo().setItem(ANAHTAR, JSON.stringify([...kalan, gunEkle(bugun, 1)]))
}
