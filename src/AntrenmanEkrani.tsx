import { useEffect, useState } from 'react'
import { ANTRENMAN_TURLERI, sablonunHareketleri, TUR_ADLARI } from './antrenman'
import { setSayisi, sureYazisi } from './antrenmanKaydi'
import { AntrenmanNotu } from './AntrenmanNotu'
import { AntrenmanPenceresi } from './AntrenmanPenceresi'
import { AramaKutusu } from './BesinListesi'
import { BosListe } from './BosListe'
import { gunTarihi, gunYaz, tarihVeSaat } from './gun'
import { HareketFormu } from './HareketFormu'
import { HareketListesi } from './HareketListesi'
import { Ikon } from './Ikon'
import { Pencere } from './Pencere'
import { ProgramFormu } from './ProgramFormu'
import { SablonFormu } from './SablonFormu'
import {
  antrenmanBaslat,
  antrenmanlariGetir,
  hareketleriGetir,
  sablonlariGetir,
  type Antrenman,
  type Hareket,
  type Sablon,
} from './veritabani'

const BOLUMLER = { sablon: 'Şablonlar', hareket: 'Hareketler', gecmis: 'Geçmiş' }
type Bolum = keyof typeof BOLUMLER

type AcikForm =
  | { tur: 'sablonSecildi'; sablon: Sablon }
  // null: yeni kayıt
  | { tur: 'sablon'; sablon: Sablon | null }
  | { tur: 'program' }
  | { tur: 'hareket'; hareket: Hareket | null }
  | { tur: 'antrenman'; antrenman: Antrenman }

interface Okunan {
  sablonlar: Sablon[]
  hareketler: Hareket[]
  antrenmanlar: Antrenman[]
}

/** Spor sekmesinin Antrenman bölümü: şablonlar, hareketler ve geçmiş */
export function AntrenmanEkrani({ acik }: { acik: boolean }) {
  const [bolum, setBolum] = useState<Bolum>('sablon')
  const [okunan, setOkunan] = useState<Okunan>()
  const [arama, setArama] = useState('')
  const [form, setForm] = useState<AcikForm>()
  const [hata, setHata] = useState('')

  async function yenile() {
    try {
      const [sablonlar, hareketler, antrenmanlar] = await Promise.all([
        sablonlariGetir(),
        hareketleriGetir(),
        antrenmanlariGetir(),
      ])
      setOkunan({ sablonlar, hareketler, antrenmanlar })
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

  async function baslat(ad: string, hareketler: Hareket[], sablon?: Sablon) {
    try {
      setForm({ tur: 'antrenman', antrenman: await antrenmanBaslat(ad, hareketler, sablon) })
      setHata('')
    } catch {
      setForm(undefined)
      await yenile()
      setHata('Antrenman başlatılamadı. Süren antrenman varsa önce onu bitir.')
    }
  }

  const suren = okunan?.antrenmanlar.find(({ bitis }) => bitis === null)

  return (
    <>
      <div className="ust alt-bolum">
        <div className="secenekler uclu" role="radiogroup" aria-label="Bölüm">
          {(Object.keys(BOLUMLER) as Bolum[]).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="antrenman-bolumu"
                checked={bolum === secenek}
                onChange={() => setBolum(secenek)}
              />
              {BOLUMLER[secenek]}
            </label>
          ))}
        </div>
        {bolum === 'hareket' && (
          <AramaKutusu arama={arama} degistir={setArama} yazi="Hareket ara" />
        )}
      </div>

      <div className="kaydirilan">
        {hata && (
          <p className="hata" role="alert">
            {hata}
          </p>
        )}
        {suren && (
          <DevamEt suren={suren} ac={() => setForm({ tur: 'antrenman', antrenman: suren })} />
        )}
        {okunan && bolum === 'sablon' && (
          <SablonListesi
            {...okunan}
            sec={(sablon) => setForm({ tur: 'sablonSecildi', sablon })}
            yapistir={() => setForm({ tur: 'program' })}
          />
        )}
        {okunan && bolum === 'hareket' && (
          <HareketListesi
            hareketler={okunan.hareketler}
            arama={arama}
            sec={(hareket) => setForm({ tur: 'hareket', hareket })}
          />
        )}
        {okunan && bolum === 'gecmis' && (
          <Gecmis
            antrenmanlar={okunan.antrenmanlar.filter(({ bitis }) => bitis !== null)}
            sec={(antrenman) => setForm({ tur: 'antrenman', antrenman })}
          />
        )}
      </div>

      {bolum === 'sablon' && (
        <div className="alt-islem ikili">
          <button
            type="button"
            className="ikincil"
            disabled={!okunan || !!suren}
            onClick={() => void baslat('Antrenman', [])}
          >
            Boş antrenman
          </button>
          <button
            type="button"
            className="ana-dugme"
            disabled={!okunan}
            onClick={() => setForm({ tur: 'sablon', sablon: null })}
          >
            Şablon ekle
          </button>
        </div>
      )}
      {bolum === 'hareket' && (
        <div className="alt-islem">
          <button
            type="button"
            className="ana-dugme"
            disabled={!okunan}
            onClick={() => setForm({ tur: 'hareket', hareket: null })}
          >
            Hareket ekle
          </button>
        </div>
      )}

      {okunan && form?.tur === 'sablonSecildi' && (
        <SablonPenceresi
          sablon={form.sablon}
          hareketler={sablonunHareketleri(form.sablon.hareketler, okunan.hareketler)}
          suren={suren}
          kapat={kapat}
          duzenle={() => setForm({ tur: 'sablon', sablon: form.sablon })}
          baslat={baslat}
        />
      )}
      {okunan && form?.tur === 'sablon' && (
        <SablonFormu
          {...okunan}
          sablon={form.sablon}
          hareketEklendi={yenile}
          kapat={kapat}
          degisti={degisti}
        />
      )}
      {okunan && form?.tur === 'program' && (
        <ProgramFormu {...okunan} kapat={kapat} degisti={degisti} />
      )}
      {okunan && form?.tur === 'hareket' && (
        <HareketFormu {...okunan} hareket={form.hareket} kapat={kapat} degisti={degisti} />
      )}
      {okunan && form?.tur === 'antrenman' && (
        <AntrenmanPenceresi
          antrenman={form.antrenman}
          antrenmanlar={okunan.antrenmanlar}
          hareketler={okunan.hareketler}
          hareketEklendi={yenile}
          kapat={degisti}
        />
      )}
    </>
  )
}

/** Süren antrenmana dönme düğmesi */
export function DevamEt({ suren, ac }: { suren: Antrenman; ac: () => void }) {
  return (
    <button type="button" className="devam-et" onClick={ac}>
      <Ikon ad="antrenman" boyut={28} />
      <span>
        <strong>Devam et: {suren.ad}</strong>
        <span>
          {tarihVeSaat(suren.baslangic, gunYaz(new Date()))}, {setSayisi(suren)} set
        </span>
      </span>
      <Ikon ad="sag" />
    </button>
  )
}

interface ListeOzellikleri {
  sablonlar: Sablon[]
  hareketler: Hareket[]
  sec: (sablon: Sablon) => void
  yapistir: () => void
}

function SablonListesi({ sablonlar, hareketler, sec, yapistir }: ListeOzellikleri) {
  return (
    <>
      {sablonlar.length === 0 && (
        <BosListe ikon="antrenman" yazi="Henüz şablon yok. İlkini aşağıdan ekle." />
      )}
      <ul>
        {sablonlar.map((sablon) => {
          const adlar = sablonunHareketleri(sablon.hareketler, hareketler).map(({ ad }) => ad)
          const turAdi = sablon.tur && ANTRENMAN_TURLERI[sablon.tur]
          return (
            <li key={sablon.id}>
              <button type="button" className="besin" onClick={() => sec(sablon)}>
                <span className="besin-adi">{sablon.ad}</span>
                <span className="soluk sablon-ozeti">
                  {turAdi && turAdi !== sablon.ad && `${turAdi}: `}
                  {adlar.join(', ') || 'İçinde hareket kalmadı'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="ikincil program-yapistir" onClick={yapistir}>
        Program yapıştır
      </button>
    </>
  )
}

interface SablonOzellikleri {
  sablon: Sablon
  hareketler: Hareket[]
  suren: Antrenman | undefined
  kapat: () => void
  duzenle: () => void
  baslat: (ad: string, hareketler: Hareket[], sablon: Sablon) => Promise<void>
}

/** Şablona dokununca açılır: antrenman başlatılır veya şablon düzenlenir. */
function SablonPenceresi({
  sablon,
  hareketler,
  suren,
  kapat,
  duzenle,
  baslat,
}: SablonOzellikleri) {
  const [basliyor, setBasliyor] = useState(false)
  return (
    <Pencere baslikKimligi="sablon-basligi" vazgec={kapat}>
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="sablon-basligi">{sablon.ad}</h1>
        </header>
        <div className="kaydirilan">
          <AntrenmanNotu not={sablon.not} />
          <ol className="sirali">
            {hareketler.map((hareket) => (
              <li key={hareket.id}>
                <span>
                  <span className="besin-adi">{hareket.ad}</span>
                  <span className="soluk">
                    {sablon.hedefler[hareket.id] ?? TUR_ADLARI[hareket.tur]}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <button type="button" className="ikincil" onClick={duzenle}>
            Şablonu düzenle
          </button>
        </div>
        <div className="alt-islem alt-kenar">
          {suren && <p className="soluk">Önce süren antrenmanı bitir: {suren.ad}</p>}
          <div className="ikili">
            <button type="button" className="ikincil" onClick={kapat}>
              Vazgeç
            </button>
            <button
              type="button"
              className="ana-dugme"
              disabled={!!suren || basliyor}
              onClick={() => {
                setBasliyor(true)
                void baslat(sablon.ad, hareketler, sablon)
              }}
            >
              Başlat
            </button>
          </div>
        </div>
      </div>
    </Pencere>
  )
}

interface GecmisOzellikleri {
  antrenmanlar: Antrenman[]
  sec: (antrenman: Antrenman) => void
}

function Gecmis({ antrenmanlar, sec }: GecmisOzellikleri) {
  if (antrenmanlar.length === 0) return <BosListe ikon="bugun" yazi="Henüz bitmiş antrenman yok." />
  const bugun = gunYaz(new Date())
  return (
    <ul>
      {antrenmanlar.map((antrenman) => (
        <li key={antrenman.id}>
          <button type="button" className="besin" onClick={() => sec(antrenman)}>
            <span className="besin-adi">{antrenman.ad}</span>
            <span className="soluk">
              {gunTarihi(gunYaz(new Date(antrenman.baslangic)), bugun)},{' '}
              {sureYazisi(antrenman.bitis! - antrenman.baslangic)}, {setSayisi(antrenman)} set
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
