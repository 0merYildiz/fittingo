import { useEffect, useRef, useState, type FormEvent } from 'react'
import { taslagiDenetle, taslakOlustur, type BesinTaslagi, type Hatalar } from './besinTaslagi'
import { besinEkle, besinGuncelle, besinSil, type Besin } from './veritabani'

interface Ozellikler {
  /** null: yeni besin */
  besin: Besin | null
  kapat: () => void
  /** Kayıt eklenince, değişince veya silinince çağrılır. */
  degisti: () => void
}

export function BesinFormu({ besin, kapat, degisti }: Ozellikler) {
  const pencere = useRef<HTMLDialogElement>(null)
  const [ilkTaslak] = useState(() => taslakOlustur(besin))
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hatalar, setHatalar] = useState<Hatalar>({})
  const [genelHata, setGenelHata] = useState('')
  const [soru, setSoru] = useState<'sil' | 'vazgec'>()
  const [mesgul, setMesgul] = useState(false)

  useEffect(() => {
    if (!pencere.current?.open) pencere.current?.showModal()
  }, [])

  // Hatalı bir kayıt denemesinden sonra ilk hatalı kutuya götürür.
  useEffect(() => {
    pencere.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [hatalar])

  function degistir(alan: keyof BesinTaslagi, deger: string) {
    setTaslak((onceki) => ({ ...onceki, [alan]: deger }))
  }

  function vazgec() {
    const degismis = JSON.stringify(taslak) !== JSON.stringify(ilkTaslak)
    if (degismis) setSoru('vazgec')
    else kapat()
  }

  async function calistir(islem: () => Promise<void>, hataYazisi: string) {
    if (mesgul) return
    setMesgul(true)
    setGenelHata('')
    try {
      await islem()
      degisti()
    } catch {
      setGenelHata(hataYazisi)
      setSoru(undefined)
      setMesgul(false)
    }
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = taslagiDenetle(taslak)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      return
    }
    setHatalar({})
    void calistir(
      () => (besin ? besinGuncelle({ ...besin, ...sonuc.veri }) : besinEkle(sonuc.veri)),
      'Kaydedilemedi. Yeniden dene.',
    )
  }

  function kutu(alan: keyof BesinTaslagi, etiket: string, sayi = true, ornek?: string) {
    const hata = hatalar[alan]
    return (
      <div className="alan">
        <label htmlFor={`besin-${alan}`}>{etiket}</label>
        <input
          id={`besin-${alan}`}
          value={taslak[alan]}
          onChange={(olay) => degistir(alan, olay.target.value)}
          inputMode={sayi ? 'decimal' : 'text'}
          maxLength={sayi ? 10 : 80}
          placeholder={ornek}
          autoComplete="off"
          aria-invalid={hata ? true : undefined}
          aria-describedby={hata ? `besin-${alan}-hata` : undefined}
        />
        {hata && (
          <p className="hata" id={`besin-${alan}-hata`}>
            {hata}
          </p>
        )}
      </div>
    )
  }

  return (
    <dialog
      ref={pencere}
      className="form-penceresi"
      aria-labelledby="form-basligi"
      onCancel={(olay) => {
        olay.preventDefault()
        vazgec()
      }}
      onClose={kapat}
    >
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="form-basligi">{besin ? 'Besini düzenle' : 'Yeni besin'}</h1>
        </header>

        <div className="kaydirilan">
          {kutu('ad', 'Ad', false, 'Örneğin yulaf')}

          <fieldset className="alan">
            <legend>Değerler hangi miktar için?</legend>
            <div className="secenekler">
              {(['g', 'ml'] as const).map((birim) => (
                <label key={birim}>
                  <input
                    type="radio"
                    name="birim"
                    checked={taslak.birim === birim}
                    onChange={() => degistir('birim', birim)}
                  />
                  100 {birim}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="ikili">
            {kutu('kalori', 'Kalori (kcal)')}
            {kutu('protein', 'Protein (g)')}
            {kutu('karbonhidrat', 'Karbonhidrat (g)')}
            {kutu('yag', 'Yağ (g)')}
          </div>

          <h2>Porsiyon (isteğe bağlı)</h2>
          <div className="ikili">
            {kutu('porsiyonAdi', '1 porsiyonun adı', false, 'Örneğin adet')}
            {kutu('porsiyonMiktari', `Miktarı (${taslak.birim})`, true, 'Örneğin 55')}
          </div>

          {besin && (
            <button type="button" className="sil-dugmesi" onClick={() => setSoru('sil')}>
              Besini sil
            </button>
          )}
        </div>

        <div className="alt-islem alt-kenar">
          {genelHata && (
            <p className="hata" role="alert">
              {genelHata}
            </p>
          )}
          {soru ? (
            <div role="alertdialog" aria-labelledby="form-sorusu">
              <p id="form-sorusu">
                {soru === 'sil'
                  ? `"${besin?.ad}" silinsin mi? Geri alınamaz.`
                  : 'Yazdıkların kaydedilmeden kapatılsın mı?'}
              </p>
              <div className="ikili">
                <button type="button" className="ikincil" onClick={() => setSoru(undefined)}>
                  Geri dön
                </button>
                <button
                  type="button"
                  className="tehlikeli"
                  disabled={mesgul}
                  onClick={() =>
                    soru === 'sil'
                      ? void calistir(() => besinSil(besin!.id), 'Silinemedi. Yeniden dene.')
                      : kapat()
                  }
                >
                  {soru === 'sil' ? 'Sil' : 'Kapat'}
                </button>
              </div>
            </div>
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
    </dialog>
  )
}
