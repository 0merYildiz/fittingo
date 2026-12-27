import { sadelestir, sayiOku } from './metin'
import type { HaftaHedefi } from './veritabani'

/** Bir haftada en çok bu kadar hedef olur. */
export const HAFTADA_EN_COK = 3
const EN_COK_KEZ = 14

export interface HaftaHedefiTaslagi {
  ad: string
  kez: string
}

type Sonuc = { ad: string; kez: number } | { hatalar: Partial<HaftaHedefiTaslagi> }

/** `digerleri`: aynı haftadaki öbür hedefler */
export function haftaHedefiniDenetle(taslak: HaftaHedefiTaslagi, digerleri: HaftaHedefi[]): Sonuc {
  const ad = taslak.ad.trim().replace(/\s+/g, ' ')
  const kez = sayiOku(taslak.kez)
  const hatalar: Partial<HaftaHedefiTaslagi> = {}
  if (!ad) hatalar.ad = 'Hedefi yaz.'
  else if (digerleri.some((hedef) => sadelestir(hedef.ad) === sadelestir(ad))) {
    hatalar.ad = 'Bu hedef o haftada zaten var.'
  }
  if (kez === null || !Number.isInteger(kez) || kez < 1 || kez > EN_COK_KEZ) {
    hatalar.kez = `1 ile ${EN_COK_KEZ} arasında tam sayı yaz.`
  }
  return hatalar.ad || hatalar.kez || kez === null ? { hatalar } : { ad, kez }
}

/** Önceki haftalarda seçilenler, en son eklenen başta. O haftada zaten olanlar çıkmaz. */
export function oncekiHaftaHedefleri(
  hedefler: HaftaHedefi[],
  hafta: string,
  enCok = 6,
): { ad: string; kez: number }[] {
  const gorulen = new Set(
    hedefler.filter((hedef) => hedef.hafta === hafta).map((hedef) => sadelestir(hedef.ad)),
  )
  const sonuc: { ad: string; kez: number }[] = []
  for (const { ad, kez } of [...hedefler].sort((a, b) => b.eklenme - a.eklenme)) {
    if (gorulen.has(sadelestir(ad))) continue
    gorulen.add(sadelestir(ad))
    sonuc.push({ ad, kez })
  }
  return sonuc.slice(0, enCok)
}
