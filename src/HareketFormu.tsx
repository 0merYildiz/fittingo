import { useRef, useState, type FormEvent } from 'react'
import { hareketiDenetle, TUR_ADLARI } from './antrenman'
import { FormAlti, useFormIslemi } from './FormAlti'
import { Pencere } from './Pencere'
import {
  hareketEkle,
  hareketGuncelle,
  hareketSil,
  type Hareket,
  type HareketVerisi,
  type Sablon,
} from './veritabani'

interface Ozellikler {
  /** null: yeni hareket */
  hareket: Hareket | null
  /** Aynı ad ikinci kez kullanılmasın diye */
  hareketler: Hareket[]
  /** Silmeden önce hareketin hangi şablonlarda olduğunu göstermek için */
  sablonlar: Sablon[]
  kapat: () => void
  /** Kaydetme veya silme bitince, hareketin id'siyle çağrılır. */
  degisti: (id: string) => void
}

export function HareketFormu({ hareket, hareketler, sablonlar, kapat, degisti }: Ozellikler) {
  const adKutusu = useRef<HTMLInputElement>(null)
  const [taslak, setTaslak] = useState<HareketVerisi>({
    ad: hareket?.ad ?? '',
    tur: hareket?.tur ?? 'agirlikli',
  })
  const [hata, setHata] = useState('')
  const islem = useFormIslemi()

  function vazgec() {
    const degismis = hareket
      ? taslak.ad !== hareket.ad || taslak.tur !== hareket.tur
      : taslak.ad !== ''
    if (degismis) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = hareketiDenetle(taslak, hareket?.id, hareketler)
    if ('hata' in sonuc) {
      setHata(sonuc.hata)
      adKutusu.current?.focus()
      return
    }
    void islem.calistir(async () => {
      if (!hareket) return degisti(await hareketEkle(sonuc.veri))
      await hareketGuncelle({ ...hareket, ...sonuc.veri })
      degisti(hareket.id)
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  const kullananlar = sablonlar.filter(({ hareketler }) => hareket && hareketler.includes(hareket.id))
  const silSorusu =
    kullananlar.length > 0
      ? `"${hareket?.ad}" silinsin mi? Şu şablonlardan da çıkar: ${kullananlar.map(({ ad }) => ad).join(', ')}. Geri alınamaz.`
      : `"${hareket?.ad}" silinsin mi? Geri alınamaz.`

  return (
    <Pencere baslikKimligi="hareket-formu-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="hareket-formu-basligi">{hareket ? 'Hareketi düzenle' : 'Yeni hareket'}</h1>
        </header>
        <div className="kaydirilan">
          <div className="alan">
            <label htmlFor="hareket-ad">Ad</label>
            <input
              ref={adKutusu}
              id="hareket-ad"
              value={taslak.ad}
              onChange={(olay) => {
                setTaslak({ ...taslak, ad: olay.target.value })
                setHata('')
              }}
              maxLength={80}
              placeholder="Örneğin bench press"
              autoComplete="off"
              aria-invalid={hata ? true : undefined}
              aria-describedby="hareket-ad-hatasi"
            />
            <p className="hata" id="hareket-ad-hatasi" role="alert">
              {hata}
            </p>
          </div>
          <fieldset className="alan">
            <legend>Tür</legend>
            <div className="secenekler">
              {(['agirlikli', 'vucut'] as const).map((tur) => (
                <label key={tur}>
                  <input
                    type="radio"
                    name="hareket-turu"
                    checked={taslak.tur === tur}
                    onChange={() => setTaslak({ ...taslak, tur })}
                  />
                  {TUR_ADLARI[tur]}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="soluk">
            {taslak.tur === 'agirlikli'
              ? 'Antrenmanda her set için tekrar ve ağırlık girilecek.'
              : 'Antrenmanda her set için yalnızca tekrar girilecek.'}
          </p>
          {hareket && (
            <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
              Hareketi sil
            </button>
          )}
        </div>
        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu={silSorusu}
          sil={async () => {
            if (!hareket) return
            await hareketSil(hareket.id)
            degisti(hareket.id)
          }}
        />
      </form>
    </Pencere>
  )
}
