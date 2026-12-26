import { useEffect, useRef, useState, type FormEvent } from 'react'
import { besiniDuzenle, taslagiDenetle, taslakOlustur, type BesinTaslagi, type Hatalar } from './besinTaslagi'
import { Pencere, Soru } from './Pencere'
import { besinEkle, besinGuncelle, besinSil, type Besin } from './veritabani'

interface Ozellikler {
  /** null: yeni besin */
  besin: Besin | null
  /** Yeni besinin kategorisi */
  kategori?: string | null
  kapat: () => void
  /** Kayıt eklenince, değişince veya silinince çağrılır. */
  degisti: () => void
}

export function BesinFormu({ besin, kategori, kapat, degisti }: Ozellikler) {
  const pencere = useRef<HTMLDialogElement>(null)
  const [ilkTaslak] = useState(() => taslakOlustur(besin))
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hatalar, setHatalar] = useState<Hatalar>({})
  const [genelHata, setGenelHata] = useState('')
  const [soru, setSoru] = useState<'sil' | 'vazgec'>()
  const [mesgul, setMesgul] = useState(false)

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
      () =>
        besin
          ? besinGuncelle(besiniDuzenle(besin, sonuc.veri))
          : besinEkle(sonuc.veri, kategori),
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
    <Pencere ref={pencere} baslikKimligi="besin-formu-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="besin-formu-basligi">{besin ? 'Besini düzenle' : 'Yeni besin'}</h1>
        </header>

        <div className="kaydirilan">
          {besin?.kaynakId && !besin.duzeltildi && (
            <p className="soluk form-aciklamasi">
              {besin.tahmini
                ? 'Tahmini değerler. Malzemelerinden, USDA FoodData Central verisiyle hesaplandı.'
                : 'Değerlerin kaynağı: USDA FoodData Central.'}
            </p>
          )}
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
          {soru === 'sil' && besin ? (
            <Soru
              yazi={`"${besin.ad}" silinsin mi? Geri alınamaz.`}
              onayYazisi="Sil"
              mesgul={mesgul}
              geriDon={() => setSoru(undefined)}
              onayla={() => void calistir(() => besinSil(besin.id), 'Silinemedi. Yeniden dene.')}
            />
          ) : soru === 'vazgec' ? (
            <Soru
              yazi="Yazdıkların kaydedilmeden kapatılsın mı?"
              onayYazisi="Kapat"
              mesgul={mesgul}
              geriDon={() => setSoru(undefined)}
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
