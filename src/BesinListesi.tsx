import { BesinOzeti } from './BesinOzeti'
import { favorileriAyir } from './favori'
import { aramayaUyar } from './metin'
import type { Besin } from './veritabani'

export function AramaKutusu({ arama, degistir }: { arama: string; degistir: (yazi: string) => void }) {
  return (
    <input
      type="search"
      aria-label="Besin ara"
      placeholder="Besin ara"
      value={arama}
      onChange={(olay) => degistir(olay.target.value)}
      autoComplete="off"
      autoCorrect="off"
      enterKeyHint="search"
    />
  )
}

interface Ozellikler {
  /** undefined: kayıtlar henüz okunmadı */
  besinler: Besin[] | undefined
  arama: string
  sec: (besin: Besin) => void
  /** Verilirse her satırda yıldız düğmesi olur. */
  favoriDegistir?: (besin: Besin) => void
  /** Favoriler ayrı bir bölümde, en üstte görünür. */
  favorilerUstte?: boolean
}

/** Aramaya uyan besinler. Besinler sekmesinde ve öğüne eklerken kullanılır. */
export function BesinListesi({ besinler, arama, sec, favoriDegistir, favorilerUstte }: Ozellikler) {
  if (!besinler) return null
  if (besinler.length === 0) return <p className="soluk">Henüz besin yok. İlkini aşağıdan ekle.</p>

  const satirlar = (liste: Besin[]) => (
    <ul>
      {liste.map((besin) => (
        <li key={besin.id} className="besin-satiri">
          <button type="button" className="besin" onClick={() => sec(besin)}>
            <span className="besin-adi">{besin.ad}</span>
            <BesinOzeti besin={besin} />
          </button>
          {favoriDegistir && (
            <button
              type="button"
              className="yildiz"
              aria-label={`${besin.ad}, favori`}
              aria-pressed={besin.favori}
              onClick={() => favoriDegistir(besin)}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
              </svg>
            </button>
          )}
        </li>
      ))}
    </ul>
  )

  const uyanlar = besinler.filter((besin) => aramayaUyar(besin.ad, arama))
  if (uyanlar.length === 0) return <p className="soluk">Bu aramaya uyan besin yok.</p>

  const { favoriler, digerleri } = favorileriAyir(besinler, arama)
  if (!favorilerUstte || favoriler.length === 0) return satirlar(uyanlar)
  return (
    <>
      <h2 className="liste-basligi">Favoriler</h2>
      {satirlar(favoriler)}
      {digerleri.length > 0 && (
        <>
          <h2 className="liste-basligi">Diğer besinler</h2>
          {satirlar(digerleri)}
        </>
      )}
    </>
  )
}
