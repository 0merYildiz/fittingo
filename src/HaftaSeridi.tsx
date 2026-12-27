import { AKTIVITE_ADLARI } from './aktivite'
import { gunOku, gunTarihi } from './gun'
import { farkYazisi, sigdir, type GunKaydi } from './hafta'
import { Ikon } from './Ikon'

function kayitAdi(kayit: GunKaydi): string {
  if (kayit.tur === 'antrenman') return kayit.antrenman.ad
  return kayit.aktivite.tur === 'ozel' ? kayit.aktivite.ad : AKTIVITE_ADLARI[kayit.tur]
}

interface Ozellikler {
  /** Kayıtlar okunana kadar günlerin içi boştur. */
  gunler: { gun: string; kayitlar: GunKaydi[]; kaloriFarki: number | null }[]
  secili: string
  bugun: string
  sec: (gun: string) => void
}

/** Haftanın yedi günü: yapılan sporların ikonları ve altta kalori farkı */
export function HaftaSeridi({ gunler, secili, bugun, sec }: Ozellikler) {
  return (
    <div className="hafta-seridi">
      {gunler.map(({ gun, kayitlar, kaloriFarki }) => {
        const { gorunen, kalan } = sigdir(kayitlar)
        const tarih = gunOku(gun)
        const fark = kaloriFarki === null ? '' : farkYazisi(kaloriFarki)
        return (
          <button
            key={gun}
            type="button"
            className="serit-gunu"
            aria-pressed={gun === secili}
            aria-current={gun === bugun ? 'date' : undefined}
            aria-label={[
              gunTarihi(gun, bugun),
              ...kayitlar.map(kayitAdi),
              fark && `hedefe göre ${fark} kcal`,
            ]
              .filter(Boolean)
              .join(', ')}
            disabled={gun > bugun}
            onClick={() => sec(gun)}
          >
            <span>{tarih.toLocaleDateString('tr-TR', { weekday: 'short' })}</span>
            <strong>{tarih.getDate()}</strong>
            {gorunen.map((kayit, i) => (
              <span key={i} className={`gun-ikonu akt-${kayit.tur}`}>
                <Ikon ad={kayit.tur} boyut={22} />
              </span>
            ))}
            {kalan > 0 && <span className="gun-ikonu">+{kalan}</span>}
            {gun > bugun && <span className="gun-ikonu gelecek" />}
            <span className="gun-farki">{fark}</span>
          </button>
        )
      })}
    </div>
  )
}
