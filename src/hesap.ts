import { sayiOku } from './metin'
import type {
  Besin,
  BesinDegerleri,
  BesinKopyasi,
  Birim,
  Kopya,
  Miktar,
  OgunKaydiVerisi,
  OgunTuru,
  TarifKopyasi,
} from './veritabani'

// Buradaki hiçbir hesap yuvarlama yapmaz; sayılar yalnızca ekranda yuvarlanır.

export function tarifKopyasiMi(kopya: Kopya): kopya is TarifKopyasi {
  return 'porsiyonDegerleri' in kopya
}

interface Olculer {
  /** null: gram veya mililitreyle girilemez */
  birim: Birim | null
  /** miktar: bir porsiyonun gramı veya mililitresi; bilinmiyorsa null */
  porsiyon: { ad: string; miktar: number | null } | null
}

/** Besinin veya tarifin hangi ölçülerle girilebildiği. */
export function olculer(kopya: Kopya): Olculer {
  if (!tarifKopyasiMi(kopya)) return kopya
  return {
    birim: kopya.porsiyonAgirligi === null ? null : 'g',
    porsiyon: { ad: 'porsiyon', miktar: kopya.porsiyonAgirligi },
  }
}

/** Her değer için: değer × pay ÷ payda */
function oranla(degerler: BesinDegerleri, pay: number, payda: number): BesinDegerleri {
  const hesapla = (deger: number) => (deger * pay) / payda
  return {
    kalori: hesapla(degerler.kalori),
    protein: hesapla(degerler.protein),
    karbonhidrat: hesapla(degerler.karbonhidrat),
    yag: hesapla(degerler.yag),
  }
}

export function degerleriBol(degerler: BesinDegerleri, bolen: number): BesinDegerleri {
  return oranla(degerler, 1, bolen)
}

/**
 * Yenen miktarın kalorisi ve makroları.
 * Besin: 100 birimdeki değer × miktar ÷ 100
 * Tarif: bir porsiyonun değeri × porsiyon, gramla ise × gram ÷ bir porsiyonun gramı
 */
export function miktarinDegerleri(kopya: Kopya, { tur, sayi }: Miktar): BesinDegerleri {
  if (tarifKopyasiMi(kopya)) {
    if (tur === 'porsiyon') return oranla(kopya.porsiyonDegerleri, sayi, 1)
    if (kopya.porsiyonAgirligi === null) throw new Error('Tarifin pişmiş ağırlığı yok')
    return oranla(kopya.porsiyonDegerleri, sayi, kopya.porsiyonAgirligi)
  }
  const birim = tur === 'porsiyon' ? sayi * (kopya.porsiyon?.miktar ?? 0) : sayi
  return oranla(kopya.degerler, birim, 100)
}

export function degerleriTopla(liste: BesinDegerleri[]): BesinDegerleri {
  const toplam = { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0 }
  for (const degerler of liste) {
    toplam.kalori += degerler.kalori
    toplam.protein += degerler.protein
    toplam.karbonhidrat += degerler.karbonhidrat
    toplam.yag += degerler.yag
  }
  return toplam
}

/** Besinin o anki kopyası. Değerleri eksik besin öğüne eklenemez, null döner. */
export function besinKopyala({ ad, birim, degerler, porsiyon }: Besin): BesinKopyasi | null {
  if (!degerler) return null
  return { ad, birim, degerler: { ...degerler }, porsiyon: porsiyon && { ...porsiyon } }
}

export function ogunKaydiOlustur(
  gun: string,
  ogun: OgunTuru,
  besinId: string,
  kopya: Kopya,
  miktar: Miktar,
): OgunKaydiVerisi {
  return { gun, ogun, besinId, kopya, miktar, toplam: miktarinDegerleri(kopya, miktar) }
}

const EN_COK_MIKTAR = 5000
// Ağırlığı bilinmeyen tarifler için
const EN_COK_PORSIYON = 50

export function miktariDenetle(
  yazi: string,
  tur: Miktar['tur'],
  kopya: Kopya,
): { miktar: Miktar } | { hata: string } {
  const sayi = sayiOku(yazi)
  if (!yazi.trim()) return { hata: 'Miktarı yaz.' }
  if (!sayi) return { hata: "0'dan büyük bir sayı yaz. Örneğin 1,5" }
  const { birim, porsiyon } = olculer(kopya)
  if (birim) {
    const birimMiktari = tur === 'porsiyon' ? sayi * (porsiyon?.miktar ?? 0) : sayi
    if (birimMiktari > EN_COK_MIKTAR) return { hata: `En çok ${EN_COK_MIKTAR} ${birim} olabilir.` }
  } else if (tur === 'birim') {
    return { hata: 'Bu tarif yalnızca porsiyonla eklenebilir.' }
  } else if (sayi > EN_COK_PORSIYON) {
    return { hata: `En çok ${EN_COK_PORSIYON} porsiyon olabilir.` }
  }
  return { miktar: { tur, sayi } }
}
