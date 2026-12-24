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

/** "Hedef 2.200, kalan 650 kcal" gibi, toplam kalorinin altında görünen yazı. */
export function hedefDurumu(toplamKalori: number, hedefKalori: number): string {
  const kalan = Math.round(hedefKalori - toplamKalori)
  const hedef = `Hedef ${kaloriGoster(hedefKalori)}`
  if (kalan > 0) return `${hedef}, kalan ${kaloriGoster(kalan)} kcal`
  if (kalan < 0) return `${hedef}, ${kaloriGoster(-kalan)} kcal aştın`
  return `${hedef} kcal, tamamladın`
}
