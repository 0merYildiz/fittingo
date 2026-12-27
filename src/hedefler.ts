import { acigiDegerlendir, kaloriAcigiMi } from './kaloriAcigi'
import { sadelestir, sayiOku } from './metin'
import { suToplami } from './su'
import type { AdimHedefi, GunHedefi, Hedef, OgunKaydi, SuHedefi, SuKaydi } from './veritabani'

// Yalnızca yanlış yazılmış bir rakamı yakalamak için; sağlık önerisi değildir.
const ADIM_SINIRI = { enAz: 500, enCok: 100_000 }

/** Bir günün üç hedefi için gereken kayıtlar */
export interface GununHedefleri {
  adimHedefi: AdimHedefi | null
  suHedefi: SuHedefi | null
  su: SuKaydi[]
  gunHedefi: GunHedefi | null
  /** O günün öğünleri ve kalori hedefi; kalori açığı bunlardan değerlendirilir. */
  kayitlar: OgunKaydi[]
  hedef: Hedef | null
}

/** Hedefi olmayan bölüm tamam sayılmaz. Su içilenden, kalori açığı yenenden hesaplanır. */
export function tamamlananlar(gunun: GununHedefleri) {
  const { adimHedefi, suHedefi, su, gunHedefi, kayitlar, hedef } = gunun
  return {
    adim: adimHedefi !== null && gunHedefi?.adimYapildi === true,
    su: suHedefi !== null && suToplami(su) >= suHedefi.ml,
    degisen: gunHedefi?.kaloriAcigi
      ? gunHedefi.ogunlerTamam && acigiDegerlendir(kayitlar, hedef).durum === 'aralikta'
      : gunHedefi?.yapildi === true,
  }
}

export function adimiOku(yazi: string): { sayi: number } | { hata: string } {
  if (!yazi.trim()) return { hata: 'Adım hedefini yaz.' }
  // "7.500" yedi bin beş yüzdür, yedi buçuk değil.
  const sayi = sayiOku(yazi.replace(/^(\s*\d{1,3})[. ](\d{3}\s*)$/, '$1$2'))
  if (sayi === null || !Number.isInteger(sayi)) return { hata: 'Tam sayı yaz. Örneğin 6500' }
  if (sayi < ADIM_SINIRI.enAz || sayi > ADIM_SINIRI.enCok) {
    return { hata: '500 ile 100.000 arasında olmalı.' }
  }
  return { sayi }
}

/** Daha önce yazılan farklı hedefler; en son kullanılan başta. Kalori açığının kendi düğmesi vardır. */
export function oncekiMetinler(hedefler: GunHedefi[], enCok = 8): string[] {
  const gorulen = new Map<string, string>()
  for (const { metin } of [...hedefler].sort((a, b) => b.gun.localeCompare(a.gun))) {
    const anahtar = sadelestir(metin)
    if (metin && !kaloriAcigiMi(metin) && !gorulen.has(anahtar)) gorulen.set(anahtar, metin)
  }
  return [...gorulen.values()].slice(0, enCok)
}
