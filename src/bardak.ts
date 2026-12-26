import type { OgunTuru } from './veritabani'

/** Hedef çizgisi ile bardağın dibi arası, piksel. */
export const BARDAK_BOYU = 270
/** Hedef aşılınca dalganın çizginin üstüne en çok çıkabileceği yükseklik. */
export const TASMA_PAYI = 12
/** Hedef yokken katmanlar yalnızca öğünlerin payını gösterir; hepsi bu kadar yer kaplar. */
const HEDEFSIZ_DOLULUK = 0.56

/** Alttan yukarı sıra. */
export const KATMAN_SIRASI: OgunTuru[] = ['kahvalti', 'ogle', 'aksam', 'ara']

export type OgunKalorileri = Record<OgunTuru, number>

/** `ust` ve `alt`, hedef çizgisinden aşağı doğru ölçülür; çizginin üstü eksidir. */
export type Katman = { tur: OgunTuru; ust: number; alt: number }

export function bardagiDoldur(kaloriler: OgunKalorileri, hedefKalori: number | undefined): Katman[] {
  const toplam = KATMAN_SIRASI.reduce((ara, tur) => ara + kaloriler[tur], 0)
  let kaloriBoyu = 0
  if (toplam > 0) {
    kaloriBoyu =
      hedefKalori === undefined
        ? (BARDAK_BOYU * HEDEFSIZ_DOLULUK) / toplam
        : // Sığmayacak kadar aşılırsa bütün katmanlar aynı oranda kısalır.
          Math.min(BARDAK_BOYU / hedefKalori, (BARDAK_BOYU + TASMA_PAYI) / toplam)
  }

  let alt = BARDAK_BOYU
  return KATMAN_SIRASI.map((tur) => {
    const katman = { tur, alt, ust: alt - kaloriler[tur] * kaloriBoyu }
    alt = katman.ust
    return katman
  })
}
