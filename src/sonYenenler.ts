import { besinKopyala, olculer } from './hesap'
import { tarifKopyala } from './tarif'
import type { Besin, Kopya, Miktar, OgunKaydi, Tarif } from './veritabani'

/** Her besinin ve tarifin en son eklenen kaydındaki miktarı; en son eklenen başta. */
export function sonMiktarlar(kayitlar: OgunKaydi[]): Map<string, Miktar> {
  const sonuc = new Map<string, Miktar>()
  for (const { besinId, miktar } of [...kayitlar].sort((a, b) => b.eklenme - a.eklenme)) {
    if (!sonuc.has(besinId)) sonuc.set(besinId, miktar)
  }
  return sonuc
}

/** Besinin porsiyonu sonradan kaldırılmışsa porsiyonla girilmiş eski miktar kullanılamaz. */
export function uygunMiktar(kopya: Kopya, miktar: Miktar | undefined): Miktar | undefined {
  return miktar && olculer(kopya)[miktar.tur] ? miktar : undefined
}

export const kaynagiKopyala = (kaynak: Besin | Tarif): Kopya | null =>
  'malzemeler' in kaynak ? tarifKopyala(kaynak) : besinKopyala(kaynak)

export interface SonYenen<T> {
  kaynak: T
  kopya: Kopya
  miktar: Miktar | undefined
}

/** En son yenen farklı besin ve tarifler, güncel değerleriyle. Silinmiş olanlar atlanır. */
export function sonYenenler<T extends Besin | Tarif>(
  liste: T[],
  miktarlar: Map<string, Miktar>,
  enCok = 8,
): SonYenen<T>[] {
  const kaynaklar = new Map(liste.map((kaynak) => [kaynak.id, kaynak]))
  const sonuc: SonYenen<T>[] = []
  for (const [id, miktar] of miktarlar) {
    if (sonuc.length === enCok) break
    const kaynak = kaynaklar.get(id)
    const kopya = kaynak && kaynagiKopyala(kaynak)
    if (kopya) sonuc.push({ kaynak, kopya, miktar: uygunMiktar(kopya, miktar) })
  }
  return sonuc
}
