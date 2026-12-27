import { useCallback, useEffect, useRef, useState } from 'react'
import { AKTIVITE_ADLARI, AKTIVITE_TURLERI } from './aktivite'
import { AktiviteFormu } from './AktiviteFormu'
import { AktiviteKarti, AntrenmanKarti } from './AktiviteKarti'
import { AntrenmanEkrani, DevamEt } from './AntrenmanEkrani'
import { AntrenmanPenceresi } from './AntrenmanPenceresi'
import { AyTakvimi } from './AyTakvimi'
import { BosListe } from './BosListe'
import { gunEkle, gunTarihi } from './gun'
import {
  ayinGunleri,
  ayYazisi,
  farkYazisi,
  gunleriTopla,
  gunuOzetle,
  haftaninGunleri,
  haftaYazisi,
  type TakvimKayitlari,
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

interface Okunan extends TakvimKayitlari {
  /** Okunan ilk ve son gün */
  aralik: string
  hareketler: Hareket[]
}

/** Hafta şeridi veya ay takvimi, seçili günün aktiviteleri ve o gün biten ağırlık antrenmanları */
function SporGunu({ acik, ustRenkDegisti }: Ozellikler) {
  const { bugun, gun, gunSec } = useGun()
  const [okunan, setOkunan] = useState<Okunan>()
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')
  const [ayAcik, setAyAcik] = useState(false)
  const donemGunleri = ayAcik ? ayinGunleri : haftaninGunleri
  const gunler = donemGunleri(gun)
  const ilk = gunler[0]!
  const son = gunler.at(-1)!
  const aralik = `${ilk} ${son}`
  const istenen = useRef(aralik)

  const oku = useCallback(async () => {
    istenen.current = aralik
    try {
      const [aktiviteler, ogunKayitlari, antrenmanlar, hedefler, hareketler] = await Promise.all([
        aktiviteleriGetir(ilk, son),
        ogunKayitlariniGetir(ilk, son),
        antrenmanlariGetir(),
        hedefleriGetir(),
        hareketleriGetir(),
      ])
      // Hızlı geçişlerde geç gelen eski hafta veya ay, yenisinin yerine geçmesin.
      if (istenen.current !== aralik) return
      setOkunan({ aralik, aktiviteler, ogunKayitlari, antrenmanlar, hedefler, hareketler })
      setHata('')
    } catch {
      setHata('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [aralik, ilk, son])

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

  // Başka haftanın veya ayın kayıtları bir an bile görünmesin.
  const ozetler =
    okunan?.aralik === aralik ? gunler.map((g) => gunuOzetle(g, okunan)) : undefined
  const toplam = ozetler && gunleriTopla(ozetler)
  const gunun = ozetler?.find((ozet) => ozet.gun === gun)
  const suren = okunan?.antrenmanlar.find(({ bitis }) => bitis === null)
  const sonrakiSon = donemGunleri(gunEkle(son, 1)).at(-1)!
  const donem = ayAcik ? 'ay' : 'hafta'
  const Takvim = ayAcik ? AyTakvimi : HaftaSeridi

  return (
    <>
      <div className="gun-satiri">
        <button type="button" aria-label={`Önceki ${donem}`} onClick={() => gunSec(gunEkle(ilk, -1))}>
          <Ikon ad="sol" />
        </button>
        <button
          type="button"
          className="donem-dugmesi"
          aria-expanded={ayAcik}
          onClick={() => setAyAcik(!ayAcik)}
        >
          <span aria-live="polite">
            {ayAcik ? ayYazisi(gun, bugun) : haftaYazisi(gunler, bugun)}
          </span>
          <Ikon ad={ayAcik ? 'yukari' : 'asagi'} boyut={18} />
          <span className="gizli-yazi">{ayAcik ? 'Haftayı göster' : 'Ayı göster'}</span>
        </button>
        <button
          type="button"
          aria-label={`Sonraki ${donem}`}
          disabled={son >= bugun}
          onClick={() => gunSec(sonrakiSon < bugun ? sonrakiSon : bugun)}
        >
          <Ikon ad="sag" />
        </button>
      </div>

      <div className="kaydirilan spor-gunu">
        <Takvim
          gunler={ozetler ?? gunler.map((g) => ({ gun: g, kayitlar: [], kaloriFarki: null }))}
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
        <h2 className="gun-basligi">{gunTarihi(gun, bugun)}</h2>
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
        {toplam && gunun && (
          <div className="gun-dipnotu soluk">
            {gunun.kaloriFarki !== null && (
              <p>
                {gunTarihi(gun, bugun)}, hedefe göre{' '}
                <strong>{farkYazisi(gunun.kaloriFarki)} kcal</strong>
              </p>
            )}
            <p>
              {ayAcik ? 'Ay' : 'Hafta'} toplamı: {toplam.aktivite} aktivite
              {toplam.dinlenme > 0 && `, ${toplam.dinlenme} dinlenme`}
            </p>
          </div>
        )}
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
