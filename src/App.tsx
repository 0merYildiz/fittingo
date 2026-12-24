import { useState } from 'react'
import { BesinlerEkrani } from './BesinlerEkrani'

const SEKMELER = [
  { kimlik: 'bugun', ad: 'Bugün', yakinda: 'Öğün kaydı ve günlük toplam burada olacak.' },
  { kimlik: 'besinler', ad: 'Besinler' },
  { kimlik: 'antrenman', ad: 'Antrenman', yakinda: 'Şablonlar ve antrenman kaydı burada olacak.' },
  { kimlik: 'diger', ad: 'Diğer', yakinda: 'Kilo, hedef ve yedekleme burada olacak.' },
] as const

type Sekme = (typeof SEKMELER)[number]['kimlik']

export function App() {
  // Bugün ekranı gelene kadar uygulama Besinler sekmesiyle açılır.
  const [acikSekme, setAcikSekme] = useState<Sekme>('besinler')

  return (
    <div className="uygulama">
      {/* Ekranlar gizlenir ama kapanmaz; sekme değişince arama yazısı kaybolmaz. */}
      {SEKMELER.map((sekme) => (
        <main key={sekme.kimlik} hidden={sekme.kimlik !== acikSekme}>
          {sekme.kimlik === 'besinler' ? (
            <BesinlerEkrani />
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
