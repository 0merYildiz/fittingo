import { useEffect, useRef, useState, type FormEvent } from 'react'
import { BesinSecimi } from './BesinSecimi'
import { miktarinDegerleri, tarifKopyasiMi } from './hesap'
import { kaloriGoster } from './metin'
import { DegerListesi, MiktarFormu, miktarYazisi } from './MiktarFormu'
import { Pencere, Soru } from './Pencere'
import {
  porsiyonOnizlemesi,
  tarifiDenetle,
  tarifTaslagiOlustur,
  type TarifHatalari,
} from './tarif'
import { tarifEkle, tarifGuncelle, tarifSil, type Malzeme, type Tarif } from './veritabani'

interface Ozellikler {
  /** null: yeni tarif */
  tarif: Tarif | null
  kapat: () => void
  /** Kayıt eklenince, değişince veya silinince çağrılır. */
  degisti: () => void
}

export function TarifFormu({ tarif, kapat, degisti }: Ozellikler) {
  const pencere = useRef<HTMLDialogElement>(null)
  const [ilkTaslak] = useState(() => tarifTaslagiOlustur(tarif))
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hatalar, setHatalar] = useState<TarifHatalari>({})
  const [hataliDeneme, setHataliDeneme] = useState(0)
  const [genelHata, setGenelHata] = useState('')
  const [soru, setSoru] = useState<'sil' | 'vazgec'>()
  const [mesgul, setMesgul] = useState(false)
  // Üstte açılan pencere: yeni malzeme veya sırası verilen malzemenin miktarı
  const [malzemeFormu, setMalzemeFormu] = useState<'yeni' | number>()

  // Hatalı bir kayıt denemesinden sonra ilk hatalı yere götürür.
  useEffect(() => {
    pencere.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [hataliDeneme])

  function malzemeleriDegistir(degistir: (malzemeler: Malzeme[]) => Malzeme[]) {
    setTaslak((onceki) => ({ ...onceki, malzemeler: degistir(onceki.malzemeler) }))
    setHatalar(({ malzemeler, pismisAgirlik, ...kalan }) => kalan)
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
    const sonuc = tarifiDenetle(taslak)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      setHataliDeneme((onceki) => onceki + 1)
      return
    }
    setHatalar({})
    void calistir(
      () => (tarif ? tarifGuncelle({ ...tarif, ...sonuc.veri }) : tarifEkle(sonuc.veri)),
      'Kaydedilemedi. Yeniden dene.',
    )
  }

  function kutu(alan: 'ad' | 'porsiyonSayisi' | 'pismisAgirlik', etiket: string, ornek: string) {
    const hata = hatalar[alan]
    const sayi = alan !== 'ad'
    return (
      <div className="alan">
        <label htmlFor={`tarif-${alan}`}>{etiket}</label>
        <input
          id={`tarif-${alan}`}
          value={taslak[alan]}
          onChange={(olay) => {
            const { value } = olay.target
            setTaslak((onceki) => ({ ...onceki, [alan]: value }))
            setHatalar((onceki) => ({ ...onceki, [alan]: undefined }))
          }}
          inputMode={sayi ? 'decimal' : 'text'}
          maxLength={sayi ? 10 : 80}
          placeholder={ornek}
          autoComplete="off"
          aria-invalid={hata ? true : undefined}
          aria-describedby={hata ? `tarif-${alan}-hata` : undefined}
        />
        {hata && (
          <p className="hata" id={`tarif-${alan}-hata`}>
            {hata}
          </p>
        )}
      </div>
    )
  }

  const acikMalzeme = typeof malzemeFormu === 'number' ? taslak.malzemeler[malzemeFormu] : undefined

  return (
    <>
      <Pencere ref={pencere} baslikKimligi="tarif-formu-basligi" vazgec={vazgec}>
        <form onSubmit={kaydet} noValidate>
          <header className="ust">
            <h1 id="tarif-formu-basligi">{tarif ? 'Tarifi düzenle' : 'Yeni tarif'}</h1>
          </header>

          <div className="kaydirilan">
            {kutu('ad', 'Ad', 'Örneğin mercimek çorbası')}

            <h2>Malzemeler</h2>
            <ul className="malzemeler satirlar">
              {taslak.malzemeler.map((malzeme, sira) => (
                <li key={sira}>
                  <button type="button" className="ogun-kaydi" onClick={() => setMalzemeFormu(sira)}>
                    <span>
                      <span className="besin-adi">{malzeme.kopya.ad}</span>
                      <span className="soluk">{miktarYazisi(malzeme.kopya, malzeme.miktar)}</span>
                    </span>
                    <span>
                      {kaloriGoster(miktarinDegerleri(malzeme.kopya, malzeme.miktar).kalori)} kcal
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="alan">
              <button
                type="button"
                className="ikincil"
                aria-invalid={hatalar.malzemeler ? true : undefined}
                aria-describedby={hatalar.malzemeler ? 'tarif-malzemeler-hata' : undefined}
                onClick={() => setMalzemeFormu('yeni')}
              >
                Malzeme ekle
              </button>
              {hatalar.malzemeler && (
                <p className="hata" id="tarif-malzemeler-hata">
                  {hatalar.malzemeler}
                </p>
              )}
            </div>

            <h2>Pişince</h2>
            <div className="ikili">
              {kutu('porsiyonSayisi', 'Kaç porsiyon çıktı?', 'Örneğin 4')}
              {kutu('pismisAgirlik', 'Pişmiş ağırlık (g)', 'İsteğe bağlı')}
            </div>
            <p className="soluk form-aciklamasi">
              Yemeğin tamamını tencere olmadan tartarsan öğüne gramla da ekleyebilirsin.
            </p>

            <h2>1 porsiyonun değerleri</h2>
            <DegerListesi ad="1 porsiyonun değerleri" degerler={porsiyonOnizlemesi(taslak)} />

            {tarif && (
              <button type="button" className="sil-dugmesi" onClick={() => setSoru('sil')}>
                Tarifi sil
              </button>
            )}
          </div>

          <div className="alt-islem alt-kenar">
            {genelHata && (
              <p className="hata" role="alert">
                {genelHata}
              </p>
            )}
            {soru === 'sil' && tarif ? (
              <Soru
                yazi={`"${tarif.ad}" silinsin mi? Geri alınamaz.`}
                onayYazisi="Sil"
                mesgul={mesgul}
                geriDon={() => setSoru(undefined)}
                onayla={() => void calistir(() => tarifSil(tarif.id), 'Silinemedi. Yeniden dene.')}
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

      {malzemeFormu === 'yeni' && (
        <BesinSecimi
          yer="Malzeme"
          tariflerDahil={false}
          kaydetYazisi="Tarife ekle"
          kapat={() => setMalzemeFormu(undefined)}
          kaydet={async (besinId, kopya, miktar) => {
            if (tarifKopyasiMi(kopya)) throw new Error('Tarif malzeme olamaz')
            malzemeleriDegistir((onceki) => [...onceki, { besinId, kopya, miktar }])
          }}
          bitti={() => setMalzemeFormu(undefined)}
        />
      )}
      {acikMalzeme && (
        <MiktarFormu
          baslik="Malzemeyi düzenle"
          kopya={acikMalzeme.kopya}
          ilkMiktar={acikMalzeme.miktar}
          vazgecYazisi="Vazgeç"
          kaydetYazisi="Tamam"
          vazgec={() => setMalzemeFormu(undefined)}
          kaydet={async (miktar) =>
            malzemeleriDegistir((onceki) =>
              onceki.map((malzeme, sira) => (sira === malzemeFormu ? { ...malzeme, miktar } : malzeme)),
            )
          }
          silme={{
            dugme: 'Malzemeyi çıkar',
            soru: `"${acikMalzeme.kopya.ad}" tariften çıkarılsın mı?`,
            onay: 'Çıkar',
            sil: async () => malzemeleriDegistir((onceki) => onceki.filter((_, sira) => sira !== malzemeFormu)),
          }}
          degisti={() => setMalzemeFormu(undefined)}
        />
      )}
    </>
  )
}
