import { degerleriTopla } from './hesap'
import { sadelestir } from './metin'
import type { Hedef, OgunKaydi } from './veritabani'

export const KALORI_ACIGI = 'Kalori açığı'

/** Kalori hedefi açığı zaten içerir; toplam, hedefin bu oranları arasında kalmalı. */
const EN_AZ_ORAN = 0.85
const EN_COK_ORAN = 1.05

/** Elle yazılsa da aynı hedeftir. */
export const kaloriAcigiMi = (metin: string) => sadelestir(metin) === sadelestir(KALORI_ACIGI)

export type AcikSonucu =
  | { durum: 'kayitsiz' | 'hedefsiz' }
  | { durum: 'aralikta' | 'disinda'; toplam: number; enAz: number; enCok: number }

/** Günün öğünlerini kalori hedefiyle karşılaştırır. Yakılan kalori hesaba katılmaz. */
export function acigiDegerlendir(
  kayitlar: Pick<OgunKaydi, 'toplam'>[],
  hedef: Pick<Hedef, 'kalori'> | null,
): AcikSonucu {
  if (!hedef) return { durum: 'hedefsiz' }
  if (kayitlar.length === 0) return { durum: 'kayitsiz' }
  // Ekranda görünen tam sayılar karşılaştırılır; yazan aralıkla sonuç çelişmesin.
  const toplam = Math.round(degerleriTopla(kayitlar.map((kayit) => kayit.toplam)).kalori)
  const enAz = Math.round(hedef.kalori * EN_AZ_ORAN)
  const enCok = Math.round(hedef.kalori * EN_COK_ORAN)
  return { durum: toplam >= enAz && toplam <= enCok ? 'aralikta' : 'disinda', toplam, enAz, enCok }
}
