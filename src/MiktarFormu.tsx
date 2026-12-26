import { useState, type FormEvent } from 'react'
import { miktarinDegerleri, miktariDenetle, olculer } from './hesap'
import { kaloriGoster, sayiGoster, sayiYaz } from './metin'
import { Pencere, Soru } from './Pencere'
import type { BesinDegerleri, Kopya, Miktar } from './veritabani'

interface Ozellikler {
  baslik: string
  kopya: Kopya
  ilkMiktar?: Miktar
  vazgecYazisi: string
  kaydetYazisi?: string
  vazgec: () => void
  kaydet: (miktar: Miktar) => Promise<void>
  silme?: { dugme: string; soru: string; onay: string; sil: () => Promise<void> }
  /** Kaydetme veya silme bitince çağrılır. */
  degisti: () => void
}

/** Öğündeki veya tarifteki miktar, porsiyonla ya da gramla girilir. */
export function MiktarFormu({
  baslik,
  kopya,
  ilkMiktar,
  vazgecYazisi,
  kaydetYazisi = 'Kaydet',
  vazgec,
  kaydet,
  silme,
  degisti,
}: Ozellikler) {
  const { birim, porsiyon } = olculer(kopya)
  const [tur, setTur] = useState<Miktar['tur']>(ilkMiktar?.tur ?? (porsiyon ? 'porsiyon' : 'birim'))
  // Gram ve porsiyon yazıları ayrı tutulur; aralarında geçince yazılan kaybolmaz.
  const [yazilar, setYazilar] = useState({
    birim: '',
    porsiyon: '1',
    ...(ilkMiktar && { [ilkMiktar.tur]: sayiYaz(ilkMiktar.sayi) }),
  })
  const [hata, setHata] = useState('')
  const [siliniyor, setSiliniyor] = useState(false)
  const [mesgul, setMesgul] = useState(false)

  const sonuc = miktariDenetle(yazilar[tur], tur, kopya)
  const degerler = 'miktar' in sonuc ? miktarinDegerleri(kopya, sonuc.miktar) : null

  async function calistir(islem: () => Promise<void>, hataYazisi: string) {
    if (mesgul) return
    setMesgul(true)
    setHata('')
    try {
      await islem()
      degisti()
    } catch {
      setHata(hataYazisi)
      setSiliniyor(false)
      setMesgul(false)
    }
  }

  function gonder(olay: FormEvent) {
    olay.preventDefault()
    if ('hata' in sonuc) setHata(sonuc.hata)
    else void calistir(() => kaydet(sonuc.miktar), 'Kaydedilemedi. Yeniden dene.')
  }

  return (
    <Pencere baslikKimligi="miktar-basligi" vazgec={vazgec}>
      <form onSubmit={gonder} noValidate>
        <header className="ust">
          <h1 id="miktar-basligi">{baslik}</h1>
        </header>
        <div className="kaydirilan">
          <h2 className="secilen-besin">{kopya.ad}</h2>
          {porsiyon && birim && (
            <fieldset className="alan">
              <legend>
                1 {porsiyon.ad} = {sayiGoster(porsiyon.miktar!)} {birim}
              </legend>
              <div className="secenekler">
                {(['porsiyon', 'birim'] as const).map((secenek) => (
                  <label key={secenek}>
                    <input
                      type="radio"
                      name="miktar-turu"
                      checked={tur === secenek}
                      onChange={() => {
                        setTur(secenek)
                        setHata('')
                      }}
                    />
                    <span className="secenek-yazisi">{secenek === 'porsiyon' ? porsiyon.ad : birim}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className="alan">
            <label htmlFor="miktar">Miktar ({tur === 'porsiyon' ? porsiyon?.ad : birim})</label>
            <input
              id="miktar"
              value={yazilar[tur]}
              onChange={(olay) => {
                setYazilar({ ...yazilar, [tur]: olay.target.value })
                setHata('')
              }}
              onFocus={(olay) => olay.target.select()}
              inputMode="decimal"
              maxLength={10}
              autoComplete="off"
              aria-invalid={hata ? true : undefined}
              aria-describedby="miktar-hatasi"
            />
            <p className="hata" id="miktar-hatasi" role="alert">
              {hata}
            </p>
          </div>
          <DegerListesi ad="Bu miktarın değerleri" degerler={degerler} />
          {silme && (
            <button type="button" className="sil-dugmesi" onClick={() => setSiliniyor(true)}>
              {silme.dugme}
            </button>
          )}
        </div>
        <div className="alt-islem alt-kenar">
          {siliniyor && silme ? (
            <Soru
              yazi={silme.soru}
              onayYazisi={silme.onay}
              mesgul={mesgul}
              geriDon={() => setSiliniyor(false)}
              onayla={() => void calistir(silme.sil, 'Silinemedi. Yeniden dene.')}
            />
          ) : (
            <div className="ikili">
              <button type="button" className="ikincil" onClick={vazgec}>
                {vazgecYazisi}
              </button>
              <button type="submit" className="ana-dugme" disabled={mesgul}>
                {kaydetYazisi}
              </button>
            </div>
          )}
        </div>
      </form>
    </Pencere>
  )
}

/** Kalori ve makrolar alt alta; henüz hesaplanamıyorsa çizgi görünür. */
export function DegerListesi({ ad, degerler }: { ad: string; degerler: BesinDegerleri | null }) {
  const satirlar = [
    ['Kalori', degerler && `${kaloriGoster(degerler.kalori)} kcal`],
    ['Protein', degerler && `${sayiGoster(degerler.protein)} g`],
    ['Karbonhidrat', degerler && `${sayiGoster(degerler.karbonhidrat)} g`],
    ['Yağ', degerler && `${sayiGoster(degerler.yag)} g`],
  ]
  return (
    <dl className="degerler satirlar" aria-label={ad}>
      {satirlar.map(([baslik, yazi]) => (
        <div key={baslik}>
          <dt>{baslik}</dt>
          <dd>{yazi ?? '–'}</dd>
        </div>
      ))}
    </dl>
  )
}

/** "1,5 porsiyon" veya "250 g" */
export function miktarYazisi(kopya: Kopya, miktar: Miktar): string {
  const { birim, porsiyon } = olculer(kopya)
  return `${sayiGoster(miktar.sayi)} ${miktar.tur === 'porsiyon' ? porsiyon?.ad : birim}`
}
