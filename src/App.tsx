import { useState } from 'react'
import { BesinlerEkrani } from './BesinlerEkrani'
import { BugunEkrani } from './BugunEkrani'
import { DigerEkrani } from './DigerEkrani'
import { Ikon } from './Ikon'
import { SporEkrani } from './SporEkrani'
import { useTema } from './tema'
import { VucutEkrani } from './VucutEkrani'

const SEKMELER = [
  { kimlik: 'bugun', ad: 'Bugün' },
  { kimlik: 'besinler', ad: 'Besinler' },
  { kimlik: 'antrenman', ad: 'Spor' },
  { kimlik: 'vucut', ad: 'Vücut' },
  { kimlik: 'diger', ad: 'Diğer' },
] as const

type Sekme = (typeof SEKMELER)[number]['kimlik']

export function App() {
  const [acikSekme, setAcikSekme] = useState<Sekme>('bugun')
  const [besinlerinRengi, setBesinlerinRengi] = useState('--zemin')
  const [sporunRengi, setSporunRengi] = useState('--zemin')
  const ustRenk = {
    bugun: '--alan',
    besinler: besinlerinRengi,
    antrenman: sporunRengi,
    vucut: '--alan',
    diger: '--zemin',
  }[acikSekme]
  const { tema, temaSec } = useTema(ustRenk)

  return (
    <div className="uygulama">
      {/* Ekranlar gizlenir ama kapanmaz; sekme değişince arama yazısı kaybolmaz. */}
      {SEKMELER.map((sekme) => (
        <main key={sekme.kimlik} hidden={sekme.kimlik !== acikSekme}>
          {sekme.kimlik === 'bugun' ? (
            <BugunEkrani acik={acikSekme === 'bugun'} />
          ) : sekme.kimlik === 'besinler' ? (
            <BesinlerEkrani
              acik={acikSekme === 'besinler'}
              ustRenkDegisti={setBesinlerinRengi}
            />
          ) : sekme.kimlik === 'antrenman' ? (
            <SporEkrani acik={acikSekme === 'antrenman'} ustRenkDegisti={setSporunRengi} />
          ) : sekme.kimlik === 'vucut' ? (
            <VucutEkrani acik={acikSekme === 'vucut'} />
          ) : (
            <DigerEkrani acik={acikSekme === 'diger'} tema={tema} temaSec={temaSec} />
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
