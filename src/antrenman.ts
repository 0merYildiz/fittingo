import { sadelestir } from './metin'
import type { Hareket, HareketTuru, HareketVerisi, Sablon, SablonVerisi } from './veritabani'

export const TUR_ADLARI: Record<HareketTuru, string> = {
  agirlikli: 'Ağırlıklı',
  vucut: 'Vücut ağırlığı',
}

/** Baştaki, sondaki ve çift boşlukları temizler. */
const adiDuzelt = (ad: string) => ad.trim().replace(/\s+/g, ' ')

/** "Bench Press" ile "bench press" aynı sayılır; yoksa hareketin geçmişi ikiye bölünürdü. */
function adHatasi(
  ad: string,
  kendiId: string | undefined,
  kayitlar: { id: string; ad: string }[],
  bosYazisi: string,
): string | undefined {
  if (!ad) return bosYazisi
  const ayni = kayitlar.find(
    (kayit) => kayit.id !== kendiId && sadelestir(adiDuzelt(kayit.ad)) === sadelestir(ad),
  )
  return ayni && `"${ayni.ad}" zaten var.`
}

export function hareketiDenetle(
  taslak: HareketVerisi,
  kendiId: string | undefined,
  hareketler: Hareket[],
): { veri: HareketVerisi } | { hata: string } {
  const ad = adiDuzelt(taslak.ad)
  const hata = adHatasi(ad, kendiId, hareketler, 'Hareketin adını yaz.')
  return hata ? { hata } : { veri: { ad, tur: taslak.tur } }
}

export type SablonHatalari = Partial<Record<keyof SablonVerisi, string>>

export function sablonuDenetle(
  taslak: SablonVerisi,
  kendiId: string | undefined,
  sablonlar: Sablon[],
): { veri: SablonVerisi } | { hatalar: SablonHatalari } {
  const ad = adiDuzelt(taslak.ad)
  const hatalar: SablonHatalari = {}
  const adinHatasi = adHatasi(ad, kendiId, sablonlar, 'Şablonun adını yaz.')
  if (adinHatasi) hatalar.ad = adinHatasi
  if (taslak.hareketler.length === 0) hatalar.hareketler = 'En az bir hareket ekle.'
  if (Object.keys(hatalar).length > 0) return { hatalar }
  return { veri: { ad, hareketler: taslak.hareketler } }
}

/** Listedeki bir satırı yukarı (-1) veya aşağı (1) taşır. Uçtaysa liste aynı kalır. */
export function tasi<T>(liste: T[], sira: number, yon: -1 | 1): T[] {
  const hedef = sira + yon
  if (hedef < 0 || hedef >= liste.length) return liste
  const yeni = [...liste]
  ;[yeni[sira], yeni[hedef]] = [yeni[hedef]!, yeni[sira]!]
  return yeni
}

/** Şablondaki hareketler, şablonun sırasıyla. */
export function sablonunHareketleri(idler: string[], hareketler: Hareket[]): Hareket[] {
  return idler.flatMap((id) => hareketler.find((hareket) => hareket.id === id) ?? [])
}
