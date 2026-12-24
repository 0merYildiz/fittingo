import { useEffect, useState, type FormEvent } from 'react'
import { besinEkle, besinleriGetir, type Besin } from './veritabani'

export function App() {
  // undefined: kayıtlar henüz okunmadı
  const [besinler, setBesinler] = useState<Besin[]>()
  const [ad, setAd] = useState('')
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')

  useEffect(() => {
    besinleriGetir()
      .then(setBesinler)
      .catch(() => setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'))
  }, [])

  async function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const temizAd = ad.trim()
    if (!temizAd || kaydediliyor) return

    setKaydediliyor(true)
    setHata('')
    try {
      await besinEkle(temizAd)
      setAd('')
      setBesinler(await besinleriGetir())
    } catch {
      setHata('Kaydedilemedi. Yeniden dene.')
    } finally {
      setKaydediliyor(false)
    }
  }

  return (
    <div className="uygulama">
      <main>
        <h1>Besinler</h1>
        {besinler?.length === 0 && <p className="bos">Henüz besin yok. İlkini aşağıya yaz.</p>}
        {besinler && besinler.length > 0 && (
          <ul>
            {besinler.map((besin) => (
              <li key={besin.id}>{besin.ad}</li>
            ))}
          </ul>
        )}
      </main>

      <form onSubmit={kaydet}>
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        <label htmlFor="besin-adi">Besin adı</label>
        <div className="satir">
          <input
            id="besin-adi"
            value={ad}
            onChange={(olay) => setAd(olay.target.value)}
            placeholder="Örneğin yulaf"
            maxLength={80}
            autoComplete="off"
            enterKeyHint="done"
          />
          <button type="submit" disabled={!ad.trim() || kaydediliyor}>
            Kaydet
          </button>
        </div>
      </form>
    </div>
  )
}
