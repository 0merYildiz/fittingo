import { sayiOku } from './metin'
import type { Besin, BesinDegerleri, BesinKopyasi, Miktar, OgunKaydiVerisi, OgunTuru } from './veritabani'

// Buradaki hiçbir hesap yuvarlama yapmaz; sayılar yalnızca ekranda yuvarlanır.

/** Girilen miktarın gram veya mililitre karşılığı. */
function birimMiktari({ porsiyon }: BesinKopyasi, { tur, sayi }: Miktar): number {
  return tur === 'porsiyon' ? sayi * (porsiyon?.miktar ?? 0) : sayi
}

/** Yenen miktarın kalorisi ve makroları: 100 birimdeki değer × miktar ÷ 100 */
export function miktarinDegerleri(besin: BesinKopyasi, miktar: Miktar): BesinDegerleri {
  const birim = birimMiktari(besin, miktar)
  const hesapla = (deger: number) => (deger * birim) / 100
  return {
    kalori: hesapla(besin.degerler.kalori),
    protein: hesapla(besin.degerler.protein),
    karbonhidrat: hesapla(besin.degerler.karbonhidrat),
    yag: hesapla(besin.degerler.yag),
  }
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
  kopya: BesinKopyasi,
  miktar: Miktar,
): OgunKaydiVerisi {
  return { gun, ogun, besinId, kopya, miktar, toplam: miktarinDegerleri(kopya, miktar) }
}

const EN_COK_MIKTAR = 5000

export function miktariDenetle(
  yazi: string,
  tur: Miktar['tur'],
  besin: BesinKopyasi,
): { miktar: Miktar } | { hata: string } {
  const sayi = sayiOku(yazi)
  if (!yazi.trim()) return { hata: 'Ne kadar yediğini yaz.' }
  if (!sayi) return { hata: "0'dan büyük bir sayı yaz. Örneğin 1,5" }
  const miktar: Miktar = { tur, sayi }
  if (birimMiktari(besin, miktar) > EN_COK_MIKTAR) {
    return { hata: `En çok ${EN_COK_MIKTAR} ${besin.birim} olabilir.` }
  }
  return { miktar }
}
