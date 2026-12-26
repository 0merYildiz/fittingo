import { besinKatmanlari, MAKROLAR } from './besinBardagi'
import type { BesinDegerleri } from './veritabani'

const UST = 3
const ALT = 53
/** Bardak aşağı doğru daralır; o yükseklikteki kenar boşluğu. */
const kenar = (oran: number) => 7 - 4 * oran
const boy = (oran: number) => ALT - (ALT - UST) * oran

/** Besinin 100 gramı (veya 100 ml'si). Değerler yanında yazdığı için ekran okuyucuya görünmez. */
export function KucukBardak({ degerler }: { degerler: BesinDegerleri | null }) {
  return (
    <svg className="kucuk-bardak" aria-hidden="true" width="44" height="56" viewBox="0 0 44 56">
      <path className="bardak-ici" d="M3 3h38l-4 50H7z" />
      {degerler &&
        besinKatmanlari(degerler).map(({ renk, alt, ust }) => (
          <path
            key={renk}
            style={{ fill: `var(${renk})` }}
            d={`M${kenar(alt)} ${boy(alt)}H${44 - kenar(alt)}L${44 - kenar(ust)} ${boy(ust)}H${kenar(ust)}z`}
          />
        ))}
      <path className="bardak-kenari" d="M3 3h38l-4 50H7z" />
    </svg>
  )
}

/** Bardaktaki renklerin anlamı; bardaklı listelerin üstünde durur. */
export function BardakAciklamasi() {
  return (
    <div className="bardak-aciklamasi">
      <span className="soluk">Bir bardak 100 g</span>
      {MAKROLAR.toReversed().map(({ ad, renk }) => (
        <span key={ad}>
          <i aria-hidden="true" style={{ background: `var(${renk})` }} />
          {ad}
        </span>
      ))}
    </div>
  )
}
