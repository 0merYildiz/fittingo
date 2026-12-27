import { useCallback, useEffect, useState } from 'react'
import { Bardak } from './BardakCizimi'
import type { OgunKalorileri } from './bardak'
import { gunEkle, gunTarihi } from './gun'
import { HedefFormu } from './HedefFormu'
import { degerleriTopla } from './hesap'
import { Ikon } from './Ikon'
import { sayiGoster } from './metin'
import { OgunDuzenle, OgunEkle } from './OgunFormu'
import { OgunKarti } from './OgunKarti'
import { BARDAK_ML } from './su'
import { SuKutusu } from './SuKutusu'
import { SuPenceresi } from './SuPenceresi'
import { useGun } from './useGun'
import {
  hedefGetir,
  ogunKayitlariniGetir,
  suEkle,
  suHedefiGetir,
  suKayitlariniGetir,
  type Hedef,
  type OgunKaydi,
  type OgunTuru,
  type SuHedefi,
  type SuKaydi,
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
  | { tur: 'su' }

interface Okunan {
  gun: string
  kayitlar: OgunKaydi[]
  hedef: Hedef | null
  su: SuKaydi[]
  suHedefi: SuHedefi | null
}

export function BugunEkrani({ acik }: { acik: boolean }) {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<Okunan>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  const oku = useCallback(async () => {
    try {
      const [kayitlar, hedef, su, suHedefi] = await Promise.all([
        ogunKayitlariniGetir(gun),
        hedefGetir(gun),
        suKayitlariniGetir(gun),
        suHedefiGetir(gun),
      ])
      setOkunan({ gun, kayitlar, hedef, su, suHedefi })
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
  const su = okunan?.gun === gun ? okunan : undefined
  const degisti = () => {
    setForm(undefined)
    void oku()
  }

  return (
    <>
      <div className="kaydirilan bugun">
        <section className="gun-alani" aria-label="Günün toplamı">
          <header className="gun-secimi">
            <button type="button" aria-label="Önceki gün" onClick={() => gunSec(gunEkle(gun, -1))}>
              <Ikon ad="sol" />
            </button>
            <div>
              <h1>{baslik}</h1>
              <p>{gunTarihi(gun, bugun)}</p>
            </div>
            <button
              type="button"
              aria-label="Sonraki gün"
              disabled={gun >= bugun}
              onClick={() => gunSec(gunEkle(gun, 1))}
            >
              <Ikon ad="sag" />
            </button>
          </header>
          {/* Gün değişirken bardak boşalıp dolmasın diye okunana kadar önceki gün durur. */}
          {okunan && (
            <Bardak
              kaloriler={ogunKalorileri(okunan.kayitlar)}
              hedefKalori={okunan.hedef?.kalori}
            />
          )}
        </section>

        <div className="gun-icerigi">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          {toplam && (
            <dl className="makrolar">
              <Makro ad="Protein" yenen={toplam.protein} hedef={hedef?.protein} />
              <Makro ad="Karbonhidrat" yenen={toplam.karbonhidrat} hedef={hedef?.karbonhidrat} />
              <Makro ad="Yağ" yenen={toplam.yag} hedef={hedef?.yag} />
            </dl>
          )}
          {su && (
            <SuKutusu
              kayitlar={su.su}
              hedefMl={su.suHedefi?.ml}
              bugunMu={gun === bugun}
              ac={() => setForm({ tur: 'su' })}
              bardakEkle={async () => {
                try {
                  await suEkle(gun, BARDAK_ML)
                  await oku()
                } catch {
                  setHata('Su kaydedilemedi. Yeniden dene.')
                }
              }}
            />
          )}
          {gun !== bugun && (
            <button type="button" className="ikincil" onClick={() => gunSec(bugun)}>
              Bugüne dön
            </button>
          )}
          {kayitlar && !hedef && gun === bugun && (
            <button type="button" className="ikincil" onClick={() => setForm({ tur: 'hedef' })}>
              Günlük hedef gir
            </button>
          )}
          {kayitlar &&
            OGUNLER.map((ogun) => (
              <OgunKarti
                key={gun + ogun.tur}
                tur={ogun.tur}
                ad={ogun.ad}
                kayitlar={kayitlar.filter((kayit) => kayit.ogun === ogun.tur)}
                ekle={() => setForm({ tur: 'ekle', gun, ogun })}
                duzenle={(kayit) => setForm({ tur: 'duzenle', kayit })}
              />
            ))}
        </div>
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
      {su && form?.tur === 'su' && (
        <SuPenceresi
          key={gun}
          gun={gun}
          bugun={bugun}
          kayitlar={su.su}
          hedefMl={su.suHedefi?.ml}
          degisti={oku}
          kapat={() => setForm(undefined)}
        />
      )}
      {form?.tur === 'hedef' && (
        <HedefFormu hedef={null} kapat={() => setForm(undefined)} degisti={degisti} />
      )}
    </>
  )
}

function ogunKalorileri(kayitlar: OgunKaydi[]): OgunKalorileri {
  const kalori = (tur: OgunTuru) =>
    degerleriTopla(kayitlar.filter((kayit) => kayit.ogun === tur).map((kayit) => kayit.toplam)).kalori
  return {
    kahvalti: kalori('kahvalti'),
    ogle: kalori('ogle'),
    aksam: kalori('aksam'),
    ara: kalori('ara'),
  }
}

/** "85 / 150 g" ve çubuğu; hedef yoksa yalnızca "85 g" */
function Makro({ ad, yenen, hedef }: { ad: string; yenen: number; hedef: number | undefined }) {
  return (
    <div>
      <dt>{ad}</dt>
      <dd>
        <strong>{sayiGoster(yenen)}</strong>
        {hedef === undefined ? ' g' : ` / ${sayiGoster(hedef)} g`}
        {hedef !== undefined && (
          <span className="cubuk">
            <span style={{ width: `${Math.min(100, (yenen / hedef) * 100)}%` }} />
          </span>
        )}
      </dd>
    </div>
  )
}
