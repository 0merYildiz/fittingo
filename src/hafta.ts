import { AKTIVITE_ADLARI } from './aktivite'
import { gunEkle, gunOku, gunTarihi, gunYaz, haftaGunuSirasi } from './gun'
import { degerleriTopla } from './hesap'
import { kaloriGoster } from './metin'
import type { Aktivite, AktiviteTuru, Antrenman, Hedef, OgunKaydi } from './veritabani'

/** Verilen günün haftası, pazartesiden pazara. */
export function haftaninGunleri(gun: string): string[] {
  const pazartesi = gunEkle(gun, -haftaGunuSirasi(gun))
  return [0, 1, 2, 3, 4, 5, 6].map((fark) => gunEkle(pazartesi, fark))
}

/** Verilen günün ayı, birinden son gününe. */
export function ayinGunleri(gun: string): string[] {
  const tarih = gunOku(gun)
  // Sonraki ayın sıfırıncı günü, bu ayın son günüdür.
  const uzunluk = new Date(tarih.getFullYear(), tarih.getMonth() + 1, 0).getDate()
  return Array.from({ length: uzunluk }, (_, i) => gunEkle(`${gun.slice(0, 7)}-01`, i))
}

/** "Aralık"; başka bir yılda "Aralık 2025" */
export function ayYazisi(gun: string, bugun: string): string {
  const ay = gunOku(gun).toLocaleDateString('tr-TR', { month: 'long' })
  return gun.slice(0, 4) === bugun.slice(0, 4) ? ay : `${ay} ${gun.slice(0, 4)}`
}

/** "19–25 Ekim", "28 Aralık – 3 Ocak"; başka bir yılda biten haftada yıl da yazar. */
export function haftaYazisi(gunler: string[], bugun: string): string {
  const ilk = gunler[0]!
  const son = gunler[6]!
  const ay = (gun: string) => gunOku(gun).toLocaleDateString('tr-TR', { month: 'long' })
  const sayi = (gun: string) => gunOku(gun).getDate()
  const bas = ilk.slice(0, 7) === son.slice(0, 7) ? `${sayi(ilk)}–` : `${sayi(ilk)} ${ay(ilk)} – `
  // Yılbaşı haftasının iki ucu ayrı yıldadır; biri bu yılsa yıl gerekmez.
  const buYil = [ilk, son].some((gun) => gun.slice(0, 4) === bugun.slice(0, 4))
  return `${bas}${sayi(son)} ${ay(son)}${buYil ? '' : ` ${son.slice(0, 4)}`}`
}

/** Takvimde görünen günlerin, haftanın veya ayın, kayıtları */
export interface TakvimKayitlari {
  aktiviteler: Aktivite[]
  antrenmanlar: Antrenman[]
  ogunKayitlari: OgunKaydi[]
  hedefler: Hedef[]
}

/** Karttaki sıra: aktivite eklendiği, ağırlık antrenmanı başladığı ana göre. */
export type GunKaydi =
  | { tur: AktiviteTuru; zaman: number; aktivite: Aktivite }
  | { tur: 'antrenman'; zaman: number; antrenman: Antrenman }

export interface GunOzeti {
  gun: string
  kayitlar: GunKaydi[]
  /** Yenen eksi hedef, kcal. null: öğün girilmemiş veya o gün geçerli hedef yok */
  kaloriFarki: number | null
}

export function gunuOzetle(gun: string, kayitlar: TakvimKayitlari): GunOzeti {
  const { aktiviteler, antrenmanlar, ogunKayitlari, hedefler } = kayitlar
  const ogunler = ogunKayitlari.filter((kayit) => kayit.gun === gun)
  let hedef: Hedef | undefined
  for (const aday of hedefler) {
    if (aday.baslangic <= gun && (!hedef || aday.baslangic > hedef.baslangic)) hedef = aday
  }
  const yenen = degerleriTopla(ogunler.map(({ toplam }) => toplam)).kalori
  return {
    gun,
    kayitlar: [
      ...aktiviteler
        .filter((aktivite) => aktivite.gun === gun)
        .map((aktivite) => ({ tur: aktivite.tur, zaman: aktivite.eklenme, aktivite })),
      ...antrenmanlar
        .filter(({ baslangic, bitis }) => bitis !== null && gunYaz(new Date(baslangic)) === gun)
        .map((antrenman) => ({
          tur: 'antrenman' as const,
          zaman: antrenman.baslangic,
          antrenman,
        })),
    ].sort((a, b) => a.zaman - b.zaman),
    kaloriFarki: ogunler.length > 0 && hedef ? Math.round(yenen - hedef.kalori) : null,
  }
}

function kayitAdi(kayit: GunKaydi): string {
  if (kayit.tur === 'antrenman') return kayit.antrenman.ad
  return kayit.aktivite.tur === 'ozel' ? kayit.aktivite.ad : AKTIVITE_ADLARI[kayit.tur]
}

export const kayitIkonu = (kayit: GunKaydi) =>
  kayit.tur === 'antrenman' ? (kayit.antrenman.tur ?? 'antrenman') : kayit.tur

/** Ekran okuyucu için: "24 Aralık Perşembe, Koşu, hedefe göre −200 kcal" */
export function gunEtiketi({ gun, kayitlar, kaloriFarki }: GunOzeti, bugun: string): string {
  return [
    gunTarihi(gun, bugun),
    ...kayitlar.map(kayitAdi),
    ...(kaloriFarki === null ? [] : [`hedefe göre ${farkYazisi(kaloriFarki)} kcal`]),
  ].join(', ')
}

export interface TakvimToplami {
  aktivite: number
  dinlenme: number
}

export function gunleriTopla(gunler: GunOzeti[]): TakvimToplami {
  const turler = gunler.flatMap(({ kayitlar }) => kayitlar.map(({ tur }) => tur))
  const dinlenme = turler.filter((tur) => tur === 'dinlenme').length
  return { aktivite: turler.length - dinlenme, dinlenme }
}

/** "+200", "−1.250" veya "0" */
export function farkYazisi(fark: number): string {
  const sayi = kaloriGoster(Math.abs(fark))
  return fark > 0 ? `+${sayi}` : fark < 0 ? `−${sayi}` : sayi
}

/** Güne en çok iki ikon sığar; fazlası sayıyla yazılır. */
export function sigdir<T>(liste: T[]): { gorunen: T[]; kalan: number } {
  return liste.length <= 2 ? { gorunen: liste, kalan: 0 } : { gorunen: liste.slice(0, 1), kalan: liste.length - 1 }
}
