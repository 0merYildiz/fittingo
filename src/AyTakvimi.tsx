import type { CSSProperties } from 'react'
import { gunOku, haftaGunuSirasi } from './gun'
import { gunEtiketi, kayitIkonu } from './hafta'
import type { TakvimOzellikleri } from './HaftaSeridi'
import { Ikon } from './Ikon'

const HAFTA_GUNLERI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

/** Ayın günleri: her günde ilk sporun ikonu, birden çoksa köşede sayısı */
export function AyTakvimi({ gunler, secili, bugun, sec }: TakvimOzellikleri) {
  return (
    <div
      className="ay-takvimi"
      style={{ '--ilk-sutun': haftaGunuSirasi(gunler[0]!.gun) + 1 } as CSSProperties}
    >
      {HAFTA_GUNLERI.map((ad) => (
        <span key={ad} className="ay-basligi" aria-hidden="true">
          {ad}
        </span>
      ))}
      {gunler.map((ozet) => {
        const { gun, kayitlar } = ozet
        const ilk = kayitlar[0]
        return (
          <button
            key={gun}
            type="button"
            className="ay-gunu"
            aria-pressed={gun === secili}
            aria-current={gun === bugun ? 'date' : undefined}
            aria-label={gunEtiketi(ozet, bugun)}
            disabled={gun > bugun}
            onClick={() => sec(gun)}
          >
            <strong>{gunOku(gun).getDate()}</strong>
            {ilk && (
              <span className={`gun-ikonu akt-${ilk.tur}`}>
                <Ikon ad={kayitIkonu(ilk)} boyut={18} />
                {kayitlar.length > 1 && <span className="gun-sayisi">{kayitlar.length}</span>}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
