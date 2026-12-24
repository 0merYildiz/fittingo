import { useEffect, useState, type FormEvent } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { besinKopyala, miktarinDegerleri, miktariDenetle, ogunKaydiOlustur } from './hesap'
import { kaloriGoster, sayiGoster, sayiYaz } from './metin'
import { Pencere, Soru } from './Pencere'
import {
  besinleriGetir,
  ogunKaydiEkle,
  ogunKaydiGuncelle,
  ogunKaydiSil,
  type Besin,
  type BesinKopyasi,
  type Miktar,
  type OgunKaydi,
  type OgunTuru,
} from './veritabani'

interface EklemeOzellikleri {
  gun: string
  ogun: OgunTuru
  ogunAdi: string
  kapat: () => void
  degisti: () => void
}

/** Öğüne ekleme: önce besin seçilir, sonra miktar girilir. */
export function OgunEkle({ gun, ogun, ogunAdi, kapat, degisti }: EklemeOzellikleri) {
  const [besinler, setBesinler] = useState<Besin[]>()
  const [arama, setArama] = useState('')
  const [secilen, setSecilen] = useState<{ besinId: string; kopya: BesinKopyasi }>()
  // undefined: form kapalı, null: yeni besin, Besin: eksik değerleri tamamlama
  const [formdaki, setFormdaki] = useState<Besin | null>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      setBesinler(await besinleriGetir())
      setHata('')
    } catch {
      setHata('Besinler okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  useEffect(() => {
    void yenile()
  }, [])

  function sec(besin: Besin) {
    const kopya = besinKopyala(besin)
    if (kopya) setSecilen({ besinId: besin.id, kopya })
    else setFormdaki(besin)
  }

  if (secilen) {
    return (
      <MiktarFormu
        baslik={`${ogunAdi}: miktar`}
        kopya={secilen.kopya}
        vazgecYazisi="Geri"
        vazgec={() => setSecilen(undefined)}
        kaydet={(miktar) =>
          ogunKaydiEkle(ogunKaydiOlustur(gun, ogun, secilen.besinId, secilen.kopya, miktar))
        }
        degisti={degisti}
      />
    )
  }

  return (
    <>
      <Pencere baslikKimligi="besin-secme-basligi" vazgec={kapat}>
        <div className="pencere-ici">
          <header className="ust">
            <h1 id="besin-secme-basligi">{ogunAdi}: besin seç</h1>
            <AramaKutusu arama={arama} degistir={setArama} />
          </header>
          <div className="kaydirilan">
            {hata && (
              <p className="hata" role="alert">
                {hata}
              </p>
            )}
            <BesinListesi besinler={besinler} arama={arama} sec={sec} favorilerUstte />
          </div>
          <div className="alt-islem alt-kenar ikili">
            <button type="button" className="ikincil" onClick={kapat}>
              Vazgeç
            </button>
            <button type="button" className="ana-dugme" onClick={() => setFormdaki(null)}>
              Yeni besin
            </button>
          </div>
        </div>
      </Pencere>
      {formdaki !== undefined && (
        <BesinFormu
          besin={formdaki}
          kapat={() => setFormdaki(undefined)}
          degisti={() => {
            setFormdaki(undefined)
            void yenile()
          }}
        />
      )}
    </>
  )
}

interface DuzenlemeOzellikleri {
  kayit: OgunKaydi
  kapat: () => void
  degisti: () => void
}

/** Kayıtlı öğünün miktarı, kayıttaki eski besin değerleriyle düzeltilir. */
export function OgunDuzenle({ kayit, kapat, degisti }: DuzenlemeOzellikleri) {
  return (
    <MiktarFormu
      baslik="Kaydı düzenle"
      kopya={kayit.kopya}
      ilkMiktar={kayit.miktar}
      vazgecYazisi="Vazgeç"
      vazgec={kapat}
      kaydet={(miktar) =>
        ogunKaydiGuncelle({ ...kayit, miktar, toplam: miktarinDegerleri(kayit.kopya, miktar) })
      }
      sil={() => ogunKaydiSil(kayit.id)}
      degisti={degisti}
    />
  )
}

interface MiktarOzellikleri {
  baslik: string
  kopya: BesinKopyasi
  ilkMiktar?: Miktar
  vazgecYazisi: string
  vazgec: () => void
  kaydet: (miktar: Miktar) => Promise<void>
  sil?: () => Promise<void>
  degisti: () => void
}

function MiktarFormu({
  baslik,
  kopya,
  ilkMiktar,
  vazgecYazisi,
  vazgec,
  kaydet,
  sil,
  degisti,
}: MiktarOzellikleri) {
  const { birim, porsiyon } = kopya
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
          {porsiyon && (
            <fieldset className="alan">
              <legend>
                1 {porsiyon.ad} = {sayiGoster(porsiyon.miktar)} {birim}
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
          <dl className="degerler" aria-label="Bu miktarın değerleri">
            <Deger ad="Kalori" yazi={degerler && `${kaloriGoster(degerler.kalori)} kcal`} />
            <Deger ad="Protein" yazi={degerler && `${sayiGoster(degerler.protein)} g`} />
            <Deger ad="Karbonhidrat" yazi={degerler && `${sayiGoster(degerler.karbonhidrat)} g`} />
            <Deger ad="Yağ" yazi={degerler && `${sayiGoster(degerler.yag)} g`} />
          </dl>
          {sil && (
            <button type="button" className="sil-dugmesi" onClick={() => setSiliniyor(true)}>
              Kaydı sil
            </button>
          )}
        </div>
        <div className="alt-islem alt-kenar">
          {siliniyor && sil ? (
            <Soru
              yazi={`"${kopya.ad}" bu öğünden silinsin mi?`}
              onayYazisi="Sil"
              mesgul={mesgul}
              geriDon={() => setSiliniyor(false)}
              onayla={() => void calistir(sil, 'Silinemedi. Yeniden dene.')}
            />
          ) : (
            <div className="ikili">
              <button type="button" className="ikincil" onClick={vazgec}>
                {vazgecYazisi}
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

function Deger({ ad, yazi }: { ad: string; yazi: string | null }) {
  return (
    <div>
      <dt>{ad}</dt>
      <dd>{yazi ?? '–'}</dd>
    </div>
  )
}
