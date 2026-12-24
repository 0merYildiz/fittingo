import { useEffect, useRef, type ReactNode, type RefObject } from 'react'

interface PencereOzellikleri {
  baslikKimligi: string
  /** Bilgisayarda Esc tuşuna basılınca çağrılır. */
  vazgec: () => void
  ref?: RefObject<HTMLDialogElement | null>
  children: ReactNode
}

/** Tam ekran açılan form penceresi. */
export function Pencere({ baslikKimligi, vazgec, ref, children }: PencereOzellikleri) {
  const kendi = useRef<HTMLDialogElement>(null)
  const pencere = ref ?? kendi

  useEffect(() => {
    if (!pencere.current?.open) pencere.current?.showModal()
  }, [pencere])

  return (
    <dialog
      ref={pencere}
      className="form-penceresi"
      aria-labelledby={baslikKimligi}
      onCancel={(olay) => {
        olay.preventDefault()
        vazgec()
      }}
      // Tarayıcı Esc ile zorla kapatırsa yazılanlar kaybolmasın diye yeniden açılır.
      onClose={() => pencere.current?.showModal()}
    >
      {children}
    </dialog>
  )
}

interface SoruOzellikleri {
  yazi: string
  onayYazisi: string
  mesgul: boolean
  geriDon: () => void
  onayla: () => void
}

/** Silme gibi geri alınamayan işlemlerden önce düğmelerin yerinde çıkan soru. */
export function Soru({ yazi, onayYazisi, mesgul, geriDon, onayla }: SoruOzellikleri) {
  return (
    <div role="alertdialog" aria-label={yazi}>
      <p>{yazi}</p>
      <div className="ikili">
        <button type="button" className="ikincil" onClick={geriDon}>
          Geri dön
        </button>
        <button type="button" className="tehlikeli" disabled={mesgul} onClick={onayla}>
          {onayYazisi}
        </button>
      </div>
    </div>
  )
}
