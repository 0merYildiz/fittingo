import type { BesinDegerleri } from './veritabani'

export const MAKROLAR = [
  { alan: 'karbonhidrat', ad: 'Karb.', renk: '--karbonhidrat' },
  { alan: 'protein', ad: 'Protein', renk: '--protein' },
  { alan: 'yag', ad: 'Yağ', renk: '--yag' },
] as const

/**
 * 100 birimdeki makroların bardaktaki katmanları, alttan üste. alt ve ust 0 ile 1 arasındadır.
 * Boş kalan kısım su, lif ve benzeridir. Makrolar 100 gramı aşarsa (ml ile ölçülen bal gibi) bardağa sığdırılır.
 */
export function besinKatmanlari(degerler: BesinDegerleri) {
  const payda = Math.max(100, degerler.karbonhidrat + degerler.protein + degerler.yag)
  let alt = 0
  return MAKROLAR.map(({ alan, renk }) => {
    const katman = { renk, alt, ust: alt + degerler[alan] / payda }
    alt = katman.ust
    return katman
  }).filter((katman) => katman.ust > katman.alt)
}
