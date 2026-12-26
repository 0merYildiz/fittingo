import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { BosListe } from './BosListe'
import { Ikon } from './Ikon'
import { doluRaflar, rafBilgisi, raftakiler, type RafKimligi } from './kategoriler'
import type { Besin } from './veritabani'

interface RafOzellikleri {
  besinler: Besin[]
  ac: (kimlik: RafKimligi) => void
  /** Raftan dönünce kutular bırakılan yerde dursun diye ekranda saklanır. */
  kaydirma: RefObject<number>
}

/** Besinler ekranının ilk hâli: favoriler ve kategori kutuları. */
export function BesinRaflari({ besinler, ac, kaydirma }: RafOzellikleri) {
  const alan = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    alan.current!.scrollTop = kaydirma.current
  }, [kaydirma])

  const favoriler = raftakiler(besinler, 'favoriler')
  return (
    <div
      ref={alan}
      className="kaydirilan"
      onScroll={(olay) => {
        // Sekme gizlenince tarayıcı sıfır bildirebilir; o yazılmaz.
        if (olay.currentTarget.offsetParent) kaydirma.current = olay.currentTarget.scrollTop
      }}
    >
      {besinler.length === 0 && (
        <BosListe ikon="besinler" yazi="Henüz besin yok. İlkini aşağıdan ekle." />
      )}
      {favoriler.length > 0 && (
        <button type="button" className="kart favori-rafi" onClick={() => ac('favoriler')}>
          <Ikon ad="yildiz" />
          <span>
            <strong>Favoriler</strong>
            <span className="soluk">{favoriler.map((besin) => besin.ad).join(', ')}</span>
          </span>
        </button>
      )}
      <ul className="raflar">
        {doluRaflar(besinler).map(({ kimlik, sayi }) => {
          const { ad, ikon, renk } = rafBilgisi(kimlik)
          return (
            <li key={ad}>
              <button
                type="button"
                className="raf"
                style={{ background: `var(${renk})` }}
                onClick={() => ac(kimlik)}
              >
                <strong>{ad}</strong>
                <span>{sayi} besin</span>
                <Ikon ad={ikon} boyut={88} />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

interface SayfaOzellikleri {
  kimlik: RafKimligi
  sayi: number
  geri: () => void
  children: ReactNode
}

/** Bir kategorinin kendi sayfası. */
export function RafSayfasi({ kimlik, sayi, geri, children }: SayfaOzellikleri) {
  const baslik = useRef<HTMLHeadingElement>(null)
  // Ekran okuyucu yeni sayfanın adını okusun.
  useLayoutEffect(() => baslik.current!.focus(), [])

  const { ad, ikon, renk } = rafBilgisi(kimlik)
  return (
    <>
      <header className="raf-basligi" style={{ background: `var(${renk})` }}>
        <Ikon ad={ikon} boyut={180} />
        <button type="button" aria-label="Besinlere dön" onClick={geri}>
          <Ikon ad="sol" boyut={26} />
        </button>
        <h1 ref={baslik} tabIndex={-1}>
          {ad}
        </h1>
        <p>{sayi} besin</p>
      </header>
      <div className="kaydirilan raf-ici">{children}</div>
    </>
  )
}
