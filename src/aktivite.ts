import { sureYazisi } from './antrenmanKaydi'
import { sayiOku, sayiYaz } from './metin'
import type { Aktivite, AktiviteTuru, AktiviteVerisi } from './veritabani'

export const AKTIVITE_ADLARI: Record<AktiviteTuru, string> = {
  kosu: 'Koşu',
  saha: 'Halı saha',
  yuruyus: 'Yürüyüş',
  dinlenme: 'Dinlenme',
  ozel: 'Özel',
}

export const AKTIVITE_TURLERI = Object.keys(AKTIVITE_ADLARI) as AktiviteTuru[]

/** Formdaki yazılar. Skor ve sayılar artı ve eksiyle değiştiği için baştan sayıdır. */
export interface AktiviteTaslagi {
  ad: string
  dakika: string
  saniye: string
  mesafe: string
  biz: number
  onlar: number
  gol: number
  asist: number
  not: string
}

export type AktiviteAlani = 'ad' | 'dakika' | 'saniye' | 'mesafe'

export function aktiviteTaslagiOlustur(aktivite: Aktivite | null): AktiviteTaslagi {
  const bos = {
    ad: '',
    dakika: '',
    saniye: '',
    mesafe: '',
    biz: 0,
    onlar: 0,
    gol: 0,
    asist: 0,
    not: aktivite?.not ?? '',
  }
  if (!aktivite || aktivite.tur === 'dinlenme') return bos
  const dakika = aktivite.sure === null ? '' : String(Math.floor(aktivite.sure / 60))
  if (aktivite.tur === 'saha') {
    const { biz, onlar, gol, asist } = aktivite
    return { ...bos, dakika, biz, onlar, gol, asist }
  }
  if (aktivite.tur === 'ozel') return { ...bos, dakika, ad: aktivite.ad }
  const mesafe = aktivite.mesafe === null ? '' : sayiYaz(aktivite.mesafe)
  if (aktivite.tur === 'yuruyus') return { ...bos, dakika, mesafe }
  return { ...bos, dakika, mesafe, saniye: String(aktivite.sure % 60) }
}

const EN_COK_DAKIKA = 24 * 60
const EN_COK_MESAFE = 500

type Hata = { alan: AktiviteAlani; hata: string }

export function aktiviteyiDenetle(
  tur: AktiviteTuru,
  taslak: AktiviteTaslagi,
): { veri: AktiviteVerisi } | Hata {
  const not = taslak.not.trim()
  if (tur === 'dinlenme') return { veri: { tur, not } }

  const ad = taslak.ad.trim()
  if (tur === 'ozel' && !ad) return { alan: 'ad', hata: 'Aktivitenin adını yaz. Örneğin yüzme' }

  let mesafe: number | null = null
  if (tur === 'kosu' || (tur === 'yuruyus' && taslak.mesafe.trim())) {
    mesafe = sayiOku(taslak.mesafe)
    if (!mesafe) return { alan: 'mesafe', hata: "Mesafeyi 0'dan büyük yaz. Örneğin 5,2" }
    if (mesafe > EN_COK_MESAFE) {
      return { alan: 'mesafe', hata: `Mesafe en çok ${EN_COK_MESAFE} km olabilir.` }
    }
  }

  let sure: number | null = null
  const sureYazildi = taslak.dakika.trim() || (tur === 'kosu' && taslak.saniye.trim())
  if (tur !== 'saha' || sureYazildi) {
    const dakika = sayiOku(taslak.dakika.trim() || '0')
    const saniye = tur === 'kosu' ? sayiOku(taslak.saniye.trim() || '0') : 0
    if (saniye === null || !Number.isInteger(saniye) || saniye > 59) {
      return { alan: 'saniye', hata: '0 ile 59 arası bir tam sayı yaz.' }
    }
    if (dakika === null || !Number.isInteger(dakika) || dakika + saniye === 0) {
      return { alan: 'dakika', hata: 'Süreyi dakika olarak, tam sayı yaz. Örneğin 30' }
    }
    sure = dakika * 60 + saniye
    if (sure > EN_COK_DAKIKA * 60) return { alan: 'dakika', hata: 'Süre en çok 24 saat olabilir.' }
  }

  if (tur === 'saha') {
    const { biz, onlar, gol, asist } = taslak
    return { veri: { tur, biz, onlar, gol, asist, sure, not } }
  }
  if (tur === 'ozel') return { veri: { tur, ad, sure: sure!, not } }
  if (tur === 'yuruyus') return { veri: { tur, sure: sure!, mesafe, not } }
  return { veri: { tur, sure: sure!, mesafe: mesafe!, not } }
}

/** Bir kilometrenin süresi, örneğin "6:00". Süre saniye, mesafe km. */
export function tempoYazisi(sure: number, mesafe: number): string {
  const saniye = Math.round(sure / mesafe)
  return `${Math.floor(saniye / 60)}:${String(saniye % 60).padStart(2, '0')}`
}

/** "31:12" veya bir saati geçince "1:05:12" */
export function kosuSuresi(sure: number): string {
  const ikiHane = (sayi: number) => String(sayi).padStart(2, '0')
  const saat = Math.floor(sure / 3600)
  const dakika = Math.floor((sure % 3600) / 60)
  const saniye = ikiHane(sure % 60)
  return saat ? `${saat}:${ikiHane(dakika)}:${saniye}` : `${dakika}:${saniye}`
}

export const aktiviteAdi = (aktivite: AktiviteVerisi): string =>
  aktivite.tur === 'ozel' ? aktivite.ad : AKTIVITE_ADLARI[aktivite.tur]

/** Karttaki büyük sayı ve altındaki satır. Halı sahanın skoru kartta ayrıca çizilir. */
export function aktiviteOzeti(aktivite: AktiviteVerisi): {
  buyuk?: { sayi: string; birim: string }
  ayrinti: string
} {
  const sure = (saniye: number) => sureYazisi(saniye * 1000)
  const km = (mesafe: number) => ({ sayi: sayiYaz(mesafe), birim: 'km' })
  switch (aktivite.tur) {
    case 'kosu':
      return {
        buyuk: km(aktivite.mesafe),
        ayrinti: `${kosuSuresi(aktivite.sure)}, tempo ${tempoYazisi(aktivite.sure, aktivite.mesafe)} dk/km`,
      }
    case 'saha': {
      const ayrinti = `${aktivite.gol} gol, ${aktivite.asist} asist`
      return { ayrinti: aktivite.sure === null ? ayrinti : `${ayrinti}, ${sure(aktivite.sure)}` }
    }
    case 'yuruyus':
      return aktivite.mesafe === null
        ? { buyuk: { sayi: sure(aktivite.sure), birim: '' }, ayrinti: '' }
        : { buyuk: km(aktivite.mesafe), ayrinti: sure(aktivite.sure) }
    case 'dinlenme':
      return { ayrinti: '' }
    case 'ozel':
      return { buyuk: { sayi: sure(aktivite.sure), birim: '' }, ayrinti: '' }
  }
}
