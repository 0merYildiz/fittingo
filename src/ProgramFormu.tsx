import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { Pencere } from './Pencere'
import { programiOku, programOzeti } from './program'
import { programEkle, type Hareket, type Sablon } from './veritabani'

const ORNEK = `# Pazartesi
Tür: İtiş
- Omuz press | 3 × 10
- Şınav | 3 × 15 | vücut
Isınma: 5 dk yürüyüş`

interface Ozellikler {
  sablonlar: Sablon[]
  hareketler: Hareket[]
  kapat: () => void
  degisti: () => void
}

/** Yazılı bir programı, şablonlarıyla ve hareketleriyle tek seferde ekler. */
export function ProgramFormu({ sablonlar, hareketler, kapat, degisti }: Ozellikler) {
  const [metin, setMetin] = useState('')
  const islem = useFormIslemi()
  const sonuc = programiOku(metin, hareketler, sablonlar)

  function vazgec() {
    if (metin.trim()) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    if ('hata' in sonuc) return
    void islem.calistir(async () => {
      await programEkle(sonuc.program)
      degisti()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  return (
    <Pencere baslikKimligi="program-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="program-basligi">Program yapıştır</h1>
        </header>
        <div className="kaydirilan">
          <div className="alan">
            <label htmlFor="program-metni">Programın metni</label>
            <textarea
              id="program-metni"
              rows={9}
              value={metin}
              onChange={(olay) => setMetin(olay.target.value)}
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="program-durumu"
            />
          </div>
          <p
            id="program-durumu"
            role="status"
            className={'hata' in sonuc && metin.trim() ? 'hata' : 'soluk'}
          >
            {'hata' in sonuc ? sonuc.hata : programOzeti(sonuc.program)}
          </p>
          {'program' in sonuc ? (
            sonuc.program.map(({ ad, hareketler: liste }) => (
              <div key={ad} className="kart">
                <h2>{ad}</h2>
                <p className="soluk program-hareketleri">{liste.map((h) => h.ad).join(', ')}</p>
              </div>
            ))
          ) : (
            <div className="kart">
              <h2>Örnek</h2>
              <pre className="soluk program-ornegi">{ORNEK}</pre>
            </div>
          )}
        </div>
        <FormAlti islem={islem} vazgec={vazgec} kapat={kapat} silSorusu="" sil={async () => {}} />
      </form>
    </Pencere>
  )
}
