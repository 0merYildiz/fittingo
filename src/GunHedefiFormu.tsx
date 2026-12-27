import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { gunTarihi } from './gun'
import { Pencere } from './Pencere'
import { gunHedefiniDegistir } from './veritabani'

interface Ozellikler {
  gun: string
  bugun: string
  metin: string
  /** Daha önce yazılanlar; dokununca hemen kaydedilir. */
  oneriler: string[]
  kapat: () => void
  degisti: () => Promise<void>
}

/** Bir günün değişen hedefini yazdırır. */
export function GunHedefiFormu({ gun, bugun, metin, oneriler, kapat, degisti }: Ozellikler) {
  const [yazi, setYazi] = useState(metin)
  const islem = useFormIslemi()

  function vazgec() {
    if (yazi !== metin) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(yeni: string) {
    void islem.calistir(async () => {
      await gunHedefiniDegistir(gun, { metin: yeni.trim().replace(/\s+/g, ' ') })
      await degisti()
      kapat()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  return (
    <Pencere baslikKimligi="gun-hedefi-basligi" vazgec={vazgec}>
      <form
        onSubmit={(olay: FormEvent) => {
          olay.preventDefault()
          kaydet(yazi)
        }}
        noValidate
      >
        <header className="ust">
          <h1 id="gun-hedefi-basligi">{gunTarihi(gun, bugun)}</h1>
        </header>
        <div className="kaydirilan">
          <div className="alan">
            <label htmlFor="gun-hedefi">O günün hedefi</label>
            <input
              id="gun-hedefi"
              value={yazi}
              onChange={(olay) => setYazi(olay.target.value)}
              placeholder="Örneğin 5 km koşu"
              maxLength={40}
              autoComplete="off"
              enterKeyHint="done"
            />
          </div>
          {metin && <p className="soluk form-aciklamasi">Boş bırakırsan o günün hedefi silinir.</p>}
          {oneriler.length > 0 && (
            <section className="hedef-onerileri">
              <h2>Önceki hedeflerin</h2>
              <div>
                {oneriler.map((oneri) => (
                  <button
                    type="button"
                    key={oneri}
                    disabled={islem.mesgul}
                    onClick={() => kaydet(oneri)}
                  >
                    {oneri}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
        <FormAlti islem={islem} vazgec={vazgec} kapat={kapat} silSorusu="" sil={async () => {}} />
      </form>
    </Pencere>
  )
}
