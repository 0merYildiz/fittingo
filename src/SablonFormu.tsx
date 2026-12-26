import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  sablonuDenetle,
  sablonunHareketleri,
  tasi,
  TUR_ADLARI,
  type SablonHatalari,
} from './antrenman'
import { AramaKutusu } from './BesinListesi'
import { FormAlti, useFormIslemi } from './FormAlti'
import { HareketFormu } from './HareketFormu'
import { HareketListesi } from './HareketListesi'
import { Pencere } from './Pencere'
import {
  sablonEkle,
  sablonGuncelle,
  sablonSil,
  type Hareket,
  type Sablon,
  type SablonVerisi,
} from './veritabani'

interface Ozellikler {
  /** null: yeni şablon */
  sablon: Sablon | null
  sablonlar: Sablon[]
  hareketler: Hareket[]
  /** Şablon hazırlarken yeni hareket eklenince listeyi yeniden okur. */
  hareketEklendi: () => Promise<void>
  kapat: () => void
  /** Kayıt eklenince, değişince veya silinince çağrılır. */
  degisti: () => void
}

export function SablonFormu(ozellikler: Ozellikler) {
  const { sablon, sablonlar, hareketler, hareketEklendi, kapat, degisti } = ozellikler
  const pencere = useRef<HTMLDialogElement>(null)
  const [ilkTaslak] = useState<SablonVerisi>({
    ad: sablon?.ad ?? '',
    hareketler: sablon?.hareketler ?? [],
  })
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hatalar, setHatalar] = useState<SablonHatalari>({})
  const [hataliDeneme, setHataliDeneme] = useState(0)
  const [seciliyor, setSeciliyor] = useState(false)
  const islem = useFormIslemi()

  // Hatalı bir kayıt denemesinden sonra ilk hatalı yere götürür.
  useEffect(() => {
    pencere.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [hataliDeneme])

  function hareketleriDegistir(degistir: (idler: string[]) => string[]) {
    setTaslak((onceki) => ({ ...onceki, hareketler: degistir(onceki.hareketler) }))
    setHatalar(({ ad }) => ({ ad }))
  }

  function vazgec() {
    if (JSON.stringify(taslak) !== JSON.stringify(ilkTaslak)) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = sablonuDenetle(taslak, sablon?.id, sablonlar)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      setHataliDeneme((onceki) => onceki + 1)
      return
    }
    void islem.calistir(async () => {
      if (sablon) await sablonGuncelle({ ...sablon, ...sonuc.veri })
      else await sablonEkle(sonuc.veri)
      degisti()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  const secilenler = sablonunHareketleri(taslak.hareketler, hareketler)

  return (
    <>
      <Pencere ref={pencere} baslikKimligi="sablon-formu-basligi" vazgec={vazgec}>
        <form onSubmit={kaydet} noValidate>
          <header className="ust">
            <h1 id="sablon-formu-basligi">{sablon ? 'Şablonu düzenle' : 'Yeni şablon'}</h1>
          </header>
          <div className="kaydirilan">
            <div className="alan">
              <label htmlFor="sablon-ad">Ad</label>
              <input
                id="sablon-ad"
                value={taslak.ad}
                onChange={(olay) => {
                  const ad = olay.target.value
                  setTaslak((onceki) => ({ ...onceki, ad }))
                  setHatalar(({ hareketler }) => ({ hareketler }))
                }}
                maxLength={80}
                placeholder="Örneğin itiş günü"
                autoComplete="off"
                aria-invalid={hatalar.ad ? true : undefined}
                aria-describedby={hatalar.ad ? 'sablon-ad-hatasi' : undefined}
              />
              {hatalar.ad && (
                <p className="hata" id="sablon-ad-hatasi">
                  {hatalar.ad}
                </p>
              )}
            </div>

            <h2>Hareketler</h2>
            <ol className="sirali">
              {secilenler.map((hareket, sira) => (
                <li key={hareket.id}>
                  <span>
                    <span className="besin-adi">{hareket.ad}</span>
                    <span className="soluk">{TUR_ADLARI[hareket.tur]}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`${hareket.ad}, yukarı taşı`}
                    disabled={sira === 0}
                    onClick={() => hareketleriDegistir((idler) => tasi(idler, sira, -1))}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`${hareket.ad}, aşağı taşı`}
                    disabled={sira === secilenler.length - 1}
                    onClick={() => hareketleriDegistir((idler) => tasi(idler, sira, 1))}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="cikar"
                    aria-label={`${hareket.ad}, şablondan çıkar`}
                    onClick={() =>
                      hareketleriDegistir((idler) => idler.filter((id) => id !== hareket.id))
                    }
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ol>
            <div className="alan">
              <button
                type="button"
                className="ikincil"
                aria-invalid={hatalar.hareketler ? true : undefined}
                aria-describedby={hatalar.hareketler ? 'sablon-hareket-hatasi' : undefined}
                onClick={() => setSeciliyor(true)}
              >
                Hareket ekle
              </button>
              {hatalar.hareketler && (
                <p className="hata" id="sablon-hareket-hatasi">
                  {hatalar.hareketler}
                </p>
              )}
            </div>

            {sablon && (
              <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
                Şablonu sil
              </button>
            )}
          </div>
          <FormAlti
            islem={islem}
            vazgec={vazgec}
            kapat={kapat}
            silSorusu={`"${sablon?.ad}" silinsin mi? Hareketlerin silinmez. Geri alınamaz.`}
            sil={async () => {
              if (!sablon) return
              await sablonSil(sablon.id)
              degisti()
            }}
          />
        </form>
      </Pencere>
      {seciliyor && (
        <HareketSecimi
          hareketler={hareketler}
          secililer={taslak.hareketler}
          degistir={(id) =>
            hareketleriDegistir((idler) =>
              idler.includes(id) ? idler.filter((diger) => diger !== id) : [...idler, id],
            )
          }
          hareketEklendi={hareketEklendi}
          kapat={() => setSeciliyor(false)}
        />
      )}
    </>
  )
}

interface SecimOzellikleri {
  hareketler: Hareket[]
  secililer: string[]
  /** Seçili değilse ekler, seçiliyse çıkarır. */
  degistir: (id: string) => void
  hareketEklendi: () => Promise<void>
  kapat: () => void
}

/** Şablona girecek hareketler art arda işaretlenir. */
function HareketSecimi({
  hareketler,
  secililer,
  degistir,
  hareketEklendi,
  kapat,
}: SecimOzellikleri) {
  const [arama, setArama] = useState('')
  const [yeni, setYeni] = useState(false)

  return (
    <>
      <Pencere baslikKimligi="hareket-secme-basligi" vazgec={kapat}>
        <div className="pencere-ici">
          <header className="ust">
            <h1 id="hareket-secme-basligi">Hareket seç</h1>
            <AramaKutusu arama={arama} degistir={setArama} yazi="Hareket ara" />
          </header>
          <div className="kaydirilan">
            <HareketListesi
              hareketler={hareketler}
              arama={arama}
              secililer={secililer}
              sec={(hareket) => degistir(hareket.id)}
            />
          </div>
          <div className="alt-islem alt-kenar ikili">
            <button type="button" className="ikincil" onClick={() => setYeni(true)}>
              Yeni hareket
            </button>
            <button type="button" className="ana-dugme" onClick={kapat}>
              Tamam ({secililer.length})
            </button>
          </div>
        </div>
      </Pencere>
      {yeni && (
        <HareketFormu
          hareket={null}
          hareketler={hareketler}
          sablonlar={[]}
          kapat={() => setYeni(false)}
          degisti={(id) => {
            // Şablon hazırlarken eklenen hareket işaretli gelir.
            void hareketEklendi().then(() => degistir(id))
            setArama('')
            setYeni(false)
          }}
        />
      )}
    </>
  )
}
