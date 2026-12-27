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
import { HIZ_BIRIMLERI, OLCULER, SPORLAR, sporHizi, sporMu } from './sporlar'
import {
  aktiviteEkle,
  aktiviteGuncelle,
  aktiviteSil,
  type Aktivite,
  type AktiviteTuru,
  type AktiviteVerisi,
  type Olcu,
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

  const kutu = (alan: 'ad' | 'dakika' | 'saniye' | 'mesafe', ad: string, ek: HTMLAttributes<HTMLInputElement> = {}) => (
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
  const spor = sporMu(tur) ? SPORLAR[tur] : undefined
  const sporSayisi = (olcu: Olcu, ad = OLCULER[olcu].ad) => ({
    ad,
    deger: taslak.sayilar[olcu] ?? 0,
    degistir: (deger: number) => degistir({ sayilar: { ...taslak.sayilar, [olcu]: deger } }),
  })
  const skor =
    tur === 'saha'
      ? [sayi('biz', 'Biz'), sayi('onlar', 'Onlar')]
      : spor?.skor && [sporSayisi('biz', spor.skor.biz), sporSayisi('onlar', spor.skor.onlar)]
  const hizBirimi = tur === 'kosu' ? 'dk/km' : spor?.hiz && HIZ_BIRIMLERI[spor.hiz]

  return (
    <Pencere baslikKimligi="aktivite-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className={`akt akt-${tur} aktivite-ustu`}>
          {!skor && <AktiviteCizimi tur={tur} />}
          <h1 id="aktivite-basligi">{tur === 'ozel' ? 'Özel aktivite' : AKTIVITE_ADLARI[tur]}</h1>
          <p className="gun-yazisi">{gunYazisi}</p>
          {hizBirimi && (
            <p className="aktivite-sayisi">
              {('veri' in sonuc && hizi(sonuc.veri)) || '–'} <small>{hizBirimi}</small>
            </p>
          )}
          {skor && (
            <div className="saha-alani">
              <AktiviteCizimi tur={tur} />
              <div className="skor">
                {skor.map((taraf) => (
                  <Skor key={taraf.ad} {...taraf} birim={spor?.skor?.birim} />
                ))}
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
          {spor && spor.cesitler.length > 0 && (
            <fieldset className="alan">
              <legend>Çeşit (isteğe bağlı)</legend>
              <div className="secenekler cesitler">
                {spor.cesitler.map((cesit) => (
                  <label key={cesit}>
                    {/* Seçili olana yeniden dokununca seçim kalkar. */}
                    <input
                      type="checkbox"
                      checked={taslak.cesit === cesit}
                      onChange={(olay) => degistir({ cesit: olay.target.checked ? cesit : '' })}
                    />
                    {cesit}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {spor?.sayilan.map((olcu) => <Sayac key={olcu} {...sporSayisi(olcu)} />)}
          {spor?.yazilan.map((olcu) => (
            <Kutu
              key={olcu}
              alan={olcu}
              ad={`${OLCULER[olcu].ad.replace(')', '')}${OLCULER[olcu].ad.includes('(') ? ', ' : ' ('}isteğe bağlı)`}
              deger={taslak.yazilar[olcu] ?? ''}
              hata={hata?.alan === olcu ? hata.hata : ''}
              degistir={(deger) => degistir({ yazilar: { ...taslak.yazilar, [olcu]: deger } })}
              inputMode={OLCULER[olcu].ondalikli ? 'decimal' : 'numeric'}
            />
          ))}
          {tur === 'ozel' && kutu('ad', 'Ad', { inputMode: 'text' })}
          {tur === 'kosu' && kutu('mesafe', 'Mesafe (km)')}
          {tur === 'kosu' ? (
            <div className="ikili">
              {kutu('dakika', 'Süre (dakika)', { inputMode: 'numeric' })}
              {kutu('saniye', 'Saniye', { inputMode: 'numeric' })}
            </div>
          ) : (
            tur !== 'dinlenme' &&
            kutu('dakika', skor ? 'Süre (dakika, isteğe bağlı)' : 'Süre (dakika)', {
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

/** Yazarken üstte görünen tempo veya hız */
function hizi(veri: AktiviteVerisi): string | undefined {
  if (veri.tur === 'kosu') return tempoYazisi(veri.sure, veri.mesafe)
  return 'olculer' in veri ? sporHizi(veri) : undefined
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

const EN_COK_SAYI = 199

/** Büyük skor tek tek artırılmasın diye sayının kendisi de yazılabilir. */
function SayiKutusu({ ad, deger, degistir }: SayiOzellikleri) {
  return (
    <input
      className="sayi-kutusu"
      aria-label={ad}
      inputMode="numeric"
      autoComplete="off"
      value={deger}
      onFocus={(olay) => olay.target.select()}
      onChange={(olay) => {
        const rakamlar = olay.target.value.replace(/\D/g, '')
        degistir(Math.min(EN_COK_SAYI, Number(rakamlar)))
      }}
    />
  )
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
      disabled={deger >= EN_COK_SAYI}
      onClick={() => degistir(deger + 1)}
    >
      <Ikon ad="arti" boyut={22} />
    </button>
  )
}

/** Sahanın üstündeki skorun bir yarısı */
function Skor({ birim, ...ozellikler }: SayiOzellikleri & { birim?: string }) {
  return (
    <div role="group" aria-label={ozellikler.ad}>
      <span className="aktivite-adi skor-adi">
        {ozellikler.ad}
        {birim && ` (${birim})`}
      </span>
      <SayiKutusu {...ozellikler} />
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
      <SayiKutusu {...ozellikler} />
      <Arti {...ozellikler} />
    </div>
  )
}
