import { sayiOku, sayiYaz } from './metin'
import type { Antrenman, AntrenmanHareketi, Hareket, HareketTuru, SetKaydi } from './veritabani'

// Buradaki işlevler antrenmanı değiştirmez, değişmiş yeni hâlini verir.

export interface SetTaslagi {
  agirlik: string
  tekrar: string
}

export function setTaslagiOlustur(set: SetKaydi | undefined): SetTaslagi {
  if (!set) return { agirlik: '', tekrar: '' }
  return { agirlik: set.agirlik === null ? '' : sayiYaz(set.agirlik), tekrar: sayiYaz(set.tekrar) }
}

const EN_COK_AGIRLIK = 1000
const EN_COK_TEKRAR = 1000

export function setiDenetle(
  taslak: SetTaslagi,
  tur: HareketTuru,
): { set: Pick<SetKaydi, 'agirlik' | 'tekrar'> } | { alan: keyof SetTaslagi; hata: string } {
  const agirlik = tur === 'vucut' ? null : sayiOku(taslak.agirlik)
  if (tur === 'agirlikli') {
    if (!agirlik) return { alan: 'agirlik', hata: "Ağırlığı 0'dan büyük yaz. Örneğin 22,5" }
    if (agirlik > EN_COK_AGIRLIK) {
      return { alan: 'agirlik', hata: `Ağırlık en çok ${EN_COK_AGIRLIK} kg olabilir.` }
    }
  }
  const tekrar = sayiOku(taslak.tekrar)
  if (!tekrar || !Number.isInteger(tekrar) || tekrar > EN_COK_TEKRAR) {
    return { alan: 'tekrar', hata: 'Tekrarı tam sayı olarak yaz. Örneğin 8' }
  }
  return { set: { agirlik, tekrar } }
}

/** "60 kg × 8" veya "12 tekrar" */
export function setYazisi({ agirlik, tekrar }: SetKaydi): string {
  return agirlik === null ? `${tekrar} tekrar` : `${sayiYaz(agirlik)} kg × ${tekrar}`
}

/** Birden çok set: "60 kg × 8 · 62,5 kg × 6" veya "12, 10, 9 tekrar". Satır, setin ortasından bölünmez. */
export function setlerYazisi(setler: SetKaydi[]): string {
  return setler.every(({ agirlik }) => agirlik === null)
    ? `${setler.map(({ tekrar }) => tekrar).join(', ')} tekrar`
    : setler.map((set) => setYazisi(set).replaceAll(' ', '\u00a0')).join(' · ')
}

/**
 * Hareketin, verilen antrenmandan önceki son bitmiş antrenmandaki setleri.
 * Eski bir antrenman açılırsa ondan sonrakilere bakılmaz.
 */
export function gecenSefer(
  hareketId: string,
  antrenman: Antrenman,
  antrenmanlar: Antrenman[],
): Pick<Antrenman, 'gun' | 'baslangic'> & { setler: SetKaydi[] } | undefined {
  let son: ReturnType<typeof gecenSefer>
  for (const { id, gun, baslangic, bitis, hareketler } of antrenmanlar) {
    if (id === antrenman.id || bitis === null || baslangic >= antrenman.baslangic) continue
    if (son && son.baslangic >= baslangic) continue
    const setler = hareketler.find((hareket) => hareket.hareketId === hareketId)?.setler
    if (setler?.length) son = { gun, baslangic, setler }
  }
  return son
}

export const setSayisi = ({ hareketler }: Antrenman): number =>
  hareketler.reduce((toplam, { setler }) => toplam + setler.length, 0)

/** Hareketin o anki adını ve türünü kopyalar; sonradan değişse de kayıt aynı kalır. */
export function hareketKopyala({ id, ad, tur }: Hareket): AntrenmanHareketi {
  return { hareketId: id, ad, tur, hedef: '', setler: [] }
}

export function hareketleriEkle(antrenman: Antrenman, yeniler: Hareket[]): Antrenman {
  const varOlan = new Set(antrenman.hareketler.map(({ hareketId }) => hareketId))
  const eklenecek = yeniler.filter(({ id }) => !varOlan.has(id)).map(hareketKopyala)
  return { ...antrenman, hareketler: [...antrenman.hareketler, ...eklenecek] }
}

export function hareketiCikar(antrenman: Antrenman, hareketId: string): Antrenman {
  const hareketler = antrenman.hareketler.filter((hareket) => hareket.hareketId !== hareketId)
  return { ...antrenman, hareketler }
}

function setleriDegistir(
  antrenman: Antrenman,
  hareketId: string,
  degistir: (setler: SetKaydi[]) => SetKaydi[],
): Antrenman {
  const hareketler = antrenman.hareketler.map((hareket) =>
    hareket.hareketId === hareketId ? { ...hareket, setler: degistir(hareket.setler) } : hareket,
  )
  return { ...antrenman, hareketler }
}

export function setEkle(antrenman: Antrenman, hareketId: string, set: SetKaydi): Antrenman {
  return setleriDegistir(antrenman, hareketId, (setler) => [...setler, set])
}

export function setDuzelt(
  antrenman: Antrenman,
  hareketId: string,
  sira: number,
  yeni: Pick<SetKaydi, 'agirlik' | 'tekrar'>,
): Antrenman {
  return setleriDegistir(antrenman, hareketId, (setler) =>
    setler.map((set, i) => (i === sira ? { ...set, ...yeni } : set)),
  )
}

/** Bitmiş antrenmanda seti kalmayan hareket de kayıttan çıkar. */
export function setSil(antrenman: Antrenman, hareketId: string, sira: number): Antrenman {
  const yeni = setleriDegistir(antrenman, hareketId, (setler) => setler.filter((_, i) => i !== sira))
  return antrenman.bitis === null ? yeni : setsizleriCikar(yeni)
}

function setsizleriCikar(antrenman: Antrenman): Antrenman {
  return { ...antrenman, hareketler: antrenman.hareketler.filter(({ setler }) => setler.length > 0) }
}

const BIR_SAAT = 60 * 60 * 1000

/**
 * Antrenmanı bitirir, set girilmeyen hareketleri çıkarır. Bitirmek unutulmuşsa
 * (son setin üstünden bir saat geçmişse) bitiş, son setin zamanı sayılır.
 */
export function antrenmaniBitir(antrenman: Antrenman, simdi: number): Antrenman {
  const zamanlar = antrenman.hareketler.flatMap(({ setler }) => setler.map(({ zaman }) => zaman))
  const sonSet = Math.max(antrenman.baslangic, ...zamanlar)
  const bitis = simdi - sonSet > BIR_SAAT ? sonSet : simdi
  // Telefonun saati geri alınmışsa bile bitiş, başlangıçtan önce olamaz.
  return { ...setsizleriCikar(antrenman), bitis: Math.max(bitis, antrenman.baslangic) }
}

/** "52 dk" veya "1 sa 5 dk" */
export function sureYazisi(milisaniye: number): string {
  const dakika = Math.max(1, Math.round(milisaniye / 60_000))
  const saat = Math.floor(dakika / 60)
  if (saat === 0) return `${dakika} dk`
  return dakika % 60 === 0 ? `${saat} sa` : `${saat} sa ${dakika % 60} dk`
}
