import { useEffect, useState } from 'react'
import { sablonunHareketleri } from './antrenman'
import { AramaKutusu } from './BesinListesi'
import { HareketFormu } from './HareketFormu'
import { HareketListesi } from './HareketListesi'
import { SablonFormu } from './SablonFormu'
import { hareketleriGetir, sablonlariGetir, type Hareket, type Sablon } from './veritabani'

// null: yeni kayıt
type AcikForm =
  | { tur: 'sablon'; sablon: Sablon | null }
  | { tur: 'hareket'; hareket: Hareket | null }

export function AntrenmanEkrani({ acik }: { acik: boolean }) {
  const [bolum, setBolum] = useState<'sablon' | 'hareket'>('sablon')
  const [okunan, setOkunan] = useState<{ sablonlar: Sablon[]; hareketler: Hareket[] }>()
  const [arama, setArama] = useState('')
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      const [sablonlar, hareketler] = await Promise.all([sablonlariGetir(), hareketleriGetir()])
      setOkunan({ sablonlar, hareketler })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }

  // Yedek yüklenince kayıtlar değişebildiği için sekme her açıldığında yeniden okunur.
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
        <h1>Antrenman</h1>
        <div className="secenekler bolum-secimi" role="radiogroup" aria-label="Bölüm">
          {(['sablon', 'hareket'] as const).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="antrenman-bolumu"
                checked={bolum === secenek}
                onChange={() => setBolum(secenek)}
              />
              {secenek === 'sablon' ? 'Şablonlar' : 'Hareketler'}
            </label>
          ))}
        </div>
        {bolum === 'hareket' && (
          <AramaKutusu arama={arama} degistir={setArama} yazi="Hareket ara" />
        )}
      </header>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {okunan &&
          (bolum === 'sablon' ? (
            <SablonListesi {...okunan} sec={(sablon) => setForm({ tur: 'sablon', sablon })} />
          ) : (
            <HareketListesi
              hareketler={okunan.hareketler}
              arama={arama}
              sec={(hareket) => setForm({ tur: 'hareket', hareket })}
            />
          ))}
      </div>

      <div className="alt-islem">
        <button
          type="button"
          className="ana-dugme"
          disabled={!okunan}
          onClick={() =>
            setForm(
              bolum === 'sablon' ? { tur: 'sablon', sablon: null } : { tur: 'hareket', hareket: null },
            )
          }
        >
          {bolum === 'sablon' ? 'Şablon ekle' : 'Hareket ekle'}
        </button>
      </div>

      {okunan && form?.tur === 'sablon' && (
        <SablonFormu
          {...okunan}
          sablon={form.sablon}
          hareketEklendi={yenile}
          kapat={kapat}
          degisti={degisti}
        />
      )}
      {okunan && form?.tur === 'hareket' && (
        <HareketFormu {...okunan} hareket={form.hareket} kapat={kapat} degisti={degisti} />
      )}
    </>
  )
}

interface ListeOzellikleri {
  sablonlar: Sablon[]
  hareketler: Hareket[]
  sec: (sablon: Sablon) => void
}

function SablonListesi({ sablonlar, hareketler, sec }: ListeOzellikleri) {
  if (sablonlar.length === 0) {
    return <p className="soluk">Henüz şablon yok. İlkini aşağıdan ekle.</p>
  }
  return (
    <ul>
      {sablonlar.map((sablon) => {
        const adlar = sablonunHareketleri(sablon.hareketler, hareketler).map(({ ad }) => ad)
        return (
          <li key={sablon.id}>
            <button type="button" className="besin" onClick={() => sec(sablon)}>
              <span className="besin-adi">{sablon.ad}</span>
              <span className="soluk">{adlar.join(', ') || 'İçinde hareket kalmadı'}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
