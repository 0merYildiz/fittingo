import { useCallback, useEffect, useState } from 'react'
import { AKTIVITE_ADLARI, AKTIVITE_TURLERI } from './aktivite'
import { AktiviteFormu } from './AktiviteFormu'
import { AktiviteKarti, AntrenmanKarti } from './AktiviteKarti'
import { AntrenmanEkrani, DevamEt } from './AntrenmanEkrani'
import { AntrenmanPenceresi } from './AntrenmanPenceresi'
import { BosListe } from './BosListe'
import { gunEkle, gunTarihi, gunYaz } from './gun'
import { Ikon } from './Ikon'
import { Pencere } from './Pencere'
import { useGun } from './useGun'
import {
  aktiviteleriGetir,
  antrenmanlariGetir,
  hareketleriGetir,
  type Aktivite,
  type AktiviteTuru,
  type Antrenman,
  type Hareket,
} from './veritabani'

const BOLUMLER = { spor: 'Spor', antrenman: 'Antrenman' }
type Bolum = keyof typeof BOLUMLER

interface Ozellikler {
  acik: boolean
  /** Ekranın en üstündeki rengin stil.css'teki adıyla çağrılır. */
  ustRenkDegisti: (renk: string) => void
}

export function SporEkrani({ acik, ustRenkDegisti }: Ozellikler) {
  const [bolum, setBolum] = useState<Bolum>('spor')
  return (
    <>
      <header className="ust">
        <h1 className="gizli-yazi">Spor</h1>
        <div className="bolum-secimi" role="radiogroup" aria-label="Bölüm">
          {(Object.keys(BOLUMLER) as Bolum[]).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="spor-bolumu"
                checked={bolum === secenek}
                onChange={() => setBolum(secenek)}
              />
              {BOLUMLER[secenek]}
            </label>
          ))}
        </div>
      </header>
      {/* Bölümler gizlenir ama kapanmaz; seçili gün ve arama yazısı kaybolmaz. */}
      <div className="bolum" hidden={bolum !== 'spor'}>
        <SporGunu acik={acik && bolum === 'spor'} ustRenkDegisti={ustRenkDegisti} />
      </div>
      <div className="bolum" hidden={bolum !== 'antrenman'}>
        <AntrenmanEkrani acik={acik && bolum === 'antrenman'} />
      </div>
    </>
  )
}

type AcikForm =
  | { tur: 'secim' }
  // null: yeni kayıt
  | { tur: 'aktivite'; aktiviteTuru: AktiviteTuru; gun: string; aktivite: Aktivite | null }
  | { tur: 'antrenman'; antrenman: Antrenman }

interface Okunan {
  gun: string
  aktiviteler: Aktivite[]
  antrenmanlar: Antrenman[]
  hareketler: Hareket[]
}

/** Seçili günün aktiviteleri ve o gün biten ağırlık antrenmanları */
function SporGunu({ acik, ustRenkDegisti }: Ozellikler) {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<Okunan>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  const oku = useCallback(async () => {
    try {
      const [aktiviteler, antrenmanlar, hareketler] = await Promise.all([
        aktiviteleriGetir(gun),
        antrenmanlariGetir(),
        hareketleriGetir(),
      ])
      setOkunan({ gun, aktiviteler, antrenmanlar, hareketler })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [gun])

  useEffect(() => {
    if (acik) void oku()
  }, [acik, oku])

  const ustRenk = form?.tur === 'aktivite' ? `--akt-${form.aktiviteTuru}` : '--zemin'
  useEffect(() => ustRenkDegisti(ustRenk), [ustRenk, ustRenkDegisti])

  const kapat = () => setForm(undefined)
  const degisti = () => {
    setForm(undefined)
    void oku()
  }

  // Hızlı gün değişiminde başka günün kayıtları bir an bile görünmesin.
  const gunun = okunan?.gun === gun ? okunan : undefined
  const suren = okunan?.antrenmanlar.find(({ bitis }) => bitis === null)
  const kartlar = gunun && [
    ...gunun.aktiviteler.map((aktivite) => ({
      zaman: aktivite.eklenme,
      kart: (
        <AktiviteKarti
          key={aktivite.id}
          aktivite={aktivite}
          sec={() => setForm({ tur: 'aktivite', aktiviteTuru: aktivite.tur, gun, aktivite })}
        />
      ),
    })),
    ...gunun.antrenmanlar
      .filter(({ baslangic, bitis }) => bitis !== null && gunYaz(new Date(baslangic)) === gun)
      .map((antrenman) => ({
        zaman: antrenman.baslangic,
        kart: (
          <AntrenmanKarti
            key={antrenman.id}
            antrenman={antrenman}
            sec={() => setForm({ tur: 'antrenman', antrenman })}
          />
        ),
      })),
  ]

  return (
    <>
      <div className="gun-satiri">
        <button type="button" aria-label="Önceki gün" onClick={() => gunSec(gunEkle(gun, -1))}>
          <Ikon ad="sol" />
        </button>
        <p aria-live="polite">{gunTarihi(gun, bugun)}</p>
        <button
          type="button"
          aria-label="Sonraki gün"
          disabled={gun >= bugun}
          onClick={() => gunSec(gunEkle(gun, 1))}
        >
          <Ikon ad="sag" />
        </button>
      </div>

      <div className="kaydirilan spor-gunu">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {suren && <DevamEt suren={suren} ac={() => setForm({ tur: 'antrenman', antrenman: suren })} />}
        <div className="aktiviteler">
          {kartlar?.sort((a, b) => a.zaman - b.zaman).map(({ kart }) => kart)}
          {kartlar?.length === 0 && (
            <BosListe
              ikon="kosu"
              yazi={gun === bugun ? 'Bugün henüz aktivite yok. Aşağıdan ekle.' : 'Bu gün aktivite yok.'}
            />
          )}
          {gun !== bugun && (
            <button type="button" className="ikincil" onClick={() => gunSec(bugun)}>
              Bugüne dön
            </button>
          )}
        </div>
      </div>

      <div className="alt-islem">
        <button
          type="button"
          className="ana-dugme"
          disabled={!gunun}
          onClick={() => setForm({ tur: 'secim' })}
        >
          Aktivite ekle
        </button>
      </div>

      {form?.tur === 'secim' && (
        <TurSecimi
          gunYazisi={gunTarihi(gun, bugun)}
          dinlenmeVar={!!gunun?.aktiviteler.some(({ tur }) => tur === 'dinlenme')}
          kapat={kapat}
          sec={(aktiviteTuru) => setForm({ tur: 'aktivite', aktiviteTuru, gun, aktivite: null })}
        />
      )}
      {form?.tur === 'aktivite' && (
        <AktiviteFormu
          tur={form.aktiviteTuru}
          gun={form.gun}
          gunYazisi={gunTarihi(form.gun, bugun)}
          aktivite={form.aktivite}
          kapat={kapat}
          degisti={degisti}
        />
      )}
      {okunan && form?.tur === 'antrenman' && (
        <AntrenmanPenceresi
          antrenman={form.antrenman}
          antrenmanlar={okunan.antrenmanlar}
          hareketler={okunan.hareketler}
          hareketEklendi={oku}
          kapat={degisti}
        />
      )}
    </>
  )
}

interface SecimOzellikleri {
  gunYazisi: string
  /** Bir güne tek dinlenme işareti yeter. */
  dinlenmeVar: boolean
  kapat: () => void
  sec: (tur: AktiviteTuru) => void
}

function TurSecimi({ gunYazisi, dinlenmeVar, kapat, sec }: SecimOzellikleri) {
  return (
    <Pencere baslikKimligi="tur-secimi-basligi" vazgec={kapat}>
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="tur-secimi-basligi">Ne yaptın?</h1>
          <p className="antrenman-zamani soluk">{gunYazisi}</p>
        </header>
        <div className="kaydirilan">
          <div className="raflar tur-kutulari">
            {AKTIVITE_TURLERI.map((tur) => (
              <button
                key={tur}
                type="button"
                className={`akt-${tur} raf`}
                disabled={tur === 'dinlenme' && dinlenmeVar}
                onClick={() => sec(tur)}
              >
                <strong>{AKTIVITE_ADLARI[tur]}</strong>
                {tur === 'ozel' && <span>Kendi sporun</span>}
                {tur === 'dinlenme' && dinlenmeVar && <span>İşaretli</span>}
                <Ikon ad={tur} boyut={60} />
              </button>
            ))}
          </div>
          <p className="soluk">Ağırlık antrenmanın, bitirince buraya kendiliğinden gelir.</p>
        </div>
        <div className="alt-islem alt-kenar">
          <button type="button" className="ikincil" onClick={kapat}>
            Vazgeç
          </button>
        </div>
      </div>
    </Pencere>
  )
}
