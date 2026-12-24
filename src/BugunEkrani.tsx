import { useCallback, useEffect, useState } from 'react'
import { gunEkle, gunTarihi, gunYaz } from './gun'
import { hedefDurumu } from './hedef'
import { HedefFormu } from './HedefFormu'
import { degerleriTopla } from './hesap'
import { kaloriGoster, sayiGoster } from './metin'
import { OgunDuzenle, OgunEkle } from './OgunFormu'
import {
  hedefGetir,
  ogunKayitlariniGetir,
  type Hedef,
  type OgunKaydi,
  type OgunTuru,
} from './veritabani'

const OGUNLER: { tur: OgunTuru; ad: string }[] = [
  { tur: 'kahvalti', ad: 'Kahvaltı' },
  { tur: 'ogle', ad: 'Öğle' },
  { tur: 'aksam', ad: 'Akşam' },
  { tur: 'ara', ad: 'Ara öğün' },
]

type AcikForm =
  | { tur: 'ekle'; gun: string; ogun: (typeof OGUNLER)[number] }
  | { tur: 'duzenle'; kayit: OgunKaydi }
  | { tur: 'hedef' }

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

export function BugunEkrani({ acik }: { acik: boolean }) {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<{ gun: string; kayitlar: OgunKaydi[]; hedef: Hedef | null }>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  const oku = useCallback(async () => {
    try {
      const [kayitlar, hedef] = await Promise.all([ogunKayitlariniGetir(gun), hedefGetir(gun)])
      setOkunan({ gun, kayitlar, hedef })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [gun])

  // Hedef başka sekmede değişebildiği için sekme her açıldığında yeniden okunur.
  useEffect(() => {
    if (acik) void oku()
  }, [acik, oku])

  // Hızlı gün değişiminde başka günün kayıtları bir an bile görünmesin.
  const kayitlar = okunan?.gun === gun ? okunan.kayitlar : undefined
  const hedef = okunan?.gun === gun ? okunan.hedef : null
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
            {hedef ? (
              <p className="hedef-durumu">{hedefDurumu(toplam.kalori, hedef.kalori)}</p>
            ) : (
              gun === bugun && (
                <button
                  type="button"
                  className="hedef-gir"
                  onClick={() => setForm({ tur: 'hedef' })}
                >
                  Günlük hedef gir
                </button>
              )
            )}
            <dl className="makrolar">
              <div>
                <dt>Protein</dt>
                <dd>{makroYazisi(toplam.protein, hedef?.protein)}</dd>
              </div>
              <div>
                <dt>Karbonhidrat</dt>
                <dd>{makroYazisi(toplam.karbonhidrat, hedef?.karbonhidrat)}</dd>
              </div>
              <div>
                <dt>Yağ</dt>
                <dd>{makroYazisi(toplam.yag, hedef?.yag)}</dd>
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
      {form?.tur === 'hedef' && (
        <HedefFormu hedef={null} kapat={() => setForm(undefined)} degisti={degisti} />
      )}
    </>
  )
}

/** "85 / 150 g"; hedef yoksa yalnızca "85 g" */
function makroYazisi(yenen: number, hedef: number | undefined): string {
  return hedef === undefined ? `${sayiGoster(yenen)} g` : `${sayiGoster(yenen)} / ${sayiGoster(hedef)} g`
}

function miktarYazisi({ miktar, kopya }: OgunKaydi): string {
  const birim = miktar.tur === 'porsiyon' ? kopya.porsiyon?.ad : kopya.birim
  return `${sayiGoster(miktar.sayi)} ${birim}`
}
