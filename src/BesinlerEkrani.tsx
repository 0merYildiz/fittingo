import { useEffect, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { besinleriGetir, favoriYap, type Besin } from './veritabani'

export function BesinlerEkrani({ acik }: { acik: boolean }) {
  const [besinler, setBesinler] = useState<Besin[]>()
  const [arama, setArama] = useState('')
  // undefined: form kapalı, null: yeni besin, Besin: düzenleme
  const [formdaki, setFormdaki] = useState<Besin | null>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      setBesinler(await besinleriGetir())
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  async function favoriDegistir(besin: Besin) {
    try {
      await favoriYap(besin.id, !besin.favori)
    } catch {
      setHata('Favori değiştirilemedi. Yeniden dene.')
      return
    }
    await yenile()
  }

  // Öğüne eklerken de besin girilebildiği için sekme her açıldığında liste yenilenir.
  useEffect(() => {
    if (acik) void yenile()
  }, [acik])

  return (
    <>
      <header className="ust">
        <h1>Besinler</h1>
        <AramaKutusu arama={arama} degistir={setArama} />
      </header>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        <BesinListesi
          besinler={besinler}
          arama={arama}
          sec={setFormdaki}
          favoriDegistir={(besin) => void favoriDegistir(besin)}
        />
      </div>

      <div className="alt-islem">
        <button type="button" className="ana-dugme" onClick={() => setFormdaki(null)}>
          Besin ekle
        </button>
      </div>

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
