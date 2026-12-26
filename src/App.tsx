import { useEffect, useState } from 'react'
import { AntrenmanEkrani } from './AntrenmanEkrani'
import { BesinlerEkrani } from './BesinlerEkrani'
import { BugunEkrani } from './BugunEkrani'
import { DigerEkrani } from './DigerEkrani'
import { Ikon } from './Ikon'

const SEKMELER = [
  { kimlik: 'bugun', ad: 'Bugün' },
  { kimlik: 'besinler', ad: 'Besinler' },
  { kimlik: 'antrenman', ad: 'Antrenman' },
  { kimlik: 'diger', ad: 'Diğer' },
] as const

type Sekme = (typeof SEKMELER)[number]['kimlik']

export function App() {
  const [acikSekme, setAcikSekme] = useState<Sekme>('bugun')

  // Telefonun saat ve pil satırı, ekranın en üstündeki renkle birleşsin.
  useEffect(() => {
    const renkler = acikSekme === 'bugun' ? ['#ffe3d1', '#212327'] : ['#ffffff', '#0c0d0e']
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((etiket, sira) => (etiket.content = renkler[sira]))
  }, [acikSekme])

  return (
    <div className="uygulama">
      {/* Ekranlar gizlenir ama kapanmaz; sekme değişince arama yazısı kaybolmaz. */}
      {SEKMELER.map((sekme) => (
        <main key={sekme.kimlik} hidden={sekme.kimlik !== acikSekme}>
          {sekme.kimlik === 'bugun' ? (
            <BugunEkrani acik={acikSekme === 'bugun'} />
          ) : sekme.kimlik === 'besinler' ? (
            <BesinlerEkrani acik={acikSekme === 'besinler'} />
          ) : sekme.kimlik === 'antrenman' ? (
            <AntrenmanEkrani acik={acikSekme === 'antrenman'} />
          ) : (
            <DigerEkrani acik={acikSekme === 'diger'} />
          )}
        </main>
      ))}

      <nav className="sekmeler" aria-label="Ana bölümler">
        {SEKMELER.map((sekme) => (
          <button
            key={sekme.kimlik}
            type="button"
            aria-current={sekme.kimlik === acikSekme ? 'page' : undefined}
            onClick={() => setAcikSekme(sekme.kimlik)}
          >
            <Ikon ad={sekme.kimlik} boyut={23} />
            {sekme.ad}
          </button>
        ))}
      </nav>
    </div>
  )
}
