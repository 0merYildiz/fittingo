import { ANTRENMAN_TURLERI } from './antrenman'
import { sadelestir } from './metin'
import type { AntrenmanTuru, Hareket, HareketTuru, Sablon } from './veritabani'

export interface ProgramHareketi {
  ad: string
  tur: HareketTuru
  hedef: string
  /** Aynı adlı hareket zaten varsa onun id'si; geçmişi bölünmesin diye yenisi açılmaz. */
  id: string | null
}

export interface ProgramSablonu {
  ad: string
  tur: AntrenmanTuru | null
  not: string
  hareketler: ProgramHareketi[]
}

/** "Omuz  Press" ile "omuz press" aynı addır. */
export const adAnahtari = (ad: string) => sadelestir(ad.trim().replace(/\s+/g, ' '))

const EN_UZUN_AD = 80
const EN_UZUN_HEDEF = 200

/**
 * Yapıştırılan programı okur, hiçbir şey kaydetmez.
 *
 *   # Şablonun adı
 *   Tür: İtiş
 *   - Omuz press | 3 × 10, yavaş
 *   - Şınav | 3 × 15 | vücut
 *   Başka her satır şablonun notudur.
 */
export function programiOku(
  metin: string,
  hareketler: Hareket[],
  sablonlar: Sablon[],
): { program: ProgramSablonu[] } | { hata: string } {
  const program: ProgramSablonu[] = []
  const mevcut = new Map(hareketler.map((hareket) => [adAnahtari(hareket.ad), hareket]))
  const sablonAdlari = new Set(sablonlar.map(({ ad }) => adAnahtari(ad)))
  const yeniTurler = new Map<string, HareketTuru>()

  for (const [i, ham] of metin.split(/\r?\n/).entries()) {
    const satir = ham.trim().replace(/\s+/g, ' ')
    if (!satir) continue
    const hata = (yazi: string) => ({ hata: `${i + 1}. satır: ${yazi}` })

    if (satir.startsWith('#')) {
      const ad = satir.replace(/^#+\s*/, '')
      if (!ad || ad.length > EN_UZUN_AD) return hata('Şablonun adı boş veya çok uzun.')
      if (sablonAdlari.has(adAnahtari(ad))) return hata(`"${ad}" adlı şablon zaten var.`)
      sablonAdlari.add(adAnahtari(ad))
      program.push({ ad, tur: null, not: '', hareketler: [] })
      continue
    }

    const sablon = program.at(-1)
    if (!sablon) return hata('Önce "# Şablon adı" satırı olmalı.')

    const tur = /^tür\s*:\s*(.+)$/i.exec(satir)
    if (tur) {
      const bulunan = Object.entries(ANTRENMAN_TURLERI).find(
        ([, ad]) => adAnahtari(ad) === adAnahtari(tur[1]!),
      )
      if (!bulunan) {
        return hata(`Tür şunlardan biri olmalı: ${Object.values(ANTRENMAN_TURLERI).join(', ')}.`)
      }
      sablon.tur = bulunan[0] as AntrenmanTuru
      continue
    }

    if (!/^[-•–]\s/.test(satir)) {
      sablon.not += sablon.not ? `\n${satir}` : satir
      continue
    }

    const [ad = '', hedef = '', isaret = '', ...fazla] = satir
      .slice(1)
      .split('|')
      .map((parca) => parca.trim())
    if (!ad || ad.length > EN_UZUN_AD) return hata('Hareketin adı boş veya çok uzun.')
    if (hedef.length > EN_UZUN_HEDEF) return hata('Hareketin hedefi çok uzun.')
    if (fazla.length > 0 || (isaret && adAnahtari(isaret) !== 'vucut')) {
      return hata('Hareketin üçüncü bölümüne yalnızca "vücut" yazılabilir.')
    }
    const anahtar = adAnahtari(ad)
    if (sablon.hareketler.some((hareket) => adAnahtari(hareket.ad) === anahtar)) {
      return hata(`"${ad}" bu şablonda iki kez var.`)
    }
    const eski = mevcut.get(anahtar)
    const hareketTuru = eski?.tur ?? yeniTurler.get(anahtar) ?? (isaret ? 'vucut' : 'agirlikli')
    yeniTurler.set(anahtar, hareketTuru)
    sablon.hareketler.push({ ad: eski?.ad ?? ad, tur: hareketTuru, hedef, id: eski?.id ?? null })
  }

  if (program.length === 0) return { hata: 'Programı buraya yapıştır.' }
  const bos = program.find((sablon) => sablon.hareketler.length === 0)
  if (bos) return { hata: `"${bos.ad}" şablonunda hareket yok.` }
  return { program }
}

/** "2 şablon, 24 yeni hareket. 2 hareket zaten vardı, onlar kullanılacak." */
export function programOzeti(program: ProgramSablonu[]): string {
  const hepsi = program.flatMap(({ hareketler }) => hareketler)
  const say = (liste: ProgramHareketi[]) => new Set(liste.map(({ ad }) => adAnahtari(ad))).size
  const yeni = say(hepsi.filter(({ id }) => id === null))
  const eski = say(hepsi.filter(({ id }) => id !== null))
  return (
    `${program.length} şablon, ${yeni} yeni hareket eklenecek.` +
    (eski > 0 ? ` ${eski} hareket zaten vardı, geçmişiyle birlikte o kullanılacak.` : '')
  )
}
