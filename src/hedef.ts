import { kaloriGoster, sayiOku, sayiYaz } from './metin'
import type { BesinDegerleri } from './veritabani'

export type HedefAlani = keyof BesinDegerleri
export type HedefTaslagi = Record<HedefAlani, string>
export type HedefHatalari = Partial<HedefTaslagi>

export function hedefTaslagiOlustur(hedef: BesinDegerleri | null): HedefTaslagi {
  const yaz = (alan: HedefAlani) => (hedef ? sayiYaz(hedef[alan]) : '')
  return {
    kalori: yaz('kalori'),
    protein: yaz('protein'),
    karbonhidrat: yaz('karbonhidrat'),
    yag: yaz('yag'),
  }
}

// Yalnızca fazladan yazılmış bir rakamı yakalamak için; beslenme önerisi değildir.
const EN_COK_KALORI = 10_000
const EN_COK_MAKRO = 1_000

export function hedefiDenetle(
  taslak: HedefTaslagi,
): { degerler: BesinDegerleri } | { hatalar: HedefHatalari } {
  const hatalar: HedefHatalari = {}

  function oku(alan: HedefAlani, enCok: number) {
    const sayi = sayiOku(taslak[alan])
    if (!taslak[alan].trim()) hatalar[alan] = 'Hedefini yaz.'
    else if (sayi === null) hatalar[alan] = 'Yalnızca sayı yaz. Örneğin 150'
    else if (sayi === 0) hatalar[alan] = "0'dan büyük bir sayı yaz."
    else if (sayi > enCok) hatalar[alan] = `En çok ${enCok} olabilir.`
    return sayi ?? 0
  }

  const degerler = {
    kalori: oku('kalori', EN_COK_KALORI),
    protein: oku('protein', EN_COK_MAKRO),
    karbonhidrat: oku('karbonhidrat', EN_COK_MAKRO),
    yag: oku('yag', EN_COK_MAKRO),
  }
  return Object.keys(hatalar).length > 0 ? { hatalar } : { degerler }
}

/** Bardaktaki büyük sayı ve altındaki yazı: "650" ve "kcal kaldı" gibi. */
export function hedefDurumu(
  toplamKalori: number,
  hedefKalori: number | undefined,
): { sayi: string; yazi: string } {
  if (hedefKalori === undefined) return { sayi: kaloriGoster(toplamKalori), yazi: 'kcal yendi' }
  const kalan = Math.round(hedefKalori - toplamKalori)
  if (kalan > 0) return { sayi: kaloriGoster(kalan), yazi: 'kcal kaldı' }
  if (kalan < 0) return { sayi: kaloriGoster(-kalan), yazi: 'kcal fazla' }
  return { sayi: kaloriGoster(hedefKalori), yazi: 'kcal, hedef tamam' }
}
