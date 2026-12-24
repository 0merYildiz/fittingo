import { BesinOzeti } from './BesinOzeti'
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
}

/** Aramaya uyan besinler. Besinler sekmesinde ve öğüne eklerken kullanılır. */
export function BesinListesi({ besinler, arama, sec }: Ozellikler) {
  if (!besinler) return null
  if (besinler.length === 0) return <p className="soluk">Henüz besin yok. İlkini aşağıdan ekle.</p>
  const gorunenler = besinler.filter((besin) => aramayaUyar(besin.ad, arama))
  if (gorunenler.length === 0) return <p className="soluk">Bu aramaya uyan besin yok.</p>
  return (
    <ul>
      {gorunenler.map((besin) => (
        <li key={besin.id}>
          <button type="button" className="besin" onClick={() => sec(besin)}>
            <span className="besin-adi">{besin.ad}</span>
            <BesinOzeti besin={besin} />
          </button>
        </li>
      ))}
    </ul>
  )
}
