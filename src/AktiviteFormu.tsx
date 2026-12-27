import { useState, type FormEvent, type HTMLAttributes } from 'react'
import {
  AKTIVITE_ADLARI,
  aktiviteTaslagiOlustur,
  aktiviteyiDenetle,
  tempoYazisi,
  type AktiviteAlani,
  type AktiviteTaslagi,
} from './aktivite'
import { AktiviteCizimi } from './AktiviteKarti'
import { FormAlti, useFormIslemi } from './FormAlti'
import { Ikon } from './Ikon'
import { Pencere } from './Pencere'
import {
  aktiviteEkle,
  aktiviteGuncelle,
  aktiviteSil,
  type Aktivite,
  type AktiviteTuru,
} from './veritabani'

interface Ozellikler {
  tur: AktiviteTuru
  gun: string
  /** Örneğin "24 Ekim Cumartesi" */
  gunYazisi: string
  /** null: yeni kayıt */
  aktivite: Aktivite | null
  kapat: () => void
  degisti: () => void
}

type SayiAlani = 'biz' | 'onlar' | 'gol' | 'asist'

export function AktiviteFormu({ tur, gun, gunYazisi, aktivite, kapat, degisti }: Ozellikler) {
  const [ilk] = useState(() => aktiviteTaslagiOlustur(aktivite))
  const [taslak, setTaslak] = useState(ilk)
  const [hata, setHata] = useState<{ alan: AktiviteAlani; hata: string }>()
  const islem = useFormIslemi()
  const sonuc = aktiviteyiDenetle(tur, taslak)

  function degistir(yeni: Partial<AktiviteTaslagi>) {
    setTaslak((onceki) => ({ ...onceki, ...yeni }))
    setHata(undefined)
  }

  function vazgec() {
    if (JSON.stringify(taslak) !== JSON.stringify(ilk)) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    if ('hata' in sonuc) {
      setHata(sonuc)
      document.getElementById(`aktivite-${sonuc.alan}`)?.focus()
      return
    }
    void islem.calistir(async () => {
      if (aktivite) {
        const { id, eklenme } = aktivite
        await aktiviteGuncelle({ ...sonuc.veri, id, gun, eklenme })
      } else await aktiviteEkle(gun, sonuc.veri)
      degisti()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  const kutu = (alan: AktiviteAlani, ad: string, ek: HTMLAttributes<HTMLInputElement> = {}) => (
    <Kutu
      alan={alan}
      ad={ad}
      deger={taslak[alan]}
      hata={hata?.alan === alan ? hata.hata : ''}
      degistir={(deger) => degistir({ [alan]: deger })}
      {...ek}
    />
  )
  const sayi = (alan: SayiAlani, ad: string) => ({
    ad,
    deger: taslak[alan],
    degistir: (deger: number) => degistir({ [alan]: deger }),
  })
  const tempo =
    'veri' in sonuc && sonuc.veri.tur === 'kosu'
      ? tempoYazisi(sonuc.veri.sure, sonuc.veri.mesafe)
      : undefined

  return (
    <Pencere baslikKimligi="aktivite-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className={`akt akt-${tur} aktivite-ustu`}>
          {tur !== 'saha' && <AktiviteCizimi tur={tur} />}
          <h1 id="aktivite-basligi">{tur === 'ozel' ? 'Özel aktivite' : AKTIVITE_ADLARI[tur]}</h1>
          <p className="gun-yazisi">{gunYazisi}</p>
          {tur === 'kosu' && (
            <p className="aktivite-sayisi">
              {tempo ?? '–:––'} <small>dk/km</small>
            </p>
          )}
          {tur === 'saha' && (
            <div className="saha-alani">
              <AktiviteCizimi tur="saha" />
              <div className="skor">
                <Skor {...sayi('biz', 'Biz')} />
                <Skor {...sayi('onlar', 'Onlar')} />
              </div>
            </div>
          )}
        </header>

        <div className="kaydirilan aktivite-alanlari">
          {tur === 'saha' && (
            <>
              <Sayac {...sayi('gol', 'Golüm')} />
              <Sayac {...sayi('asist', 'Asistim')} />
            </>
          )}
          {tur === 'ozel' && kutu('ad', 'Ad', { inputMode: 'text' })}
          {tur === 'kosu' && kutu('mesafe', 'Mesafe (km)')}
          {tur === 'kosu' ? (
            <div className="ikili">
              {kutu('dakika', 'Süre (dakika)', { inputMode: 'numeric' })}
              {kutu('saniye', 'Saniye', { inputMode: 'numeric' })}
            </div>
          ) : (
            tur !== 'dinlenme' &&
            kutu('dakika', tur === 'saha' ? 'Süre (dakika, isteğe bağlı)' : 'Süre (dakika)', {
              inputMode: 'numeric',
            })
          )}
          {tur === 'yuruyus' && kutu('mesafe', 'Mesafe (km, isteğe bağlı)')}
          <div className="alan">
            <label htmlFor="aktivite-not">Not (isteğe bağlı)</label>
            <input
              id="aktivite-not"
              value={taslak.not}
              onChange={(olay) => degistir({ not: olay.target.value })}
              maxLength={200}
              autoComplete="off"
            />
          </div>
          {aktivite && (
            <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
              Aktiviteyi sil
            </button>
          )}
        </div>

        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu="Bu aktivite silinsin mi? Geri alınamaz."
          sil={async () => {
            if (!aktivite) return
            await aktiviteSil(aktivite.id)
            degisti()
          }}
        />
      </form>
    </Pencere>
  )
}

interface KutuOzellikleri extends HTMLAttributes<HTMLInputElement> {
  alan: AktiviteAlani
  ad: string
  deger: string
  hata: string
  degistir: (deger: string) => void
}

function Kutu({ alan, ad, deger, hata, degistir, ...ek }: KutuOzellikleri) {
  const kimlik = `aktivite-${alan}`
  return (
    <div className="alan">
      <label htmlFor={kimlik}>{ad}</label>
      <input
        id={kimlik}
        value={deger}
        onChange={(olay) => degistir(olay.target.value)}
        inputMode="decimal"
        maxLength={alan === 'ad' ? 80 : 8}
        autoComplete="off"
        aria-invalid={hata ? true : undefined}
        aria-describedby={`${kimlik}-hatasi`}
        {...ek}
      />
      <p className="hata" id={`${kimlik}-hatasi`} role="alert">
        {hata}
      </p>
    </div>
  )
}

interface SayiOzellikleri {
  ad: string
  deger: number
  degistir: (deger: number) => void
}

function Eksi({ ad, deger, degistir }: SayiOzellikleri) {
  return (
    <button
      type="button"
      aria-label={`${ad} eksilt`}
      disabled={deger === 0}
      onClick={() => degistir(deger - 1)}
    >
      <Ikon ad="eksi" boyut={22} />
    </button>
  )
}

function Arti({ ad, deger, degistir }: SayiOzellikleri) {
  return (
    <button
      type="button"
      aria-label={`${ad} artır`}
      disabled={deger === 99}
      onClick={() => degistir(deger + 1)}
    >
      <Ikon ad="arti" boyut={22} />
    </button>
  )
}

/** Sahanın üstündeki skorun bir yarısı */
function Skor(ozellikler: SayiOzellikleri) {
  return (
    <div role="group" aria-label={ozellikler.ad}>
      <span className="aktivite-adi skor-adi">{ozellikler.ad}</span>
      <strong aria-live="polite">{ozellikler.deger}</strong>
      <div className="arti-eksi">
        <Eksi {...ozellikler} />
        <Arti {...ozellikler} />
      </div>
    </div>
  )
}

function Sayac(ozellikler: SayiOzellikleri) {
  return (
    <div className="sayac" role="group" aria-label={ozellikler.ad}>
      <span>{ozellikler.ad}</span>
      <Eksi {...ozellikler} />
      <strong aria-live="polite">{ozellikler.deger}</strong>
      <Arti {...ozellikler} />
    </div>
  )
}
