import { useCallback, useEffect, useState } from 'react'
import { gunEkle, gunOku } from './gun'
import { GunHedefiFormu } from './GunHedefiFormu'
import { haftaninGunleri, haftaYazisi } from './hafta'
import { adimiOku, oncekiMetinler } from './hedefler'
import { Ikon, type IkonAdi } from './Ikon'
import { sayiGoster, sayiYaz } from './metin'
import { Pencere } from './Pencere'
import { SayiFormu } from './SayiFormu'
import { litreYazisi, suHedefiniOku } from './su'
import {
  adimHedefiGetir,
  adimHedefiKaydet,
  gunHedefleriniGetir,
  suHedefiGetir,
  suHedefiKaydet,
  type AdimHedefi,
  type GunHedefi,
  type SuHedefi,
} from './veritabani'

interface Ozellikler {
  bugun: string
  /** Verilirse yalnızca o günün hedefi yazdırılır, liste görünmez. */
  tekGun?: string
  kapat: () => void
  /** Arkadaki Bugün ekranını yeniler. */
  degisti: () => Promise<void>
}

interface Okunan {
  adim: AdimHedefi | null
  su: SuHedefi | null
  gunler: GunHedefi[]
}

/** Her gün sabit kalan hedefler ve bu haftayla gelecek haftanın planı */
export function HedeflerPenceresi({ bugun, tekGun, kapat, degisti }: Ozellikler) {
  const [okunan, setOkunan] = useState<Okunan>()
  const [hata, setHata] = useState('')
  const [form, setForm] = useState<'adim' | 'su' | { gun: string } | undefined>(
    tekGun ? { gun: tekGun } : undefined,
  )

  const oku = useCallback(async () => {
    try {
      const [adim, su, gunler] = await Promise.all([
        adimHedefiGetir(bugun),
        suHedefiGetir(bugun),
        gunHedefleriniGetir(),
      ])
      setOkunan({ adim, su, gunler })
      setHata('')
    } catch {
      setHata('Hedefler okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [bugun])

  useEffect(() => {
    void oku()
  }, [oku])

  const kaydedildi = async () => {
    await Promise.all([oku(), degisti()])
  }
  const metin = (gun: string) => okunan?.gunler.find((kayit) => kayit.gun === gun)?.metin ?? ''
  const buHafta = haftaninGunleri(bugun)
  const haftalar = [
    { ad: 'Bu hafta', gunler: buHafta },
    { ad: 'Gelecek hafta', gunler: haftaninGunleri(gunEkle(bugun, 7)) },
  ]

  const gunFormu = okunan && typeof form === 'object' && (
    <GunHedefiFormu
      gun={form.gun}
      bugun={bugun}
      metin={metin(form.gun)}
      oneriler={oncekiMetinler(okunan.gunler).filter((oneri) => oneri !== metin(form.gun))}
      degisti={kaydedildi}
      kapat={() => (tekGun ? kapat() : setForm(undefined))}
    />
  )
  if (tekGun && !hata) return gunFormu || null

  return (
    <Pencere baslikKimligi="hedefler-basligi" vazgec={kapat}>
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="hedefler-basligi">Hedefler</h1>
        </header>
        <div className="kaydirilan hedef-plani">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          {okunan && (
            <>
              <section>
                <h2>Her gün</h2>
                <SabitHedef
                  ikon="yuruyus"
                  ad="Adım"
                  deger={okunan.adim && `${sayiGoster(okunan.adim.adim)} adım`}
                  ac={() => setForm('adim')}
                />
                <SabitHedef
                  ikon="surahi"
                  ad="Su"
                  deger={okunan.su && `${litreYazisi(okunan.su.ml)} litre`}
                  ac={() => setForm('su')}
                />
              </section>
              {haftalar.map(({ ad, gunler }) => (
                <section key={ad}>
                  <h2>
                    {ad} <span>{haftaYazisi(gunler, bugun)}</span>
                  </h2>
                  {/* Geçmiş günün hedefi değişmez; bu haftanın geçen günleri listelenmez. */}
                  {gunler
                    .filter((gun) => gun >= bugun)
                    .map((gun) => (
                      <button
                        type="button"
                        className="hedef-satiri"
                        key={gun}
                        onClick={() => setForm({ gun })}
                      >
                        <span>
                          {gunOku(gun).toLocaleDateString('tr-TR', { weekday: 'long' })}
                          {gun === bugun && ', bugün'}
                        </span>
                        {metin(gun) ? (
                          <strong>{metin(gun)}</strong>
                        ) : (
                          <span className="soluk">Hedef seç</span>
                        )}
                      </button>
                    ))}
                </section>
              ))}
            </>
          )}
        </div>
        <div className="alt-islem alt-kenar">
          <button type="button" className="ikincil" onClick={kapat}>
            Kapat
          </button>
        </div>
      </div>

      {gunFormu}
      {form === 'adim' && (
        <SayiFormu
          baslik="Adım hedefi"
          aciklama="Bugünden itibaren her gün için geçerli olur. Geçmiş günlerin hedefi değişmez."
          etiket="Günlük hedef (adım)"
          ilkDeger={okunan?.adim ? String(okunan.adim.adim) : ''}
          tamSayi
          oku={adimiOku}
          kaydet={async (adim) => {
            await adimHedefiKaydet({ baslangic: bugun, adim })
            await kaydedildi()
          }}
          kapat={() => setForm(undefined)}
        />
      )}
      {form === 'su' && (
        <SayiFormu
          baslik="Su hedefi"
          aciklama="Bugünden itibaren her gün için geçerli olur. Geçmiş günlerin hedefi değişmez."
          etiket="Günlük hedef (litre)"
          ilkDeger={okunan?.su ? sayiYaz(okunan.su.ml / 1000) : ''}
          oku={suHedefiniOku}
          kaydet={async (ml) => {
            await suHedefiKaydet({ baslangic: bugun, ml })
            await kaydedildi()
          }}
          kapat={() => setForm(undefined)}
        />
      )}
    </Pencere>
  )
}

interface SabitHedefOzellikleri {
  ikon: IkonAdi
  ad: string
  deger: string | null
  ac: () => void
}

function SabitHedef({ ikon, ad, deger, ac }: SabitHedefOzellikleri) {
  return (
    <button type="button" className="hedef-satiri" onClick={ac}>
      <span>
        <Ikon ad={ikon} boyut={22} /> {ad}
      </span>
      {deger ? <strong>{deger}</strong> : <span className="soluk">Hedef gir</span>}
    </button>
  )
}
