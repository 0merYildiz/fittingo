import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { gunEkle, gunTarihi } from './gun'
import { Ikon } from './Ikon'
import { aksamMi, kesinGunler, yariniKesinlestir } from './kesin'
import { KALORI_ACIGI } from './kaloriAcigi'
import { Pencere } from './Pencere'
import { gunHedefiniDegistir } from './veritabani'

interface Ozellikler {
  gun: string
  bugun: string
  metin: string
  kaloriAcigi: boolean
  /** Daha önce yazılanlar; dokununca hemen kaydedilir. */
  oneriler: string[]
  kapat: () => void
  degisti: () => Promise<void>
}

const duzelt = (yazi: string) => yazi.trim().replace(/\s+/g, ' ')

/** Bir günün değişen hedefini yazdırır. Kesinleşmiş hedefi değiştirmeden önce sorar. */
export function GunHedefiFormu({ gun, bugun, metin, kaloriAcigi, oneriler, kapat, degisti }: Ozellikler) {
  const [yazi, setYazi] = useState(metin)
  const [kesin] = useState(() => metin !== '' && kesinGunler().includes(gun))
  const islem = useFormIslemi()

  function vazgec() {
    if (yazi !== metin) islem.setSoru('vazgec')
    else kapat()
  }

  async function sakla(yeni: string) {
    await gunHedefiniDegistir(gun, { metin: duzelt(yeni) })
    // Akşam yarın için seçilen hedef ayrıca onay beklemez.
    if (duzelt(yeni) && aksamMi(new Date()) && gun === gunEkle(bugun, 1)) yariniKesinlestir(bugun)
    await degisti()
    kapat()
  }

  function kaydet(yeni: string) {
    if (kesin && duzelt(yeni) !== metin) {
      setYazi(yeni)
      islem.setSoru('uzerine')
      return
    }
    void islem.calistir(() => sakla(yeni), 'Kaydedilemedi. Yeniden dene.')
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
          <section className="acik-secimi">
            {!kaloriAcigi && (
              <button
                type="button"
                className="ikincil"
                disabled={islem.mesgul}
                onClick={() => kaydet(KALORI_ACIGI)}
              >
                <Ikon ad="hedef" boyut={22} /> {KALORI_ACIGI}
              </button>
            )}
            <p className="soluk">
              {kaloriAcigi ? 'Bu günün hedefi kalori açığı. ' : ''}
              Öğünlerin bitince Bugün ekranında değerlendirirsin.
            </p>
          </section>
          <div className="alan">
            <label htmlFor="gun-hedefi">{kaloriAcigi ? 'O günün hedefi' : 'Veya kendi hedefini yaz'}</label>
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
        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu=""
          sil={async () => {}}
          uzerine={{
            yazi: 'Bu hedefi kesinleştirmiştin. Yine de değiştirilsin mi?',
            kaydet: () => sakla(yazi),
          }}
        />
      </form>
    </Pencere>
  )
}
