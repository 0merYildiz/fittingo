import { useState } from 'react'
import { BesinlerEkrani } from './BesinlerEkrani'
import { BugunEkrani } from './BugunEkrani'

const SEKMELER = [
  { kimlik: 'bugun', ad: 'Bugün' },
  { kimlik: 'besinler', ad: 'Besinler' },
  { kimlik: 'antrenman', ad: 'Antrenman', yakinda: 'Şablonlar ve antrenman kaydı burada olacak.' },
  { kimlik: 'diger', ad: 'Diğer', yakinda: 'Kilo, hedef ve yedekleme burada olacak.' },
] as const

type Sekme = (typeof SEKMELER)[number]['kimlik']

export function App() {
  const [acikSekme, setAcikSekme] = useState<Sekme>('bugun')

  return (
    <div className="uygulama">
      {/* Ekranlar gizlenir ama kapanmaz; sekme değişince arama yazısı kaybolmaz. */}
      {SEKMELER.map((sekme) => (
        <main key={sekme.kimlik} hidden={sekme.kimlik !== acikSekme}>
          {sekme.kimlik === 'bugun' ? (
            <BugunEkrani />
          ) : sekme.kimlik === 'besinler' ? (
            <BesinlerEkrani acik={acikSekme === 'besinler'} />
          ) : (
            <div className="kaydirilan">
              <h1>{sekme.ad}</h1>
              <p className="soluk">{sekme.yakinda}</p>
            </div>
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
            {sekme.ad}
          </button>
        ))}
      </nav>
    </div>
  )
}
