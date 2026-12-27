import { sureYazisi } from './antrenmanKaydi'
import { sayiOku, sayiYaz } from './metin'
import { dakikaSaniye, HIZ_BIRIMLERI, OLCULER, olcuYazisi, SPORLAR, sporHizi, sporMu } from './sporlar'
import type { Aktivite, AktiviteTuru, AktiviteVerisi, Olcu, SporTuru, SporVerisi } from './veritabani'

export const AKTIVITE_ADLARI: Record<AktiviteTuru, string> = {
  kosu: 'Koşu',
  saha: 'Halı saha',
  yuruyus: 'Yürüyüş',
  yuzme: SPORLAR.yuzme.ad,
  bisiklet: SPORLAR.bisiklet.ad,
  basketbol: SPORLAR.basketbol.ad,
  voleybol: SPORLAR.voleybol.ad,
  tenis: SPORLAR.tenis.ad,
  doga: SPORLAR.doga.ad,
  ip: SPORLAR.ip.ad,
  boks: SPORLAR.boks.ad,
  yoga: SPORLAR.yoga.ad,
  kurek: SPORLAR.kurek.ad,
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
  /** sporlar.ts'teki sporların klavyeyle yazılan ölçüleri */
  yazilar: Partial<Record<Olcu, string>>
  /** ve artı, eksiyle sayılanları, skor dahil */
  sayilar: Partial<Record<Olcu, number>>
  /** '': seçilmedi */
  cesit: string
  not: string
}

export type AktiviteAlani = 'ad' | 'dakika' | 'saniye' | 'mesafe' | Olcu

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
    yazilar: {},
    sayilar: {},
    cesit: '',
    not: aktivite?.not ?? '',
  }
  if (!aktivite || aktivite.tur === 'dinlenme') return bos
  const dakika = aktivite.sure === null ? '' : String(Math.floor(aktivite.sure / 60))
  if (aktivite.tur === 'saha') {
    const { biz, onlar, gol, asist } = aktivite
    return { ...bos, dakika, biz, onlar, gol, asist }
  }
  if (aktivite.tur === 'ozel') return { ...bos, dakika, ad: aktivite.ad }
  if ('olculer' in aktivite) {
    const { yazilan } = SPORLAR[aktivite.tur]
    const olculer = Object.entries(aktivite.olculer) as [Olcu, number][]
    const yazili = ([olcu]: [Olcu, number]) => yazilan.includes(olcu)
    return {
      ...bos,
      dakika,
      cesit: aktivite.cesit ?? '',
      yazilar: Object.fromEntries(olculer.filter(yazili).map(([o, sayi]) => [o, sayiYaz(sayi)])),
      sayilar: Object.fromEntries(olculer.filter((olcu) => !yazili(olcu))),
    }
  }
  const mesafe = aktivite.mesafe === null ? '' : sayiYaz(aktivite.mesafe)
  if (aktivite.tur === 'yuruyus') return { ...bos, dakika, mesafe }
  return { ...bos, dakika, mesafe, saniye: String(aktivite.sure % 60) }
}

const EN_COK_DAKIKA = 24 * 60
const EN_COK_MESAFE = 500

type Hata = { alan: AktiviteAlani; hata: string }

/** Süreyi saniyeye çevirir. Boş bırakılabiliyorsa ve boşsa null verir. */
function sureyiDenetle(
  taslak: AktiviteTaslagi,
  saniyeli: boolean,
  bosOlabilir: boolean,
): { sure: number | null } | Hata {
  if (bosOlabilir && !taslak.dakika.trim()) return { sure: null }
  const dakika = sayiOku(taslak.dakika.trim() || '0')
  const saniye = saniyeli ? sayiOku(taslak.saniye.trim() || '0') : 0
  if (saniye === null || !Number.isInteger(saniye) || saniye > 59) {
    return { alan: 'saniye', hata: '0 ile 59 arası bir tam sayı yaz.' }
  }
  if (dakika === null || !Number.isInteger(dakika) || dakika + saniye === 0) {
    return { alan: 'dakika', hata: 'Süreyi dakika olarak, tam sayı yaz. Örneğin 30' }
  }
  const sure = dakika * 60 + saniye
  if (sure > EN_COK_DAKIKA * 60) return { alan: 'dakika', hata: 'Süre en çok 24 saat olabilir.' }
  return { sure }
}

function sporuDenetle(tur: SporTuru, taslak: AktiviteTaslagi): { veri: AktiviteVerisi } | Hata {
  const { skor, yazilan, sayilan } = SPORLAR[tur]
  const olculer: SporVerisi['olculer'] = {}
  if (skor) {
    olculer.biz = taslak.sayilar.biz ?? 0
    olculer.onlar = taslak.sayilar.onlar ?? 0
  }
  for (const olcu of sayilan) {
    const sayi = taslak.sayilar[olcu]
    if (sayi) olculer[olcu] = sayi
  }
  for (const olcu of yazilan) {
    const yazi = taslak.yazilar[olcu]?.trim()
    if (!yazi) continue
    const sayi = sayiOku(yazi)
    const { enCok, ondalikli } = OLCULER[olcu]
    if (!sayi || (!ondalikli && !Number.isInteger(sayi))) {
      return { alan: olcu, hata: `0'dan büyük bir ${ondalikli ? '' : 'tam '}sayı yaz veya boş bırak.` }
    }
    if (sayi > enCok) return { alan: olcu, hata: `En çok ${sayiYaz(enCok)} olabilir.` }
    olculer[olcu] = sayi
  }
  const sonuc = sureyiDenetle(taslak, false, !!skor)
  if ('hata' in sonuc) return sonuc
  const cesit = taslak.cesit || null
  return { veri: { tur, sure: sonuc.sure, olculer, cesit, not: taslak.not.trim() } }
}

export function aktiviteyiDenetle(
  tur: AktiviteTuru,
  taslak: AktiviteTaslagi,
): { veri: AktiviteVerisi } | Hata {
  const not = taslak.not.trim()
  if (tur === 'dinlenme') return { veri: { tur, not } }
  if (sporMu(tur)) return sporuDenetle(tur, taslak)

  const ad = taslak.ad.trim()
  if (tur === 'ozel' && !ad) return { alan: 'ad', hata: 'Aktivitenin adını yaz. Örneğin paten' }

  let mesafe: number | null = null
  if (tur === 'kosu' || (tur === 'yuruyus' && taslak.mesafe.trim())) {
    mesafe = sayiOku(taslak.mesafe)
    if (!mesafe) return { alan: 'mesafe', hata: "Mesafeyi 0'dan büyük yaz. Örneğin 5,2" }
    if (mesafe > EN_COK_MESAFE) {
      return { alan: 'mesafe', hata: `Mesafe en çok ${EN_COK_MESAFE} km olabilir.` }
    }
  }

  const sonuc = sureyiDenetle(taslak, tur === 'kosu', tur === 'saha')
  if ('hata' in sonuc) return sonuc
  const { sure } = sonuc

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
  return dakikaSaniye(sure / mesafe)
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

/** Karttaki büyük sayı veya skor ve altındaki satır */
export function aktiviteOzeti(aktivite: AktiviteVerisi): {
  buyuk?: { sayi: string; birim: string }
  skor?: { taraf: string; sayi: number }[]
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
      const skor = [
        { taraf: 'Biz', sayi: aktivite.biz },
        { taraf: 'Onlar', sayi: aktivite.onlar },
      ]
      return {
        skor,
        ayrinti: aktivite.sure === null ? ayrinti : `${ayrinti}, ${sure(aktivite.sure)}`,
      }
    }
    case 'yuruyus':
      return aktivite.mesafe === null
        ? { buyuk: { sayi: sure(aktivite.sure), birim: '' }, ayrinti: '' }
        : { buyuk: km(aktivite.mesafe), ayrinti: sure(aktivite.sure) }
    case 'dinlenme':
      return { ayrinti: '' }
    case 'ozel':
      return { buyuk: { sayi: sure(aktivite.sure), birim: '' }, ayrinti: '' }
    default:
      return sporOzeti(aktivite, aktivite.sure === null ? undefined : sure(aktivite.sure))
  }
}

function sporOzeti(veri: SporVerisi, sure: string | undefined): ReturnType<typeof aktiviteOzeti> {
  const { skor, yazilan, sayilan, hiz } = SPORLAR[veri.tur]
  const girilen = [...yazilan, ...sayilan].flatMap((olcu) =>
    veri.olculer[olcu] === undefined ? [] : [olcuYazisi(olcu, veri.olculer[olcu])],
  )
  const hizSayisi = sporHizi(veri)
  const hizYazisi = hiz && hizSayisi && `${hizSayisi} ${HIZ_BIRIMLERI[hiz]}`
  const birlestir = (...parcalar: (string | null | undefined)[]) => parcalar.filter(Boolean).join(', ')
  if (skor) {
    const ek = skor.birim ? ` (${skor.birim})` : ''
    return {
      skor: [
        { taraf: skor.biz + ek, sayi: veri.olculer.biz ?? 0 },
        { taraf: skor.onlar + ek, sayi: veri.olculer.onlar ?? 0 },
      ],
      ayrinti: birlestir(veri.cesit, ...girilen, sure),
    }
  }
  const [ilk, ...kalan] = girilen
  if (!ilk) return { buyuk: { sayi: sure ?? '', birim: '' }, ayrinti: veri.cesit ?? '' }
  // "1.500 m": sayı büyük, birim küçük
  const bosluk = ilk.indexOf(' ')
  return {
    buyuk: { sayi: ilk.slice(0, bosluk), birim: ilk.slice(bosluk + 1) },
    ayrinti: birlestir(veri.cesit, sure, hizYazisi, ...kalan),
  }
}
