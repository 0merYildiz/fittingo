import { TarifOzeti } from './BesinOzeti'
import { BosListe } from './BosListe'
import { favorileriAyir } from './favori'
import { Ikon } from './Ikon'
import { BardakAciklamasi, KucukBardak } from './KucukBardak'
import { aramayaUyar, kaloriGoster, sayiGoster } from './metin'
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

function BesinSatiri({ besin, sec }: { besin: Besin; sec: () => void }) {
  const { degerler, birim, porsiyon } = besin
  return (
    <button type="button" className="besin bardakli" onClick={sec}>
      <KucukBardak degerler={degerler} />
      <span className="besin-bilgisi">
        <span className="besin-adi">{besin.ad}</span>
        {degerler ? (
          <>
            <span className="soluk makro-satiri">
              <span>P {sayiGoster(degerler.protein)}</span>
              <span>K {sayiGoster(degerler.karbonhidrat)}</span>
              <span>Y {sayiGoster(degerler.yag)}</span>
            </span>
            {porsiyon && (
              <span className="soluk">
                1 {porsiyon.ad}: {kaloriGoster((degerler.kalori * porsiyon.miktar) / 100)} kcal
              </span>
            )}
          </>
        ) : (
          <span className="eksik">Değerleri eksik, tamamlamak için dokun</span>
        )}
      </span>
      {degerler && (
        <span className="besin-kalorisi">
          <strong>{kaloriGoster(degerler.kalori)}</strong> kcal
          {birim === 'ml' && <span>100 ml</span>}
          {besin.tahmini && <span className="etiket">tahmini</span>}
        </span>
      )}
    </button>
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
          {'malzemeler' in kayit ? (
            <button type="button" className="besin" onClick={() => sec(kayit)}>
              <span className="besin-adi">
                {kayit.ad}
                {favorilerUstte && <span className="etiket">Tarif</span>}
              </span>
              <TarifOzeti tarif={kayit} />
            </button>
          ) : (
            <BesinSatiri besin={kayit} sec={() => sec(kayit)} />
          )}
          {favoriDegistir && (
            <button
              type="button"
              className="yildiz"
              aria-label={`${kayit.ad}, favori`}
              aria-pressed={kayit.favori}
              onClick={() => favoriDegistir(kayit)}
            >
              <Ikon ad="yildiz" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )

  const uyanlar = liste.filter((kayit) => aramayaUyar(kayit.ad, arama))
  if (uyanlar.length === 0) return <p className="soluk">Bu aramaya uyan kayıt yok.</p>

  const { favoriler, digerleri } = favorileriAyir(liste, arama)
  const aciklama = uyanlar.some((kayit) => !('malzemeler' in kayit)) && <BardakAciklamasi />
  if (!favorilerUstte || favoriler.length === 0) {
    return (
      <>
        {aciklama}
        {satirlar(uyanlar)}
      </>
    )
  }
  return (
    <>
      {aciklama}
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
