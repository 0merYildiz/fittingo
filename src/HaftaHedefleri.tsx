import { Ikon } from './Ikon'
import type { HaftaHedefi } from './veritabani'

/** Bundan çoğu dar ekrana sığmaz; yalnızca sayı yazar. */
const EN_COK_NOKTA = 7

interface Ozellikler {
  hedefler: HaftaHedefi[]
  baslik: string
  isaretle: (id: string) => void
  geriAl: (id: string) => void
}

/** Bugün ekranında haftanın hedefleri; satıra her dokunuş bir kez yapıldığını yazar. */
export function HaftaHedefleri({ hedefler, baslik, isaretle, geriAl }: Ozellikler) {
  return (
    <section className="hafta-hedefleri" aria-label="Haftalık hedefler">
      <h2>{baslik}</h2>
      {hedefler.map(({ id, ad, kez, isaretler }) => (
        <div key={id} className={isaretler.length >= kez ? 'hafta-hedefi tamam' : 'hafta-hedefi'}>
          <button
            type="button"
            aria-label={`${ad}, ${isaretler.length} / ${kez}. Bir kez yapıldı işareti koy`}
            onClick={() => isaretle(id)}
          >
            <strong>{ad}</strong>
            <span className="hafta-sayisi">
              {isaretler.length} / {kez}
            </span>
            {kez <= EN_COK_NOKTA && (
              <span className="noktalar">
                {Array.from({ length: kez }, (_, i) => (
                  <span key={i} className={i < isaretler.length ? 'dolu' : undefined} />
                ))}
              </span>
            )}
          </button>
          {isaretler.length > 0 && (
            <button type="button" aria-label={`${ad}: son işareti geri al`} onClick={() => geriAl(id)}>
              <Ikon ad="geri" boyut={22} />
            </button>
          )}
        </div>
      ))}
    </section>
  )
}
