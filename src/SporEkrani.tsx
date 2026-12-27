import { useCallback, useEffect, useRef, useState } from 'react'
import { AKTIVITE_ADLARI, AKTIVITE_TURLERI } from './aktivite'
import { AktiviteFormu } from './AktiviteFormu'
import { AktiviteKarti, AntrenmanKarti } from './AktiviteKarti'
import { AntrenmanEkrani, DevamEt } from './AntrenmanEkrani'
import { AntrenmanPenceresi } from './AntrenmanPenceresi'
import { BosListe } from './BosListe'
import { gunEkle, gunTarihi } from './gun'
import {
  farkYazisi,
  gunuOzetle,
  haftaninGunleri,
  haftaYazisi,
  haftayiTopla,
  type HaftaKayitlari,
  type HaftaToplami,
} from './hafta'
import { HaftaSeridi } from './HaftaSeridi'
import { Ikon } from './Ikon'
import { Pencere } from './Pencere'
import { useGun } from './useGun'
import {
  aktiviteleriGetir,
  antrenmanlariGetir,
  hareketleriGetir,
  hedefleriGetir,
  ogunKayitlariniGetir,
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

interface Okunan extends HaftaKayitlari {
  /** Haftanın pazartesisi */
  pazartesi: string
  hareketler: Hareket[]
}

/** Hafta şeridi, seçili günün aktiviteleri ve o gün biten ağırlık antrenmanları */
function SporGunu({ acik, ustRenkDegisti }: Ozellikler) {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<Okunan>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')
  const gunler = haftaninGunleri(gun)
  const pazartesi = gunler[0]!
  const pazar = gunler[6]!
  const istenen = useRef(pazartesi)

  const oku = useCallback(async () => {
    istenen.current = pazartesi
    try {
      const [aktiviteler, ogunKayitlari, antrenmanlar, hedefler, hareketler] = await Promise.all([
        aktiviteleriGetir(pazartesi, pazar),
        ogunKayitlariniGetir(pazartesi, pazar),
        antrenmanlariGetir(),
        hedefleriGetir(),
        hareketleriGetir(),
      ])
      // Hızlı hafta değişiminde geç gelen eski hafta, yenisinin yerine geçmesin.
      if (istenen.current !== pazartesi) return
      setOkunan({ pazartesi, aktiviteler, ogunKayitlari, antrenmanlar, hedefler, hareketler })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [pazartesi, pazar])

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

  // Başka haftanın kayıtları bir an bile görünmesin.
  const hafta =
    okunan?.pazartesi === pazartesi ? gunler.map((g) => gunuOzetle(g, okunan)) : undefined
  const gunun = hafta?.find((ozet) => ozet.gun === gun)
  const suren = okunan?.antrenmanlar.find(({ bitis }) => bitis === null)
  const sonrakiPazar = gunEkle(pazar, 7)

  return (
    <>
      <div className="gun-satiri">
        <button type="button" aria-label="Önceki hafta" onClick={() => gunSec(gunEkle(pazartesi, -1))}>
          <Ikon ad="sol" />
        </button>
        <p aria-live="polite">{haftaYazisi(gunler, bugun)}</p>
        <button
          type="button"
          aria-label="Sonraki hafta"
          disabled={pazar >= bugun}
          onClick={() => gunSec(sonrakiPazar < bugun ? sonrakiPazar : bugun)}
        >
          <Ikon ad="sag" />
        </button>
      </div>

      <div className="kaydirilan spor-gunu">
        <HaftaSeridi
          gunler={hafta ?? gunler.map((g) => ({ gun: g, kayitlar: [], kaloriFarki: null }))}
          secili={gun}
          bugun={bugun}
          sec={gunSec}
        />
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {suren && <DevamEt suren={suren} ac={() => setForm({ tur: 'antrenman', antrenman: suren })} />}
        <h2 className="gun-basligi">
          {gunTarihi(gun, bugun)}
          {gunun && gunun.kaloriFarki !== null && (
            <span className="soluk">{farkYazisi(gunun.kaloriFarki)} kcal</span>
          )}
        </h2>
        <div className="aktiviteler">
          {gunun?.kayitlar.map((kayit) =>
            kayit.tur === 'antrenman' ? (
              <AntrenmanKarti
                key={kayit.antrenman.id}
                antrenman={kayit.antrenman}
                sec={() => setForm({ tur: 'antrenman', antrenman: kayit.antrenman })}
              />
            ) : (
              <AktiviteKarti
                key={kayit.aktivite.id}
                aktivite={kayit.aktivite}
                sec={() =>
                  setForm({
                    tur: 'aktivite',
                    aktiviteTuru: kayit.tur,
                    gun,
                    aktivite: kayit.aktivite,
                  })
                }
              />
            ),
          )}
          {gunun?.kayitlar.length === 0 && (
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
        {hafta && <HaftaDipnotu {...haftayiTopla(hafta, bugun)} />}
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
          dinlenmeVar={!!gunun?.kayitlar.some(({ tur }) => tur === 'dinlenme')}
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

function HaftaDipnotu({ aktivite, dinlenme, kaloriFarki, kaloriGunu }: HaftaToplami) {
  return (
    <div className="hafta-dipnotu soluk">
      <p>
        Hafta toplamı: {aktivite} aktivite{dinlenme > 0 && `, ${dinlenme} dinlenme`}
      </p>
      {kaloriGunu > 0 && (
        <p>
          Hedefe göre {farkYazisi(kaloriFarki)} kcal (biten {kaloriGunu} gün)
        </p>
      )}
    </div>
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
