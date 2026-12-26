import { TUR_ADLARI } from './antrenman'
import { aramayaUyar } from './metin'
import type { Hareket } from './veritabani'

interface Ozellikler {
  hareketler: Hareket[]
  arama: string
  sec: (hareket: Hareket) => void
  /** Verilirse satırlar işaretlenebilir; işaretli hareketlerin id'leri. */
  secililer?: string[]
  bosYazisi?: string
}

/** Aramaya uyan hareketler. Hareketler bölümünde ve şablon hazırlarken kullanılır. */
export function HareketListesi({
  hareketler,
  arama,
  sec,
  secililer,
  bosYazisi = 'Henüz hareket yok. İlkini aşağıdan ekle.',
}: Ozellikler) {
  if (hareketler.length === 0) return <p className="soluk">{bosYazisi}</p>
  const uyanlar = hareketler.filter((hareket) => aramayaUyar(hareket.ad, arama))
  if (uyanlar.length === 0) return <p className="soluk">Bu aramaya uyan hareket yok.</p>
  return (
    <ul>
      {uyanlar.map((hareket) => {
        const secili = secililer?.includes(hareket.id)
        return (
          <li key={hareket.id}>
            <button
              type="button"
              className="hareket"
              aria-pressed={secili}
              onClick={() => sec(hareket)}
            >
              <span>
                <span className="besin-adi">{hareket.ad}</span>
                <span className="soluk">{TUR_ADLARI[hareket.tur]}</span>
              </span>
              {secili && (
                <span className="isaret" aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
