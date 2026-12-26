import { useEffect, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { TarifFormu } from './TarifFormu'
import {
  besinleriGetir,
  favoriYap,
  tarifFavoriYap,
  tarifleriGetir,
  type Besin,
  type Tarif,
} from './veritabani'

// null: yeni kayıt
type AcikForm = { tur: 'besin'; besin: Besin | null } | { tur: 'tarif'; tarif: Tarif | null }

export function BesinlerEkrani({ acik }: { acik: boolean }) {
  const [bolum, setBolum] = useState<'besin' | 'tarif'>('besin')
  const [besinler, setBesinler] = useState<Besin[]>()
  const [tarifler, setTarifler] = useState<Tarif[]>()
  const [arama, setArama] = useState('')
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      setBesinler(await besinleriGetir())
      setTarifler(await tarifleriGetir())
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  async function favoriDegistir(islem: Promise<void>) {
    try {
      await islem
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

  const kapat = () => setForm(undefined)
  const degisti = () => {
    setForm(undefined)
    void yenile()
  }

  return (
    <>
      <header className="ust">
        <h1>Besinler</h1>
        <div className="secenekler bolum-secimi" role="radiogroup" aria-label="Bölüm">
          {(['besin', 'tarif'] as const).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="besin-bolumu"
                checked={bolum === secenek}
                onChange={() => setBolum(secenek)}
              />
              {secenek === 'besin' ? 'Besinler' : 'Tarifler'}
            </label>
          ))}
        </div>
        <AramaKutusu
          arama={arama}
          degistir={setArama}
          yazi={bolum === 'besin' ? 'Besin ara' : 'Tarif ara'}
        />
      </header>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {bolum === 'besin' ? (
          <BesinListesi
            liste={besinler}
            arama={arama}
            sec={(besin) => setForm({ tur: 'besin', besin })}
            favoriDegistir={(besin) => void favoriDegistir(favoriYap(besin.id, !besin.favori))}
          />
        ) : (
          <BesinListesi
            liste={tarifler}
            arama={arama}
            sec={(tarif) => setForm({ tur: 'tarif', tarif })}
            favoriDegistir={(tarif) => void favoriDegistir(tarifFavoriYap(tarif.id, !tarif.favori))}
            bosYazisi="Henüz tarif yok. İlkini aşağıdan ekle."
          />
        )}
      </div>

      <div className="alt-islem">
        <button
          type="button"
          className="ana-dugme"
          onClick={() =>
            setForm(bolum === 'besin' ? { tur: 'besin', besin: null } : { tur: 'tarif', tarif: null })
          }
        >
          {bolum === 'besin' ? 'Besin ekle' : 'Tarif ekle'}
        </button>
      </div>

      {form?.tur === 'besin' && <BesinFormu besin={form.besin} kapat={kapat} degisti={degisti} />}
      {form?.tur === 'tarif' && <TarifFormu tarif={form.tarif} kapat={kapat} degisti={degisti} />}
    </>
  )
}
