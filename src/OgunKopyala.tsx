import { useEffect, useState } from 'react'
import { BosListe } from './BosListe'
import { degerleriTopla } from './hesap'
import { Ikon } from './Ikon'
import { kaloriGoster } from './metin'
import { MiktarFormu, miktarYazisi } from './MiktarFormu'
import {
  kisaGunAdi,
  kopyaKayitlari,
  kopyalanacakGunler,
  miktariDegistir,
  OGUNLER,
  type KopyalanacakGun,
  type OgunYeri,
} from './ogunKopyasi'
import { Pencere } from './Pencere'
import {
  butunOgunKayitlariniGetir,
  ogunKayitlariniEkle,
  type OgunKaydi,
  type OgunTuru,
} from './veritabani'

interface Ozellikler {
  hedef: OgunYeri
  ogunAdi: string
  bugun: string
  /** Besin seçmeye döner. */
  geri: () => void
  /** Eklenen kayıtların id'leriyle çağrılır; geri almak için gerekir. */
  eklendi: (idler: string[]) => void
}

const kaloriToplami = (kayitlar: OgunKaydi[]) =>
  kaloriGoster(degerleriTopla(kayitlar.map(({ toplam }) => toplam)).kalori)

/** Önce gün seçilir, sonra eklenecek besinler gözden geçirilir. */
export function OgunKopyala({ hedef, ogunAdi, bugun, geri, eklendi }: Ozellikler) {
  const [butun, setButun] = useState<OgunKaydi[]>()
  const [ogun, setOgun] = useState<OgunTuru>(hedef.ogun)
  const [secilen, setSecilen] = useState<KopyalanacakGun>()
  const [duzenlenen, setDuzenlenen] = useState<OgunKaydi>()
  const [hata, setHata] = useState('')
  const [mesgul, setMesgul] = useState(false)

  useEffect(() => {
    butunOgunKayitlariniGetir().then(setButun, () =>
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'),
    )
  }, [])

  const kaynakAdi = OGUNLER.find(({ tur }) => tur === ogun)!.ad
  const kalan = secilen?.kayitlar ?? []
  const kayitlariDegistir = (kayitlar: OgunKaydi[]) =>
    setSecilen(secilen && { ...secilen, kayitlar })

  async function ekle() {
    if (mesgul) return
    setMesgul(true)
    setHata('')
    try {
      eklendi(await ogunKayitlariniEkle(kopyaKayitlari(hedef, kalan)))
    } catch {
      setHata('Eklenemedi. Yeniden dene.')
      setMesgul(false)
    }
  }

  if (duzenlenen) {
    return (
      <MiktarFormu
        baslik="Kopyadaki miktar"
        kopya={duzenlenen.kopya}
        ilkMiktar={duzenlenen.miktar}
        vazgecYazisi="Geri"
        kaydetYazisi="Tamam"
        vazgec={() => setDuzenlenen(undefined)}
        kaydet={async (miktar) =>
          kayitlariDegistir(
            kalan.map((kayit) =>
              kayit.id === duzenlenen.id ? miktariDegistir(kayit, miktar) : kayit,
            ),
          )
        }
        degisti={() => setDuzenlenen(undefined)}
      />
    )
  }

  const gunler = butun && !secilen ? kopyalanacakGunler(butun, ogun, hedef, bugun) : []
  return (
    <Pencere
      baslikKimligi="kopyalama-basligi"
      vazgec={() => (secilen ? setSecilen(undefined) : geri())}
    >
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="kopyalama-basligi">{ogunAdi}: kopyala</h1>
        </header>
        <div className="kaydirilan">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          {!secilen && (
            <>
              <fieldset className="alan">
                <legend>Hangi öğün kopyalansın?</legend>
                <div className="secenekler kopya-ogunleri">
                  {OGUNLER.map(({ tur, ad }) => (
                    <label key={tur}>
                      <input
                        type="radio"
                        name="kopya-ogunu"
                        checked={ogun === tur}
                        onChange={() => setOgun(tur)}
                      />
                      {ad}
                    </label>
                  ))}
                </div>
              </fieldset>
              {butun && gunler.length === 0 && (
                <BosListe ikon={ogun} yazi="Bu öğün için başka günde kayıt yok." />
              )}
              <ul>
                {gunler.map((gun) => (
                  <li key={gun.gun}>
                    <button type="button" className="besin" onClick={() => setSecilen(gun)}>
                      <span className="kopya-gunu">
                        <strong>{kisaGunAdi(gun.gun, bugun)}</strong>
                        <span>{kaloriToplami(gun.kayitlar)} kcal</span>
                      </span>
                      <span className="soluk kopya-icindekiler">
                        {gun.kayitlar.map(({ kopya }) => kopya.ad).join(', ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {secilen && (
            <>
              <p className="soluk form-aciklamasi">
                {kisaGunAdi(secilen.gun, bugun)}, {kaynakAdi}. Miktarı değiştirmek için besine
                dokun.
              </p>
              {kalan.length === 0 && (
                <p className="soluk">Eklenecek besin kalmadı. Geri dönüp günü yeniden seç.</p>
              )}
              <ul className="kopya-besinleri">
                {kalan.map((kayit) => (
                  <li key={kayit.id}>
                    <button type="button" onClick={() => setDuzenlenen(kayit)}>
                      <span>
                        <span className="besin-adi">{kayit.kopya.ad}</span>
                        <span className="soluk">{miktarYazisi(kayit.kopya, kayit.miktar)}</span>
                      </span>
                      <span>{kaloriGoster(kayit.toplam.kalori)} kcal</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`${kayit.kopya.ad}, kopyadan çıkar`}
                      onClick={() => kayitlariDegistir(kalan.filter(({ id }) => id !== kayit.id))}
                    >
                      <Ikon ad="carpi" boyut={20} />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="kopya-toplami" role="status">
                Toplam <strong>{kaloriToplami(kalan)} kcal</strong>
              </p>
            </>
          )}
        </div>
        <div className={secilen ? 'alt-islem alt-kenar ikili' : 'alt-islem alt-kenar'}>
          <button
            type="button"
            className="ikincil"
            onClick={() => (secilen ? setSecilen(undefined) : geri())}
          >
            Geri
          </button>
          {secilen && (
            <button
              type="button"
              className="ana-dugme"
              disabled={mesgul || kalan.length === 0}
              onClick={() => void ekle()}
            >
              {kalan.length > 0 ? `${kalan.length} besini ekle` : 'Ekle'}
            </button>
          )}
        </div>
      </div>
    </Pencere>
  )
}
