import { sayiOku } from './metin'
import type { SuKaydi } from './veritabani'

export const BARDAK_ML = 200
/** Çizilen sürahinin aldığı su; fazlası yalnızca sayıyla görünür. */
export const SURAHI_ML = 3000

// Yalnızca yanlış yazılmış bir rakamı yakalamak için; sağlık önerisi değildir.
const EN_COK_ML = 3000
const HEDEF_SINIRI = { enAz: 0.5, enCok: 10 }

export function suToplami(kayitlar: SuKaydi[]): number {
  return kayitlar.reduce((toplam, { ml }) => toplam + ml, 0)
}

const bicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 })

/** 1330 ml için "1,33" */
export function litreYazisi(ml: number): string {
  return bicim.format(Math.round(ml / 10) / 100)
}

/** Sürahideki sayının altındaki yazı */
export function suDurumu(ml: number, hedefMl: number): string {
  return ml >= hedefMl ? 'Hedef tamam' : `${litreYazisi(hedefMl - ml)} litre kaldı`
}

/** Boş 0, dolu 1. Hedef varsa hedefe, yoksa sürahiye göre. */
export function dolulukOrani(ml: number, hedefMl = SURAHI_ML): number {
  return Math.min(1, ml / hedefMl)
}

export function miktariOku(yazi: string): { sayi: number } | { hata: string } {
  if (!yazi.trim()) return { hata: 'Miktarı yaz.' }
  const ml = sayiOku(yazi)
  if (ml === null || !Number.isInteger(ml)) return { hata: 'Tam sayı yaz. Örneğin 330' }
  if (ml === 0 || ml > EN_COK_ML) return { hata: `1 ile ${EN_COK_ML} ml arasında olmalı.` }
  return { sayi: ml }
}

export function suHedefiniOku(yazi: string): { sayi: number } | { hata: string } {
  if (!yazi.trim()) return { hata: 'Hedefini yaz.' }
  const litre = sayiOku(yazi)
  if (litre === null) return { hata: 'Yalnızca sayı yaz. Örneğin 1,5' }
  if (litre < HEDEF_SINIRI.enAz || litre > HEDEF_SINIRI.enCok) {
    return { hata: 'Litre olarak yaz; 0,5 ile 10 arasında olmalı.' }
  }
  return { sayi: Math.round(litre * 1000) }
}
