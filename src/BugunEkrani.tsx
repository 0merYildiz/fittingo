import { useCallback, useEffect, useState } from 'react'
import { gunEkle, gunTarihi, gunYaz } from './gun'
import { degerleriTopla } from './hesap'
import { kaloriGoster, sayiGoster } from './metin'
import { OgunDuzenle, OgunEkle } from './OgunFormu'
import { ogunKayitlariniGetir, type OgunKaydi, type OgunTuru } from './veritabani'

const OGUNLER: { tur: OgunTuru; ad: string }[] = [
  { tur: 'kahvalti', ad: 'Kahvaltı' },
  { tur: 'ogle', ad: 'Öğle' },
  { tur: 'aksam', ad: 'Akşam' },
  { tur: 'ara', ad: 'Ara öğün' },
]

type AcikForm =
  | { tur: 'ekle'; gun: string; ogun: (typeof OGUNLER)[number] }
  | { tur: 'duzenle'; kayit: OgunKaydi }

/** Bugünün tarihi ve görünen gün. Uygulama gece açık kalırsa yeni güne geçer. */
function useGun() {
  const [durum, setDurum] = useState(() => {
    const bugun = gunYaz(new Date())
    return { bugun, gun: bugun }
  })

  useEffect(() => {
    function denetle() {
      const bugun = gunYaz(new Date())
      setDurum((onceki) =>
        onceki.bugun === bugun
          ? onceki
          : { bugun, gun: onceki.gun === onceki.bugun ? bugun : onceki.gun },
      )
    }
    const sayac = setInterval(denetle, 30_000)
    document.addEventListener('visibilitychange', denetle)
    return () => {
      clearInterval(sayac)
      document.removeEventListener('visibilitychange', denetle)
    }
  }, [])

  return { ...durum, gunSec: (gun: string) => setDurum((onceki) => ({ ...onceki, gun })) }
}

export function BugunEkrani() {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<{ gun: string; kayitlar: OgunKaydi[] }>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  const oku = useCallback(async () => {
    try {
      const kayitlar = await ogunKayitlariniGetir(gun)
      setOkunan({ gun, kayitlar })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [gun])

  useEffect(() => {
    void oku()
  }, [oku])

  // Hızlı gün değişiminde başka günün kayıtları bir an bile görünmesin.
  const kayitlar = okunan?.gun === gun ? okunan.kayitlar : undefined
  const toplam = kayitlar && degerleriTopla(kayitlar.map((kayit) => kayit.toplam))
  const baslik = gun === bugun ? 'Bugün' : gun === gunEkle(bugun, -1) ? 'Dün' : 'Geçmiş gün'
  const degisti = () => {
    setForm(undefined)
    void oku()
  }

  return (
    <>
      <header className="ust gun-secimi">
        <button type="button" aria-label="Önceki gün" onClick={() => gunSec(gunEkle(gun, -1))}>
          ‹
        </button>
        <div>
          <h1>{baslik}</h1>
          <p className="soluk">{gunTarihi(gun, bugun)}</p>
        </div>
        <button
          type="button"
          aria-label="Sonraki gün"
          disabled={gun >= bugun}
          onClick={() => gunSec(gunEkle(gun, 1))}
        >
          ›
        </button>
      </header>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {gun !== bugun && (
          <button type="button" className="ikincil" onClick={() => gunSec(bugun)}>
            Bugüne dön
          </button>
        )}

        {toplam && (
          <section className="gun-toplami" aria-label="Günün toplamı">
            <p className="gun-kalorisi">
              <strong>{kaloriGoster(toplam.kalori)}</strong> kcal
            </p>
            <dl className="makrolar">
              <div>
                <dt>Protein</dt>
                <dd>{sayiGoster(toplam.protein)} g</dd>
              </div>
              <div>
                <dt>Karbonhidrat</dt>
                <dd>{sayiGoster(toplam.karbonhidrat)} g</dd>
              </div>
              <div>
                <dt>Yağ</dt>
                <dd>{sayiGoster(toplam.yag)} g</dd>
              </div>
            </dl>
          </section>
        )}

        {kayitlar &&
          OGUNLER.map((ogun) => {
            const ogundekiler = kayitlar.filter((kayit) => kayit.ogun === ogun.tur)
            const kalori = degerleriTopla(ogundekiler.map((kayit) => kayit.toplam)).kalori
            return (
              <section key={ogun.tur} className="ogun" aria-label={ogun.ad}>
                <div className="ogun-basligi">
                  <h2>{ogun.ad}</h2>
                  {ogundekiler.length > 0 && <span>{kaloriGoster(kalori)} kcal</span>}
                  <button
                    type="button"
                    aria-label={`${ogun.ad} için ekle`}
                    onClick={() => setForm({ tur: 'ekle', gun, ogun })}
                  >
                    Ekle
                  </button>
                </div>
                <ul>
                  {ogundekiler.map((kayit) => (
                    <li key={kayit.id}>
                      <button
                        type="button"
                        className="ogun-kaydi"
                        onClick={() => setForm({ tur: 'duzenle', kayit })}
                      >
                        <span>
                          <span className="besin-adi">{kayit.kopya.ad}</span>
                          <span className="soluk">{miktarYazisi(kayit)}</span>
                        </span>
                        <span>{kaloriGoster(kayit.toplam.kalori)} kcal</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
      </div>

      {form?.tur === 'ekle' && (
        <OgunEkle
          gun={form.gun}
          ogun={form.ogun.tur}
          ogunAdi={form.ogun.ad}
          kapat={() => setForm(undefined)}
          degisti={degisti}
        />
      )}
      {form?.tur === 'duzenle' && (
        <OgunDuzenle kayit={form.kayit} kapat={() => setForm(undefined)} degisti={degisti} />
      )}
    </>
  )
}

function miktarYazisi({ miktar, kopya }: OgunKaydi): string {
  const birim = miktar.tur === 'porsiyon' ? kopya.porsiyon?.ad : kopya.birim
  return `${sayiGoster(miktar.sayi)} ${birim}`
}
