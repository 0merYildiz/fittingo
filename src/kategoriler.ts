import type { Kategori } from '../araclar/besinler/besinler'
import type { IkonAdi } from './Ikon'
import type { Besin } from './veritabani'

/** Besinler ekranındaki bir kutu ve onun sayfası. */
export interface Raf {
  ad: string
  ikon: IkonAdi
  /** stil.css'teki rengin adı */
  renk: string
}

// Kutular ekranda bu sırayla durur. Adlar kutuya sığsın diye kısadır.
const RAFLAR: Record<Kategori, Raf> = {
  'Türk yemekleri': { ad: 'Türk yemekleri', ikon: 'yemek', renk: '--kat-yemek' },
  'Süt, yoğurt, peynir': { ad: 'Süt, peynir', ikon: 'sut', renk: '--kat-sut' },
  'Et ve tavuk': { ad: 'Et, tavuk', ikon: 'et', renk: '--kat-et' },
  Sebzeler: { ad: 'Sebzeler', ikon: 'sebze', renk: '--kat-sebze' },
  Meyveler: { ad: 'Meyveler', ikon: 'ara', renk: '--kat-meyve' },
  'Ekmek, tahıl, makarna': { ad: 'Ekmek, tahıl', ikon: 'ekmek', renk: '--kat-ekmek' },
  Baklagiller: { ad: 'Baklagiller', ikon: 'bakla', renk: '--kat-bakla' },
  Yumurta: { ad: 'Yumurta', ikon: 'yumurta', renk: '--kat-yumurta' },
  'Balık ve deniz ürünleri': { ad: 'Balık', ikon: 'balik', renk: '--kat-balik' },
  'Kuruyemiş ve tohumlar': { ad: 'Kuruyemiş', ikon: 'yemis', renk: '--kat-yemis' },
  'Yağlar ve soslar': { ad: 'Yağlar, soslar', ikon: 'yag', renk: '--kat-yag' },
  'Tatlı ve atıştırmalıklar': { ad: 'Tatlılar', ikon: 'tatli', renk: '--kat-tatli' },
  İçecekler: { ad: 'İçecekler', ikon: 'icecek', renk: '--kat-icecek' },
}

const kategoriMi = (kategori: string | null): kategori is Kategori =>
  kategori !== null && Object.hasOwn(RAFLAR, kategori)

/** null: kategorisi olmayan besinler, "Eklediklerim" */
export type RafKimligi = Kategori | 'favoriler' | null

export function rafBilgisi(kimlik: RafKimligi): Raf {
  if (kimlik === 'favoriler') return { ad: 'Favoriler', ikon: 'yildiz', renk: '--alan' }
  if (kimlik === null) return { ad: 'Eklediklerim', ikon: 'besinler', renk: '--alan' }
  return RAFLAR[kimlik]
}

export function raftakiler(besinler: Besin[], kimlik: RafKimligi): Besin[] {
  return besinler.filter((besin) =>
    kimlik === 'favoriler'
      ? besin.favori
      : (kategoriMi(besin.kategori) ? besin.kategori : null) === kimlik,
  )
}

/** İçinde besin olan raflar; favoriler ayrı gösterilir. */
export function doluRaflar(besinler: Besin[]) {
  return [...(Object.keys(RAFLAR) as Kategori[]), null]
    .map((kimlik) => ({ kimlik, sayi: raftakiler(besinler, kimlik).length }))
    .filter(({ sayi }) => sayi > 0)
}
