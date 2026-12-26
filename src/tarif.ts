import { degerleriBol, degerleriTopla, miktarinDegerleri } from './hesap'
import { sayiOku, sayiYaz } from './metin'
import type { BesinDegerleri, Malzeme, Tarif, TarifKopyasi, TarifVerisi } from './veritabani'

export function malzemeToplami(malzemeler: Malzeme[]): BesinDegerleri {
  return degerleriTopla(malzemeler.map(({ kopya, miktar }) => miktarinDegerleri(kopya, miktar)))
}

/** Tarifin öğüne yazılan hâli: bir porsiyonun değerleri ve biliniyorsa gramı. */
export function tarifKopyala(tarif: TarifVerisi): TarifKopyasi {
  const { ad, malzemeler, porsiyonSayisi, pismisAgirlik } = tarif
  return {
    ad,
    porsiyonDegerleri: degerleriBol(malzemeToplami(malzemeler), porsiyonSayisi),
    porsiyonAgirligi: pismisAgirlik === null ? null : pismisAgirlik / porsiyonSayisi,
  }
}

/** Formun o anki hâli. */
export interface TarifTaslagi {
  ad: string
  malzemeler: Malzeme[]
  porsiyonSayisi: string
  pismisAgirlik: string
}

export type TarifHatalari = Partial<Record<keyof TarifTaslagi, string>>

export function tarifTaslagiOlustur(tarif: Tarif | null): TarifTaslagi {
  return {
    ad: tarif?.ad ?? '',
    malzemeler: tarif?.malzemeler ?? [],
    porsiyonSayisi: tarif ? sayiYaz(tarif.porsiyonSayisi) : '',
    pismisAgirlik: tarif?.pismisAgirlik ? sayiYaz(tarif.pismisAgirlik) : '',
  }
}

const EN_COK_PORSIYON = 100
const EN_COK_AGIRLIK = 50_000

/** Hiçbir yemeğin 100 gramı 900 kcal'yi, makrolarının toplamı 100 gramı geçemez. */
function agirlikImkansiz(toplam: BesinDegerleri, agirlik: number): boolean {
  const makro = toplam.protein + toplam.karbonhidrat + toplam.yag
  // Etiketlerdeki yuvarlama için küçük bir pay bırakılır.
  return (toplam.kalori * 100) / agirlik > 910 || (makro * 100) / agirlik > 102
}

export function tarifiDenetle(
  taslak: TarifTaslagi,
): { veri: TarifVerisi } | { hatalar: TarifHatalari } {
  const hatalar: TarifHatalari = {}

  const ad = taslak.ad.trim()
  if (!ad) hatalar.ad = 'Tarifin adını yaz.'
  if (taslak.malzemeler.length === 0) hatalar.malzemeler = 'En az bir malzeme ekle.'

  const porsiyonSayisi = sayiOku(taslak.porsiyonSayisi)
  if (!porsiyonSayisi) hatalar.porsiyonSayisi = "0'dan büyük bir sayı yaz. Örneğin 4"
  else if (porsiyonSayisi > EN_COK_PORSIYON) {
    hatalar.porsiyonSayisi = `En çok ${EN_COK_PORSIYON} olabilir.`
  }

  const agirlikVar = taslak.pismisAgirlik.trim() !== ''
  const pismisAgirlik = sayiOku(taslak.pismisAgirlik)
  if (agirlikVar) {
    if (!pismisAgirlik) hatalar.pismisAgirlik = "0'dan büyük bir sayı yaz veya boş bırak."
    else if (pismisAgirlik > EN_COK_AGIRLIK) {
      hatalar.pismisAgirlik = `En çok ${EN_COK_AGIRLIK} g olabilir.`
    } else if (agirlikImkansiz(malzemeToplami(taslak.malzemeler), pismisAgirlik)) {
      hatalar.pismisAgirlik = 'Bu malzemeler için çok az. Yemeğin tamamının ağırlığını yaz.'
    }
  }

  if (Object.keys(hatalar).length > 0) return { hatalar }
  return {
    veri: {
      ad,
      malzemeler: taslak.malzemeler,
      porsiyonSayisi: porsiyonSayisi!,
      pismisAgirlik: agirlikVar ? pismisAgirlik : null,
    },
  }
}

/** Yazarken gösterilen bir porsiyonun değerleri; hesaplanamıyorsa null. */
export function porsiyonOnizlemesi(taslak: TarifTaslagi): BesinDegerleri | null {
  const porsiyonSayisi = sayiOku(taslak.porsiyonSayisi)
  if (!porsiyonSayisi || taslak.malzemeler.length === 0) return null
  return degerleriBol(malzemeToplami(taslak.malzemeler), porsiyonSayisi)
}
