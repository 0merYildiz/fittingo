import { useEffect, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { besinKopyala } from './hesap'
import { MiktarFormu } from './MiktarFormu'
import { Pencere } from './Pencere'
import { tarifKopyala } from './tarif'
import {
  besinleriGetir,
  tarifleriGetir,
  type Besin,
  type Kopya,
  type Miktar,
  type Tarif,
} from './veritabani'

interface Ozellikler {
  /** Başlıkta görünen yer: "Kahvaltı" veya "Malzeme" */
  yer: string
  /** Tarifler de seçilebilsin mi? Bir tarif başka tarifin malzemesi olamaz. */
  tariflerDahil: boolean
  kaydetYazisi?: string
  kapat: () => void
  kaydet: (kaynakId: string, kopya: Kopya, miktar: Miktar) => Promise<void>
  /** Kaydetme bitince çağrılır. */
  bitti: () => void
}

/** Önce besin veya tarif seçilir, sonra miktar girilir. */
export function BesinSecimi({ yer, tariflerDahil, kaydetYazisi, kapat, kaydet, bitti }: Ozellikler) {
  const [liste, setListe] = useState<(Besin | Tarif)[]>()
  const [arama, setArama] = useState('')
  const [secilen, setSecilen] = useState<{ id: string; kopya: Kopya }>()
  // undefined: form kapalı, null: yeni besin, Besin: eksik değerleri tamamlama
  const [formdaki, setFormdaki] = useState<Besin | null>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      const besinler = await besinleriGetir()
      const tarifler = tariflerDahil ? await tarifleriGetir() : []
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
    if ('malzemeler' in kaynak) {
      setSecilen({ id: kaynak.id, kopya: tarifKopyala(kaynak) })
      return
    }
    const kopya = besinKopyala(kaynak)
    if (kopya) setSecilen({ id: kaynak.id, kopya })
    else setFormdaki(kaynak)
  }

  if (secilen) {
    return (
      <MiktarFormu
        baslik={`${yer}: miktar`}
        kopya={secilen.kopya}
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
