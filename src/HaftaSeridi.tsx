import { gunOku } from './gun'
import { farkYazisi, gunEtiketi, kayitIkonu, sigdir, type GunOzeti } from './hafta'
import { Ikon } from './Ikon'

export interface TakvimOzellikleri {
  /** Kayıtlar okunana kadar günlerin içi boştur. */
  gunler: GunOzeti[]
  secili: string
  bugun: string
  sec: (gun: string) => void
}

/** Haftanın yedi günü: yapılan sporların ikonları ve altta kalori farkı */
export function HaftaSeridi({ gunler, secili, bugun, sec }: TakvimOzellikleri) {
  return (
    <div className="hafta-seridi">
      {gunler.map((ozet) => {
        const { gun, kayitlar, kaloriFarki } = ozet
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
            aria-label={gunEtiketi(ozet, bugun)}
            disabled={gun > bugun}
            onClick={() => sec(gun)}
          >
            <span>{tarih.toLocaleDateString('tr-TR', { weekday: 'short' })}</span>
            <strong>{tarih.getDate()}</strong>
            {gorunen.map((kayit, i) => (
              <span key={i} className={`gun-ikonu akt-${kayit.tur}`}>
                <Ikon ad={kayitIkonu(kayit)} boyut={22} />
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
