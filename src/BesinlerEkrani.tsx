import { useEffect, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { aramayaUyar, sayiGoster } from './metin'
import { besinleriGetir, type Besin } from './veritabani'

export function BesinlerEkrani() {
  // undefined: kayıtlar henüz okunmadı
  const [besinler, setBesinler] = useState<Besin[]>()
  const [arama, setArama] = useState('')
  // undefined: form kapalı, null: yeni besin, Besin: düzenleme
  const [formdaki, setFormdaki] = useState<Besin | null>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      setBesinler(await besinleriGetir())
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  useEffect(() => {
    void yenile()
  }, [])

  const gorunenler = besinler?.filter((besin) => aramayaUyar(besin.ad, arama)) ?? []

  return (
    <>
      <header className="ust">
        <h1>Besinler</h1>
        <input
          type="search"
          aria-label="Besin ara"
          placeholder="Besin ara"
          value={arama}
          onChange={(olay) => setArama(olay.target.value)}
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
        />
      </header>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {besinler?.length === 0 && <p className="soluk">Henüz besin yok. İlkini aşağıdan ekle.</p>}
        {besinler && besinler.length > 0 && gorunenler.length === 0 && (
          <p className="soluk">Bu aramaya uyan besin yok.</p>
        )}
        <ul>
          {gorunenler.map((besin) => (
            <li key={besin.id}>
              <button type="button" className="besin" onClick={() => setFormdaki(besin)}>
                <span className="besin-adi">{besin.ad}</span>
                <BesinOzeti besin={besin} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="alt-islem">
        <button type="button" className="ana-dugme" onClick={() => setFormdaki(null)}>
          Besin ekle
        </button>
      </div>

      {formdaki !== undefined && (
        <BesinFormu
          besin={formdaki}
          kapat={() => setFormdaki(undefined)}
          degisti={() => {
            setFormdaki(undefined)
            void yenile()
          }}
        />
      )}
    </>
  )
}

function BesinOzeti({ besin: { degerler, birim, porsiyon } }: { besin: Besin }) {
  if (!degerler) return <span className="eksik">Değerleri eksik, tamamlamak için dokun</span>
  return (
    <span className="soluk">
      100 {birim}: {sayiGoster(degerler.kalori)} kcal, P {sayiGoster(degerler.protein)}, K{' '}
      {sayiGoster(degerler.karbonhidrat)}, Y {sayiGoster(degerler.yag)}
      {porsiyon && (
        <>
          <br />1 {porsiyon.ad} = {sayiGoster(porsiyon.miktar)} {birim}
        </>
      )}
    </span>
  )
}
