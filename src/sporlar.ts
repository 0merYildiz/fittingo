import { kaloriGoster, sayiYaz } from './metin'
import type { Olcu, SporTuru, SporVerisi } from './veritabani'

/** Her ölçünün formdaki adı ve sınırı. */
export const OLCULER: Record<Olcu, { ad: string; enCok: number; ondalikli?: boolean }> = {
  km: { ad: 'Mesafe (km)', enCok: 1000, ondalikli: true },
  metre: { ad: 'Mesafe (metre)', enCok: 100_000 },
  tirmanis: { ad: 'Tırmanış (metre)', enCok: 10_000 },
  atlama: { ad: 'Atlama sayısı', enCok: 100_000 },
  biz: { ad: 'Biz', enCok: 199 },
  onlar: { ad: 'Onlar', enCok: 199 },
  sayi: { ad: 'Sayım', enCok: 199 },
  ribaunt: { ad: 'Ribaundum', enCok: 199 },
  asist: { ad: 'Asistim', enCok: 199 },
  blok: { ad: 'Bloğum', enCok: 199 },
  as: { ad: 'Asım', enCok: 199 },
  raunt: { ad: 'Raunt', enCok: 199 },
}

export interface Spor {
  ad: string
  /** Skorlu sporda iki tarafın adı ve skorun neyi saydığı */
  skor?: { biz: string; onlar: string; birim?: string }
  /** Klavyeyle yazılan, isteğe bağlı ölçüler. İlki kartta büyük yazılır. */
  yazilan: Olcu[]
  /** Artı ve eksiyle sayılanlar */
  sayilan: Olcu[]
  /** İsteğe bağlı çeşitler; kayda yazıldığı gibi girer. */
  cesitler: string[]
  hiz?: 'saatte' | 'yuzMetre' | 'besYuzMetre' | 'dakikada'
}

// Yeni spor buraya, SporTuru'na, ikonuna, çizimine ve rengine eklenir.
export const SPORLAR: Record<SporTuru, Spor> = {
  yuzme: {
    ad: 'Yüzme',
    yazilan: ['metre'],
    sayilan: [],
    cesitler: ['Serbest', 'Kurbağa', 'Sırt', 'Kelebek', 'Karışık'],
    hiz: 'yuzMetre',
  },
  bisiklet: {
    ad: 'Bisiklet',
    yazilan: ['km', 'tirmanis'],
    sayilan: [],
    cesitler: ['Yol', 'Dağ', 'Sabit'],
    hiz: 'saatte',
  },
  basketbol: {
    ad: 'Basketbol',
    skor: { biz: 'Biz', onlar: 'Onlar' },
    yazilan: [],
    sayilan: ['sayi', 'ribaunt', 'asist'],
    cesitler: [],
  },
  voleybol: {
    ad: 'Voleybol',
    skor: { biz: 'Biz', onlar: 'Onlar', birim: 'set' },
    yazilan: [],
    sayilan: ['sayi', 'blok'],
    cesitler: ['Salon', 'Plaj'],
  },
  tenis: {
    ad: 'Tenis',
    skor: { biz: 'Ben', onlar: 'Rakip', birim: 'set' },
    yazilan: [],
    sayilan: ['as'],
    cesitler: ['Tekler', 'Çiftler'],
  },
  doga: {
    ad: 'Doğa yürüyüşü',
    yazilan: ['km', 'tirmanis'],
    sayilan: [],
    cesitler: [],
  },
  ip: {
    ad: 'İp atlama',
    yazilan: ['atlama'],
    sayilan: [],
    cesitler: [],
    hiz: 'dakikada',
  },
  boks: {
    ad: 'Boks',
    yazilan: [],
    sayilan: ['raunt'],
    cesitler: ['Teknik', 'Torba', 'Maç'],
  },
  yoga: {
    ad: 'Yoga',
    yazilan: [],
    sayilan: [],
    cesitler: ['Yoga', 'Pilates', 'Esneme'],
  },
  kurek: {
    ad: 'Kürek',
    yazilan: ['metre'],
    sayilan: [],
    cesitler: ['Makine', 'Su'],
    hiz: 'besYuzMetre',
  },
}

export const sporMu = (tur: string): tur is SporTuru => Object.hasOwn(SPORLAR, tur)

/** "4:33" gibi; saniye yuvarlanınca 60 olursa dakikaya geçer. */
export function dakikaSaniye(sure: number): string {
  const saniye = Math.round(sure)
  return `${Math.floor(saniye / 60)}:${String(saniye % 60).padStart(2, '0')}`
}

export const HIZ_BIRIMLERI = {
  saatte: 'km/sa',
  yuzMetre: '/100 m',
  besYuzMetre: '/500 m',
  dakikada: 'atlama/dk',
}

/** Süre ve mesafeden hesaplanan hız veya tempo. Mesafe girilmediyse undefined. */
export function sporHizi({ tur, sure, olculer }: SporVerisi): string | undefined {
  const { hiz } = SPORLAR[tur]
  if (!hiz || !sure) return undefined
  const { km, metre, atlama } = olculer
  if (hiz === 'saatte') return km ? sayiYaz(Math.round((km / sure) * 36_000) / 10) : undefined
  if (hiz === 'dakikada') return atlama ? kaloriGoster((atlama / sure) * 60) : undefined
  return metre ? dakikaSaniye((sure / metre) * (hiz === 'yuzMetre' ? 100 : 500)) : undefined
}

/** Kartta görünen hâli: "14 sayı", "350 m tırmanış" */
export function olcuYazisi(olcu: Olcu, sayi: number): string {
  if (olcu === 'km') return `${sayiYaz(sayi)} km`
  if (olcu === 'metre') return `${kaloriGoster(sayi)} m`
  if (olcu === 'tirmanis') return `${kaloriGoster(sayi)} m tırmanış`
  return `${kaloriGoster(sayi)} ${olcu === 'sayi' ? 'sayı' : olcu}`
}
