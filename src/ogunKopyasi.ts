import { gunEkle, gunTarihi } from './gun'
import { miktarinDegerleri, ogunKaydiOlustur } from './hesap'
import type { Miktar, OgunKaydi, OgunKaydiVerisi, OgunTuru } from './veritabani'

export const OGUNLER: { tur: OgunTuru; ad: string }[] = [
  { tur: 'kahvalti', ad: 'Kahvaltı' },
  { tur: 'ogle', ad: 'Öğle' },
  { tur: 'aksam', ad: 'Akşam' },
  { tur: 'ara', ad: 'Ara öğün' },
]

/** Kopyanın ekleneceği yer */
export interface OgunYeri {
  gun: string
  ogun: OgunTuru
}

export interface KopyalanacakGun {
  gun: string
  kayitlar: OgunKaydi[]
}

/** O öğünün kaydedildiği son günler, en yenisi başta. Kopyanın ekleneceği öğünün kendisi çıkmaz. */
export function kopyalanacakGunler(
  butunKayitlar: OgunKaydi[],
  ogun: OgunTuru,
  hedef: OgunYeri,
  bugun: string,
  enCok = 14,
): KopyalanacakGun[] {
  const gunler = new Map<string, OgunKaydi[]>()
  for (const kayit of butunKayitlar) {
    const kendisi = kayit.gun === hedef.gun && ogun === hedef.ogun
    if (kayit.ogun !== ogun || kayit.gun > bugun || kendisi) continue
    const gunun = gunler.get(kayit.gun)
    if (gunun) gunun.push(kayit)
    else gunler.set(kayit.gun, [kayit])
  }
  return [...gunler]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, enCok)
    .map(([gun, kayitlar]) => ({ gun, kayitlar: kayitlar.sort((a, b) => a.eklenme - b.eklenme) }))
}

export const miktariDegistir = (kayit: OgunKaydi, miktar: Miktar): OgunKaydi => ({
  ...kayit,
  miktar,
  toplam: miktarinDegerleri(kayit.kopya, miktar),
})

/** Eski kayıttaki besin değerleri aynen gelir; besinin bugünkü hâline bakılmaz. */
export const kopyaKayitlari = ({ gun, ogun }: OgunYeri, kayitlar: OgunKaydi[]): OgunKaydiVerisi[] =>
  kayitlar.map(({ besinId, kopya, miktar }) => ogunKaydiOlustur(gun, ogun, besinId, kopya, miktar))

/** "Bugün", "Dün" veya "24 Aralık Perşembe" */
export function kisaGunAdi(gun: string, bugun: string): string {
  if (gun === bugun) return 'Bugün'
  return gun === gunEkle(bugun, -1) ? 'Dün' : gunTarihi(gun, bugun)
}
