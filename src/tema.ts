import { useLayoutEffect, useState, useSyncExternalStore } from 'react'

export type Tema = 'otomatik' | 'acik' | 'koyu'

/** index.html, ekran çizilmeden önce aynı ayarı okur; ad değişirse orada da değişmeli. */
export const TEMA_ANAHTARI = 'fittingo-tema'

/** Saklanan yazıyı temaya çevirir. Yoksa veya bozuksa telefonun ayarı izlenir. */
export function temaOku(yazi: string | null): Tema {
  return yazi === 'acik' || yazi === 'koyu' ? yazi : 'otomatik'
}

export function koyuMu(tema: Tema, telefonKoyu: boolean): boolean {
  return tema === 'otomatik' ? telefonKoyu : tema === 'koyu'
}

type Depo = Pick<Storage, 'getItem' | 'setItem'>

export function kayitliTema(depo: () => Depo = () => localStorage): Tema {
  try {
    return temaOku(depo().getItem(TEMA_ANAHTARI))
  } catch {
    return 'otomatik'
  }
}

export function temayiSakla(tema: Tema, depo: () => Depo = () => localStorage): void {
  try {
    depo().setItem(TEMA_ANAHTARI, tema)
  } catch {
    // Saklanamazsa seçim uygulama kapanana kadar geçerlidir.
  }
}

const KOYU_SORGUSU = '(prefers-color-scheme: dark)'

function telefonuIzle(degisti: () => void) {
  const sorgu = matchMedia(KOYU_SORGUSU)
  sorgu.addEventListener('change', degisti)
  return () => sorgu.removeEventListener('change', degisti)
}

/** Temayı sayfaya uygular. `ustRenk`: ekranın en üstündeki zeminin stil.css'teki adı. */
export function useTema(ustRenk: '--alan' | '--zemin') {
  const [tema, setTema] = useState(() => kayitliTema())
  const telefonKoyu = useSyncExternalStore(telefonuIzle, () => matchMedia(KOYU_SORGUSU).matches)
  const koyu = koyuMu(tema, telefonKoyu)

  useLayoutEffect(() => {
    const sayfa = document.documentElement
    sayfa.dataset.tema = koyu ? 'koyu' : 'acik'
    // Telefonun saat ve pil satırı, ekranın en üstündeki renkle birleşsin.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(sayfa).getPropertyValue(ustRenk).trim())
  }, [koyu, ustRenk])

  return {
    tema,
    temaSec: (yeni: Tema) => {
      setTema(yeni)
      temayiSakla(yeni)
    },
  }
}
