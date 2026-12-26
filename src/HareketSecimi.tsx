import { useState } from 'react'
import { AramaKutusu } from './BesinListesi'
import { HareketFormu } from './HareketFormu'
import { HareketListesi } from './HareketListesi'
import { Pencere } from './Pencere'
import type { Hareket } from './veritabani'

interface SecimOzellikleri {
  hareketler: Hareket[]
  secililer: string[]
  /** Listede gösterilmeyecek hareketler: antrenmanda zaten bulunanlar */
  gizliler?: string[]
  /** Seçili değilse ekler, seçiliyse çıkarır. */
  degistir: (id: string) => void
  hareketEklendi: () => Promise<void>
  kapat: () => void
}

/** Şablona veya antrenmana girecek hareketler art arda işaretlenir. */
export function HareketSecimi({
  hareketler,
  secililer,
  gizliler = [],
  degistir,
  hareketEklendi,
  kapat,
}: SecimOzellikleri) {
  const [arama, setArama] = useState('')
  const [yeni, setYeni] = useState(false)

  return (
    <>
      <Pencere baslikKimligi="hareket-secme-basligi" vazgec={kapat}>
        <div className="pencere-ici">
          <header className="ust">
            <h1 id="hareket-secme-basligi">Hareket seç</h1>
            <AramaKutusu arama={arama} degistir={setArama} yazi="Hareket ara" />
          </header>
          <div className="kaydirilan">
            <HareketListesi
              hareketler={hareketler.filter(({ id }) => !gizliler.includes(id))}
              bosYazisi={
                hareketler.length > 0 ? 'Bütün hareketlerin zaten antrenmanda.' : undefined
              }
              arama={arama}
              secililer={secililer}
              sec={(hareket) => degistir(hareket.id)}
            />
          </div>
          <div className="alt-islem alt-kenar ikili">
            <button type="button" className="ikincil" onClick={() => setYeni(true)}>
              Yeni hareket
            </button>
            <button type="button" className="ana-dugme" onClick={kapat}>
              Tamam ({secililer.length})
            </button>
          </div>
        </div>
      </Pencere>
      {yeni && (
        <HareketFormu
          hareket={null}
          hareketler={hareketler}
          sablonlar={[]}
          kapat={() => setYeni(false)}
          degisti={(id) => {
            // Buradan eklenen hareket işaretli gelir.
            void hareketEklendi().then(() => degistir(id))
            setArama('')
            setYeni(false)
          }}
        />
      )}
    </>
  )
}
