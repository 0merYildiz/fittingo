import { useEffect, useState } from 'react'
import { gunYaz } from './gun'
import { HedefFormu } from './HedefFormu'
import { Ikon } from './Ikon'
import { kaloriGoster, sayiGoster } from './metin'
import type { Tema } from './tema'
import { hedefGetir, type Hedef } from './veritabani'
import { YedekBolumu } from './YedekBolumu'

const TEMALAR: Record<Tema, string> = { otomatik: 'Otomatik', acik: 'Açık', koyu: 'Koyu' }

export function DigerEkrani({
  acik,
  tema,
  temaSec,
}: {
  acik: boolean
  tema: Tema
  temaSec: (tema: Tema) => void
}) {
  // undefined: henüz okunmadı, null: hedef girilmemiş
  const [hedef, setHedef] = useState<Hedef | null>()
  const [formAcik, setFormAcik] = useState(false)
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      setHedef(await hedefGetir(gunYaz(new Date())))
      setHata('')
    } catch {
      setHata('Hedef okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  useEffect(() => {
    if (acik) void yenile()
  }, [acik])

  return (
    <div className="kaydirilan">
      <h1>Diğer</h1>
      <section className="kart" aria-labelledby="tema-basligi">
        <h2 id="tema-basligi">Görünüm</h2>
        <div className="secenekler uclu" role="radiogroup" aria-labelledby="tema-basligi">
          {(Object.keys(TEMALAR) as Tema[]).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="tema"
                checked={tema === secenek}
                onChange={() => temaSec(secenek)}
              />
              {TEMALAR[secenek]}
            </label>
          ))}
        </div>
        {tema === 'otomatik' && <p className="soluk">Telefonun açık veya koyu ayarını izler.</p>}
      </section>
      {hata && (
        <p className="hata" role="alert">
          {hata}
        </p>
      )}
      {hedef !== undefined && (
        <button type="button" className="kart ayar" onClick={() => setFormAcik(true)}>
          <span>
            <strong>Günlük hedef</strong>
            <span className="soluk">
              {hedef
                ? `${kaloriGoster(hedef.kalori)} kcal, P ${sayiGoster(hedef.protein)}, K ${sayiGoster(hedef.karbonhidrat)}, Y ${sayiGoster(hedef.yag)}`
                : 'Henüz yok, girmek için dokun'}
            </span>
          </span>
          <Ikon ad="sag" />
        </button>
      )}
      <YedekBolumu yuklendi={() => void yenile()} />

      {formAcik && hedef !== undefined && (
        <HedefFormu
          hedef={hedef}
          kapat={() => setFormAcik(false)}
          degisti={() => {
            setFormAcik(false)
            void yenile()
          }}
        />
      )}
    </div>
  )
}
