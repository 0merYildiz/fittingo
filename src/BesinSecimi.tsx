import { useEffect, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { miktarinDegerleri } from './hesap'
import { Ikon } from './Ikon'
import { kaloriGoster } from './metin'
import { MiktarFormu, miktarYazisi } from './MiktarFormu'
import { Pencere } from './Pencere'
import { kaynagiKopyala, sonMiktarlar, sonYenenler, uygunMiktar, type SonYenen } from './sonYenenler'
import {
  besinleriGetir,
  butunOgunKayitlariniGetir,
  tarifleriGetir,
  type Besin,
  type Kopya,
  type Miktar,
  type Tarif,
} from './veritabani'

interface Ozellikler {
  /** Başlıkta görünen yer: "Kahvaltı" veya "Malzeme" */
  yer: string
  /** Öğüne eklerken tarifler ve son yenenler de çıkar. Bir tarif başka tarifin malzemesi olamaz. */
  ogune: boolean
  /** Verilirse listenin üstünde başka günden kopyalama düğmesi çıkar. */
  kopyala?: () => void
  kaydetYazisi?: string
  kapat: () => void
  kaydet: (kaynakId: string, kopya: Kopya, miktar: Miktar) => Promise<void>
  /** Kaydetme bitince çağrılır. */
  bitti: () => void
}

/** Önce besin veya tarif seçilir, sonra miktar girilir. */
export function BesinSecimi({ yer, ogune, kopyala, kaydetYazisi, kapat, kaydet, bitti }: Ozellikler) {
  const [liste, setListe] = useState<(Besin | Tarif)[]>()
  const [arama, setArama] = useState('')
  const [miktarlar, setMiktarlar] = useState(new Map<string, Miktar>())
  const [secilen, setSecilen] = useState<{ id: string; kopya: Kopya; ilkMiktar?: Miktar }>()
  // undefined: form kapalı, null: yeni besin, Besin: eksik değerleri tamamlama
  const [formdaki, setFormdaki] = useState<Besin | null>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      const besinler = await besinleriGetir()
      const tarifler = ogune ? await tarifleriGetir() : []
      if (ogune) setMiktarlar(sonMiktarlar(await butunOgunKayitlariniGetir()))
      setListe([...besinler, ...tarifler].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')))
      setHata('')
    } catch {
      setHata('Besinler okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  useEffect(() => {
    void yenile()
  }, [])

  function sec(kaynak: Besin | Tarif) {
    const kopya = kaynagiKopyala(kaynak)
    if (kopya) {
      setSecilen({ id: kaynak.id, kopya, ilkMiktar: uygunMiktar(kopya, miktarlar.get(kaynak.id)) })
    } else if (!('malzemeler' in kaynak)) setFormdaki(kaynak)
  }

  if (secilen) {
    return (
      <MiktarFormu
        baslik={`${yer}: miktar`}
        kopya={secilen.kopya}
        ilkMiktar={secilen.ilkMiktar}
        vazgecYazisi="Geri"
        kaydetYazisi={kaydetYazisi}
        vazgec={() => setSecilen(undefined)}
        kaydet={(miktar) => kaydet(secilen.id, secilen.kopya, miktar)}
        degisti={bitti}
      />
    )
  }

  return (
    <>
      <Pencere baslikKimligi="besin-secme-basligi" vazgec={kapat}>
        <div className="pencere-ici">
          <header className="ust">
            <h1 id="besin-secme-basligi">{yer}: besin seç</h1>
            <AramaKutusu arama={arama} degistir={setArama} yazi="Besin ara" />
          </header>
          <div className="kaydirilan">
            {hata && (
              <p className="hata" role="alert">
                {hata}
              </p>
            )}
            {kopyala && liste && !arama.trim() && (
              <button type="button" className="kopyala-dugmesi" onClick={kopyala}>
                Başka günden kopyala
                <Ikon ad="sag" boyut={20} />
              </button>
            )}
            {liste && !arama.trim() && <SonYenenler sonlar={sonYenenler(liste, miktarlar)} sec={sec} />}
            <BesinListesi liste={liste} arama={arama} sec={sec} favorilerUstte />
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

interface SonYenenlerOzellikleri {
  sonlar: SonYenen<Besin | Tarif>[]
  sec: (kaynak: Besin | Tarif) => void
}

/** Listenin üstündeki kısa yol; miktar ekranı burada yazan miktarla açılır. */
function SonYenenler({ sonlar, sec }: SonYenenlerOzellikleri) {
  if (sonlar.length === 0) return null
  return (
    <section className="son-yenenler" aria-labelledby="son-yenenler-basligi">
      <h2 className="liste-basligi" id="son-yenenler-basligi">
        Son yediklerin
      </h2>
      <ul>
        {sonlar.map(({ kaynak, kopya, miktar }) => (
          <li key={kaynak.id}>
            <button type="button" onClick={() => sec(kaynak)}>
              <span className="besin-adi">{kaynak.ad}</span>
              {miktar && (
                <span className="soluk">
                  <span>{miktarYazisi(kopya, miktar)},</span>{' '}
                  <span>{kaloriGoster(miktarinDegerleri(kopya, miktar).kalori)} kcal</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
