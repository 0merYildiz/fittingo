import { sayiOku, sayiYaz } from './metin'
import type { Besin, BesinVerisi, Birim } from './veritabani'

/** Formdaki kutuların o anki yazıları. */
export interface BesinTaslagi {
  ad: string
  birim: Birim
  kalori: string
  protein: string
  karbonhidrat: string
  yag: string
  porsiyonAdi: string
  porsiyonMiktari: string
}

export type Hatalar = Partial<Record<keyof BesinTaslagi, string>>

export function taslakOlustur(besin: Besin | null): BesinTaslagi {
  const yaz = (sayi: number | undefined) => (sayi === undefined ? '' : sayiYaz(sayi))
  return {
    ad: besin?.ad ?? '',
    birim: besin?.birim ?? 'g',
    kalori: yaz(besin?.degerler?.kalori),
    protein: yaz(besin?.degerler?.protein),
    karbonhidrat: yaz(besin?.degerler?.karbonhidrat),
    yag: yaz(besin?.degerler?.yag),
    porsiyonAdi: besin?.porsiyon?.ad ?? '',
    porsiyonMiktari: yaz(besin?.porsiyon?.miktar),
  }
}

/** Düzenlenen besinin kaydedilecek hâli. */
export function besiniDuzenle(besin: Besin, veri: BesinVerisi): Besin {
  const ayni = (alan: keyof BesinVerisi) => JSON.stringify(besin[alan]) === JSON.stringify(veri[alan])
  const degisti = !(ayni('ad') && ayni('birim') && ayni('degerler') && ayni('porsiyon'))
  return {
    ...besin,
    ...veri,
    // Değerini kullanıcı yazdıysa artık bizim tahminimiz değildir.
    tahmini: besin.tahmini && ayni('degerler'),
    duzeltildi: besin.duzeltildi || (besin.kaynakId !== null && degisti),
  }
}

// Saf yağ 100 g'da 900 kcal'dir; daha yükseği olamaz.
const EN_COK_KALORI = 900
const EN_COK_PORSIYON = 5000

/** Yazıları denetler. Hepsi uygunsa kaydedilecek veriyi, değilse kutu kutu hataları verir. */
export function taslagiDenetle(
  taslak: BesinTaslagi,
): { veri: BesinVerisi } | { hatalar: Hatalar } {
  const hatalar: Hatalar = {}
  const { birim } = taslak
  // 100 ml şurup veya bal 100 gramdan ağırdır; makrosu 100 gramı geçebilir.
  const enCokMakro = birim === 'g' ? 100 : 150

  function degerOku(alan: 'kalori' | 'protein' | 'karbonhidrat' | 'yag', enCok: number) {
    const sayi = sayiOku(taslak[alan])
    if (!taslak[alan].trim()) hatalar[alan] = 'Değeri yaz. Hiç yoksa 0 yaz.'
    else if (sayi === null) hatalar[alan] = 'Yalnızca sayı yaz. Örneğin 3,5'
    else if (sayi > enCok) hatalar[alan] = `100 ${birim} için en çok ${enCok} olabilir.`
    return sayi ?? 0
  }

  const ad = taslak.ad.trim()
  if (!ad) hatalar.ad = 'Besinin adını yaz.'

  const degerler = {
    kalori: degerOku('kalori', EN_COK_KALORI),
    protein: degerOku('protein', enCokMakro),
    karbonhidrat: degerOku('karbonhidrat', enCokMakro),
    yag: degerOku('yag', enCokMakro),
  }
  // Etiketlerdeki yuvarlama yüzünden toplam sınırı 1 gram aşabilir.
  const makroToplami = degerler.protein + degerler.karbonhidrat + degerler.yag
  if (!hatalar.protein && !hatalar.karbonhidrat && !hatalar.yag && makroToplami > enCokMakro + 1) {
    hatalar.yag = `Protein, karbonhidrat ve yağ toplamı 100 ${birim} için en çok ${enCokMakro} g olabilir.`
  }

  const porsiyonAdi = taslak.porsiyonAdi.trim()
  const porsiyonMiktari = sayiOku(taslak.porsiyonMiktari)
  const porsiyonVar = porsiyonAdi !== '' || taslak.porsiyonMiktari.trim() !== ''
  if (porsiyonVar) {
    if (!porsiyonAdi) hatalar.porsiyonAdi = 'Porsiyonun adını yaz. Örneğin adet'
    if (!porsiyonMiktari) hatalar.porsiyonMiktari = "0'dan büyük bir sayı yaz."
    else if (porsiyonMiktari > EN_COK_PORSIYON) {
      hatalar.porsiyonMiktari = `En çok ${EN_COK_PORSIYON} ${birim} olabilir.`
    }
  }

  if (Object.keys(hatalar).length > 0) return { hatalar }
  return {
    veri: {
      ad,
      birim,
      degerler,
      porsiyon: porsiyonVar ? { ad: porsiyonAdi, miktar: porsiyonMiktari! } : null,
    },
  }
}
