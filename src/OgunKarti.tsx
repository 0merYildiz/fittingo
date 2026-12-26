import { useState } from 'react'
import { degerleriTopla } from './hesap'
import { Ikon } from './Ikon'
import { kaloriGoster } from './metin'
import { miktarYazisi } from './MiktarFormu'
import type { OgunKaydi, OgunTuru } from './veritabani'

/** Bir öğünün kartı; dokununca içindeki yiyecekler açılır. */
export function OgunKarti({
  tur,
  ad,
  kayitlar,
  ekle,
  duzenle,
}: {
  tur: OgunTuru
  ad: string
  kayitlar: OgunKaydi[]
  ekle: () => void
  duzenle: (kayit: OgunKaydi) => void
}) {
  const [acik, setAcik] = useState(false)
  const dolu = kayitlar.length > 0
  const kalori = degerleriTopla(kayitlar.map((kayit) => kayit.toplam)).kalori

  return (
    <section className="ogun-karti" aria-label={ad}>
      <div className="ogun-ustu">
        <button
          type="button"
          className="ogun-ozeti"
          aria-expanded={dolu ? acik : undefined}
          onClick={dolu ? () => setAcik(!acik) : ekle}
        >
          <span className={dolu ? `ogun-ikonu ${tur}` : 'ogun-ikonu'}>
            <Ikon ad={tur} />
          </span>
          <span className="ogun-yazisi">
            <span className="ogun-adi">
              <strong>{ad}</strong>
              {dolu && <span>{kaloriGoster(kalori)} kcal</span>}
              {dolu && <Ikon ad="asagi" boyut={16} />}
            </span>
            <span className="ogun-icindekiler">
              {dolu ? kayitlar.map((kayit) => kayit.kopya.ad).join(', ') : 'Henüz bir şey eklenmedi'}
            </span>
          </span>
        </button>
        <button type="button" className="yuvarlak" aria-label={`${ad} için ekle`} onClick={ekle}>
          <Ikon ad="arti" boyut={22} />
        </button>
      </div>
      {dolu && acik && (
        <ul>
          {kayitlar.map((kayit) => (
            <li key={kayit.id}>
              <button type="button" className="ogun-kaydi" onClick={() => duzenle(kayit)}>
                <span>
                  <span className="besin-adi">{kayit.kopya.ad}</span>
                  <span className="soluk">{miktarYazisi(kayit.kopya, kayit.miktar)}</span>
                </span>
                <span>{kaloriGoster(kayit.toplam.kalori)} kcal</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
