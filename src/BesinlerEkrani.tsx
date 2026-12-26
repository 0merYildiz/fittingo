import { useEffect, useRef, useState } from 'react'
import { BesinFormu } from './BesinFormu'
import { AramaKutusu, BesinListesi } from './BesinListesi'
import { BesinRaflari, RafSayfasi } from './BesinRaflari'
import { rafBilgisi, raftakiler, type RafKimligi } from './kategoriler'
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

interface Ozellikler {
  acik: boolean
  /** Ekranın en üstündeki renk değişince çağrılır; telefonun saat satırı ona uyar. */
  ustRenkDegisti: (renk: string) => void
}

export function BesinlerEkrani({ acik, ustRenkDegisti }: Ozellikler) {
  const [bolum, setBolum] = useState<'besin' | 'tarif'>('besin')
  const [besinler, setBesinler] = useState<Besin[]>()
  const [tarifler, setTarifler] = useState<Tarif[]>()
  const [arama, setArama] = useState('')
  // undefined: kategori kutuları görünür
  const [raf, setRaf] = useState<RafKimligi>()
  const kaydirma = useRef(0)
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

  useEffect(() => {
    ustRenkDegisti(raf === undefined ? '--zemin' : rafBilgisi(raf).renk)
  }, [raf, ustRenkDegisti])

  const kapat = () => setForm(undefined)
  const degisti = () => {
    setForm(undefined)
    void yenile()
  }

  const besinSec = (besin: Besin) => setForm({ tur: 'besin', besin })
  const besinYildizi = (besin: Besin) => void favoriDegistir(favoriYap(besin.id, !besin.favori))
  const hataYazisi = hata && (
    <p className="hata" role="alert">
      {hata}
    </p>
  )
  const raftaki = raf !== undefined && besinler ? raftakiler(besinler, raf) : []

  return (
    <>
      {raf !== undefined ? (
        <RafSayfasi kimlik={raf} sayi={raftaki.length} geri={() => setRaf(undefined)}>
          {hataYazisi}
          <BesinListesi
            liste={raftaki}
            arama=""
            sec={besinSec}
            favoriDegistir={besinYildizi}
            bosYazisi="Burada besin kalmadı."
          />
        </RafSayfasi>
      ) : (
        <>
          <header className="ust">
            <h1 className="gizli-yazi">Besinler</h1>
            <div className="bolum-secimi" role="radiogroup" aria-label="Bölüm">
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
              yazi={bolum === 'besin' ? 'Besin veya yemek ara' : 'Tarif ara'}
            />
          </header>

          {bolum === 'besin' && !arama.trim() && besinler && !hata ? (
            <BesinRaflari besinler={besinler} ac={setRaf} kaydirma={kaydirma} />
          ) : (
            <div className="kaydirilan">
              {hataYazisi}
              {bolum === 'besin' ? (
                <BesinListesi
                  liste={besinler}
                  arama={arama}
                  sec={besinSec}
                  favoriDegistir={besinYildizi}
                />
              ) : (
                <BesinListesi
                  liste={tarifler}
                  arama={arama}
                  sec={(tarif) => setForm({ tur: 'tarif', tarif })}
                  favoriDegistir={(tarif) =>
                    void favoriDegistir(tarifFavoriYap(tarif.id, !tarif.favori))
                  }
                  bosYazisi="Henüz tarif yok. İlkini aşağıdan ekle."
                />
              )}
            </div>
          )}
        </>
      )}

      {/* Favorilere yıldızla eklenir; oradan eklenen yeni besin o sayfada görünmezdi. */}
      <div className="alt-islem" hidden={raf === 'favoriler'}>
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

      {form?.tur === 'besin' && (
        <BesinFormu
          besin={form.besin}
          kategori={raf === 'favoriler' ? null : (raf ?? null)}
          kapat={kapat}
          degisti={degisti}
        />
      )}
      {form?.tur === 'tarif' && <TarifFormu tarif={form.tarif} kapat={kapat} degisti={degisti} />}
    </>
  )
}
