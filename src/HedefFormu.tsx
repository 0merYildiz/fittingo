import { useEffect, useRef, useState, type FormEvent } from 'react'
import { gunYaz } from './gun'
import { hedefiDenetle, hedefTaslagiOlustur, type HedefAlani, type HedefHatalari } from './hedef'
import { Pencere, Soru } from './Pencere'
import { hedefKaydet, type Hedef } from './veritabani'

const ALANLAR: { alan: HedefAlani; etiket: string }[] = [
  { alan: 'kalori', etiket: 'Kalori (kcal)' },
  { alan: 'protein', etiket: 'Protein (g)' },
  { alan: 'karbonhidrat', etiket: 'Karbonhidrat (g)' },
  { alan: 'yag', etiket: 'Yağ (g)' },
]

interface Ozellikler {
  /** Şu an geçerli hedef; null: henüz hedef yok */
  hedef: Hedef | null
  kapat: () => void
  degisti: () => void
}

export function HedefFormu({ hedef, kapat, degisti }: Ozellikler) {
  const pencere = useRef<HTMLDialogElement>(null)
  const [ilkTaslak] = useState(() => hedefTaslagiOlustur(hedef))
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hatalar, setHatalar] = useState<HedefHatalari>({})
  const [genelHata, setGenelHata] = useState('')
  const [vazgeciliyor, setVazgeciliyor] = useState(false)
  const [mesgul, setMesgul] = useState(false)

  // Hatalı bir kayıt denemesinden sonra ilk hatalı kutuya götürür.
  useEffect(() => {
    pencere.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [hatalar])

  function vazgec() {
    if (ALANLAR.some(({ alan }) => taslak[alan] !== ilkTaslak[alan])) setVazgeciliyor(true)
    else kapat()
  }

  async function kaydet(olay: FormEvent) {
    olay.preventDefault()
    if (mesgul) return
    const sonuc = hedefiDenetle(taslak)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      return
    }
    setHatalar({})
    setGenelHata('')
    setMesgul(true)
    try {
      await hedefKaydet({ ...sonuc.degerler, baslangic: gunYaz(new Date()) })
      degisti()
    } catch {
      setGenelHata('Kaydedilemedi. Yeniden dene.')
      setMesgul(false)
    }
  }

  return (
    <Pencere ref={pencere} baslikKimligi="hedef-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="hedef-basligi">Günlük hedef</h1>
        </header>
        <div className="kaydirilan">
          <p className="soluk form-aciklamasi">
            Bugünden itibaren her gün için geçerli olur. Geçmiş günlerin hedefi değişmez.
          </p>
          <div className="ikili">
            {ALANLAR.map(({ alan, etiket }) => (
              <div key={alan} className="alan">
                <label htmlFor={`hedef-${alan}`}>{etiket}</label>
                <input
                  id={`hedef-${alan}`}
                  value={taslak[alan]}
                  onChange={(olay) => setTaslak({ ...taslak, [alan]: olay.target.value })}
                  inputMode="decimal"
                  maxLength={10}
                  autoComplete="off"
                  aria-invalid={hatalar[alan] ? true : undefined}
                  aria-describedby={hatalar[alan] ? `hedef-${alan}-hata` : undefined}
                />
                {hatalar[alan] && (
                  <p className="hata" id={`hedef-${alan}-hata`}>
                    {hatalar[alan]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="alt-islem alt-kenar">
          {genelHata && (
            <p className="hata" role="alert">
              {genelHata}
            </p>
          )}
          {vazgeciliyor ? (
            <Soru
              yazi="Yazdıkların kaydedilmeden kapatılsın mı?"
              onayYazisi="Kapat"
              mesgul={mesgul}
              geriDon={() => setVazgeciliyor(false)}
              onayla={kapat}
            />
          ) : (
            <div className="ikili">
              <button type="button" className="ikincil" onClick={vazgec}>
                Vazgeç
              </button>
              <button type="submit" className="ana-dugme" disabled={mesgul}>
                Kaydet
              </button>
            </div>
          )}
        </div>
      </form>
    </Pencere>
  )
}
