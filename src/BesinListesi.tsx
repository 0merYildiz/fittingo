import { BesinOzeti, TarifOzeti } from './BesinOzeti'
import { BosListe } from './BosListe'
import { favorileriAyir } from './favori'
import { aramayaUyar } from './metin'
import type { Besin, Tarif } from './veritabani'

interface AramaOzellikleri {
  arama: string
  degistir: (yazi: string) => void
  yazi: string
}

export function AramaKutusu({ arama, degistir, yazi }: AramaOzellikleri) {
  return (
    <input
      type="search"
      aria-label={yazi}
      placeholder={yazi}
      value={arama}
      onChange={(olay) => degistir(olay.target.value)}
      autoComplete="off"
      autoCorrect="off"
      enterKeyHint="search"
    />
  )
}

interface Ozellikler<T> {
  /** undefined: kayıtlar henüz okunmadı */
  liste: T[] | undefined
  arama: string
  sec: (kayit: T) => void
  /** Verilirse her satırda yıldız düğmesi olur. */
  favoriDegistir?: (kayit: T) => void
  /** Favoriler ayrı bir bölümde, en üstte görünür. */
  favorilerUstte?: boolean
  bosYazisi?: string
}

/** Aramaya uyan besinler ve tarifler. Besinler sekmesinde ve öğüne eklerken kullanılır. */
export function BesinListesi<T extends Besin | Tarif>({
  liste,
  arama,
  sec,
  favoriDegistir,
  favorilerUstte,
  bosYazisi = 'Henüz besin yok. İlkini aşağıdan ekle.',
}: Ozellikler<T>) {
  if (!liste) return null
  if (liste.length === 0) return <BosListe ikon="besinler" yazi={bosYazisi} />

  const satirlar = (kayitlar: T[]) => (
    <ul>
      {kayitlar.map((kayit) => (
        <li key={kayit.id} className="besin-satiri">
          <button type="button" className="besin" onClick={() => sec(kayit)}>
            <span className="besin-adi">
              {kayit.ad}
              {favorilerUstte && 'malzemeler' in kayit && <span className="etiket">Tarif</span>}
            </span>
            {'malzemeler' in kayit ? <TarifOzeti tarif={kayit} /> : <BesinOzeti besin={kayit} />}
          </button>
          {favoriDegistir && (
            <button
              type="button"
              className="yildiz"
              aria-label={`${kayit.ad}, favori`}
              aria-pressed={kayit.favori}
              onClick={() => favoriDegistir(kayit)}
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

  const uyanlar = liste.filter((kayit) => aramayaUyar(kayit.ad, arama))
  if (uyanlar.length === 0) return <p className="soluk">Bu aramaya uyan kayıt yok.</p>

  const { favoriler, digerleri } = favorileriAyir(liste, arama)
  if (!favorilerUstte || favoriler.length === 0) return satirlar(uyanlar)
  return (
    <>
      <h2 className="liste-basligi">Favoriler</h2>
      {satirlar(favoriler)}
      {digerleri.length > 0 && (
        <>
          <h2 className="liste-basligi">Diğerleri</h2>
          {satirlar(digerleri)}
        </>
      )}
    </>
  )
}
