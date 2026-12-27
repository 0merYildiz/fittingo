import { Fragment, useCallback, useEffect, useState } from 'react'
import { Bardak } from './BardakCizimi'
import type { OgunKalorileri } from './bardak'
import { gunEkle, gunTarihi } from './gun'
import { HaftaHedefleri } from './HaftaHedefleri'
import { haftaninGunleri } from './hafta'
import { HedefFormu } from './HedefFormu'
import type { GununHedefleri } from './hedefler'
import { HedeflerPenceresi } from './HedeflerPenceresi'
import { HedefSeridi } from './HedefSeridi'
import { degerleriTopla } from './hesap'
import { Ikon } from './Ikon'
import { kesinGunler, yariniKesinlestir } from './kesin'
import { KesinlestirmeKarti } from './KesinlestirmeKarti'
import { sayiGoster } from './metin'
import { OgunDuzenle, OgunEkle } from './OgunFormu'
import { OGUNLER_TAMAM_KIMLIGI, OgunlerTamam } from './OgunlerTamam'
import { OgunKarti } from './OgunKarti'
import { OGUNLER, type OgunYeri } from './ogunKopyasi'
import { BARDAK_ML } from './su'
import { gunSeviyeleri, seriyiHesapla, type Seri } from './seri'
import { SeriPenceresi } from './SeriPenceresi'
import { SuPenceresi } from './SuPenceresi'
import { useGun } from './useGun'
import {
  adimHedefiGetir,
  gunHedefiGetir,
  gunHedefiniDegistir,
  haftaHedefiniIsaretle,
  haftaHedefleriniGetir,
  haftaIsaretiniGeriAl,
  hedefGetir,
  ogunKayitlariniGetir,
  ogunKayitlariniSil,
  seriKayitlariniGetir,
  suEkle,
  suHedefiGetir,
  suKayitlariniGetir,
  type HaftaHedefi,
  type OgunKaydi,
  type OgunTuru,
} from './veritabani'

type AcikForm =
  | { tur: 'ekle'; gun: string; ogun: (typeof OGUNLER)[number] }
  | { tur: 'duzenle'; kayit: OgunKaydi }
  | { tur: 'hedef' }
  | { tur: 'su' }
  | { tur: 'hedefler' }
  | { tur: 'seri' }
  | { tur: 'gun-hedefi'; gun: string }

interface Okunan extends GununHedefleri {
  gun: string
  /** Yarına seçilen hedef; seçilmediyse boş */
  yarinMetni: string
  yarinKesin: boolean
  /** Görünen günün haftasındaki hedefler */
  haftalik: HaftaHedefi[]
  /** Her günün tamamlanan hedef sayısı */
  seviyeler: Map<string, number>
  seri: Seri
}

export function BugunEkrani({ acik }: { acik: boolean }) {
  const { bugun, gun, aksam, gunSec } = useGun()
  const yarin = gunEkle(bugun, 1)
  const [okunan, setOkunan] = useState<Okunan>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')
  // Son kopyalama; başka bir öğün kaydı değişene kadar geri alınabilir.
  const [kopyalanan, setKopyalanan] = useState<OgunYeri & { idler: string[] }>()

  const oku = useCallback(async () => {
    try {
      const [kayitlar, hedef, su, suHedefi, adimHedefi, gunHedefi, yarinki, haftalar, seriKayitlari] = await Promise.all([
        ogunKayitlariniGetir(gun),
        hedefGetir(gun),
        suKayitlariniGetir(gun),
        suHedefiGetir(gun),
        adimHedefiGetir(gun),
        gunHedefiGetir(gun),
        gunHedefiGetir(yarin),
        haftaHedefleriniGetir(),
        seriKayitlariniGetir(),
      ])
      const seviyeler = gunSeviyeleri(seriKayitlari)
      setOkunan({
        gun,
        kayitlar,
        hedef,
        su,
        suHedefi,
        adimHedefi,
        gunHedefi,
        yarinMetni: yarinki?.metin ?? '',
        seviyeler,
        seri: seriyiHesapla(seviyeler, bugun),
        yarinKesin: kesinGunler().includes(yarin),
        haftalik: haftalar.filter((hedef) => hedef.hafta === haftaninGunleri(gun)[0]),
      })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [gun, bugun, yarin])

  // Hedef başka sekmede değişebildiği için sekme her açıldığında yeniden okunur.
  useEffect(() => {
    if (acik) void oku()
  }, [acik, oku])

  // Başka güne veya sekmeye geçince geri alma teklifi kalkar.
  useEffect(() => setKopyalanan(undefined), [acik, gun])

  // Hızlı gün değişiminde başka günün kayıtları bir an bile görünmesin.
  const kayitlar = okunan?.gun === gun ? okunan.kayitlar : undefined
  const hedef = okunan?.gun === gun ? okunan.hedef : null
  const toplam = kayitlar && degerleriTopla(kayitlar.map((kayit) => kayit.toplam))
  const baslik = gun === bugun ? 'Bugün' : gun === gunEkle(bugun, -1) ? 'Dün' : 'Geçmiş gün'
  const gunluk = okunan?.gun === gun ? okunan : undefined
  // Hedef şeridindeki tek dokunuşluk kayıtlar
  const kaydet = async (islem: () => Promise<void>) => {
    try {
      await islem()
      await oku()
    } catch {
      setHata('Kaydedilemedi. Yeniden dene.')
    }
  }
  const degisti = () => {
    setForm(undefined)
    setKopyalanan(undefined)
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
          {gunluk && (
            <HedefSeridi
              hedefler={gunluk}
              seri={gunluk.seri.uzunluk}
              seriyiAc={() => setForm({ tur: 'seri' })}
              bugunMu={gun === bugun}
              isaretle={(isaret) => void kaydet(() => gunHedefiniDegistir(gun, isaret))}
              bardakEkle={() => void kaydet(() => suEkle(gun, BARDAK_ML))}
              surahiyiAc={() => setForm({ tur: 'su' })}
              hedefleriAc={() => setForm({ tur: 'hedefler' })}
              hedefSec={() => setForm({ tur: 'gun-hedefi', gun: bugun })}
              acigaGit={() =>
                document
                  .getElementById(OGUNLER_TAMAM_KIMLIGI)
                  ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
              }
            />
          )}
          {gunluk && aksam && gun === bugun && (
            <KesinlestirmeKarti
              yarin={yarin}
              metin={gunluk.yarinMetni}
              kesin={gunluk.yarinKesin}
              kesinlestir={() => void kaydet(async () => yariniKesinlestir(bugun))}
              hedefSec={() => setForm({ tur: 'gun-hedefi', gun: yarin })}
            />
          )}
          {gunluk && gunluk.haftalik.length > 0 && (
            <HaftaHedefleri
              baslik={haftaninGunleri(bugun).includes(gun) ? 'Bu hafta' : 'O hafta'}
              hedefler={gunluk.haftalik}
              isaretle={(id) => void kaydet(() => haftaHedefiniIsaretle(id, gun))}
              geriAl={(id) => void kaydet(() => haftaIsaretiniGeriAl(id))}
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
              <Fragment key={gun + ogun.tur}>
                <OgunKarti
                  tur={ogun.tur}
                  ad={ogun.ad}
                  kayitlar={kayitlar.filter((kayit) => kayit.ogun === ogun.tur)}
                  ekle={() => setForm({ tur: 'ekle', gun, ogun })}
                  duzenle={(kayit) => setForm({ tur: 'duzenle', kayit })}
                />
                {kopyalanan?.gun === gun && kopyalanan.ogun === ogun.tur && (
                  <div className="kopya-sonucu">
                    <span role="status">{kopyalanan.idler.length} besin eklendi</span>
                    <button
                      type="button"
                      onClick={() =>
                        void kaydet(async () => {
                          await ogunKayitlariniSil(kopyalanan.idler)
                          setKopyalanan(undefined)
                        })
                      }
                    >
                      <Ikon ad="geri" boyut={20} /> Geri al
                    </button>
                  </div>
                )}
              </Fragment>
            ))}
          {gunluk?.gunHedefi?.kaloriAcigi && (
            <OgunlerTamam
              kayitlar={gunluk.kayitlar}
              hedef={gunluk.hedef}
              tamam={gunluk.gunHedefi.ogunlerTamam}
              bugunMu={gun === bugun}
              degistir={(ogunlerTamam) =>
                void kaydet(() => gunHedefiniDegistir(gun, { ogunlerTamam }))
              }
            />
          )}
        </div>
      </div>

      {form?.tur === 'ekle' && (
        <OgunEkle
          gun={form.gun}
          ogun={form.ogun.tur}
          ogunAdi={form.ogun.ad}
          bugun={bugun}
          kopyalandi={(idler) => {
            degisti()
            setKopyalanan({ gun: form.gun, ogun: form.ogun.tur, idler })
          }}
          kapat={() => setForm(undefined)}
          degisti={degisti}
        />
      )}
      {form?.tur === 'duzenle' && (
        <OgunDuzenle kayit={form.kayit} kapat={() => setForm(undefined)} degisti={degisti} />
      )}
      {gunluk && form?.tur === 'su' && (
        <SuPenceresi
          key={gun}
          gun={gun}
          bugun={bugun}
          kayitlar={gunluk.su}
          hedefMl={gunluk.suHedefi?.ml}
          degisti={oku}
          kapat={() => setForm(undefined)}
        />
      )}
      {gunluk && form?.tur === 'seri' && (
        <SeriPenceresi
          bugun={bugun}
          seri={gunluk.seri}
          seviyeler={gunluk.seviyeler}
          kapat={() => setForm(undefined)}
        />
      )}
      {(form?.tur === 'hedefler' || form?.tur === 'gun-hedefi') && (
        <HedeflerPenceresi
          bugun={bugun}
          tekGun={form.tur === 'gun-hedefi' ? form.gun : undefined}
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
