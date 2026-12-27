import { useEffect, useRef, useState } from 'react'
import { gunTarihi, gununuBul, gunYaz } from './gun'
import { Ikon } from './Ikon'
import { sayiYaz } from './metin'
import { Pencere, Soru } from './Pencere'
import { SayiFormu } from './SayiFormu'
import { BARDAK_ML, litreYazisi, miktariOku, suDurumu, suHedefiniOku, suToplami } from './su'
import { SurahiCizimi } from './SurahiCizimi'
import { suEkle, suHedefiKaydet, suSil, type SuKaydi } from './veritabani'

/** Bardak eğilene kadar geçen süre ve suyun dökülme süresi, ms. stil.css'tekiyle aynıdır. */
const GECIKME = 450
const DOKULME = 750

const hareketAz = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sayı, sürahideki suyla birlikte yükselir; su silinince hemen düşer. */
function useAkanSayi(hedef: number): number {
  const [gorunen, setGorunen] = useState(hedef)
  const suAnki = useRef(hedef)

  useEffect(() => {
    const ilk = suAnki.current
    const yaz = (deger: number) => {
      suAnki.current = deger
      setGorunen(deger)
    }
    if (hedef <= ilk || hareketAz()) {
      yaz(hedef)
      return
    }
    let kare = 0
    const baslangic = performance.now() + GECIKME
    const ilerlet = (an: number) => {
      const oran = Math.min(1, Math.max(0, (an - baslangic) / DOKULME))
      yaz(Math.round(ilk + (hedef - ilk) * oran))
      if (oran < 1) kare = requestAnimationFrame(ilerlet)
    }
    kare = requestAnimationFrame(ilerlet)
    return () => cancelAnimationFrame(kare)
  }, [hedef])

  return gorunen
}

interface Ozellikler {
  gun: string
  bugun: string
  /** İlk içilen başta */
  kayitlar: SuKaydi[]
  hedefMl: number | undefined
  /** Kayıtları yeniden okutur; pencere açık kalır. */
  degisti: () => Promise<void>
  kapat: () => void
}

export function SuPenceresi({ gun, bugun, kayitlar, hedefMl, degisti, kapat }: Ozellikler) {
  const [form, setForm] = useState<'miktar' | 'hedef'>()
  const [silinen, setSilinen] = useState<SuKaydi>()
  const [dokum, setDokum] = useState(0)
  const [hata, setHata] = useState('')
  const [mesgul, setMesgul] = useState(false)
  const ml = suToplami(kayitlar)
  const gorunenMl = useAkanSayi(ml)
  const son = kayitlar.at(-1)

  async function ekle(miktar: number) {
    await suEkle(gun, miktar)
    setDokum((onceki) => onceki + 1)
    setHata('')
    await degisti()
  }

  async function sil(kayit: SuKaydi) {
    if (mesgul) return
    setMesgul(true)
    try {
      await suSil(kayit.id)
      setDokum(0)
      setSilinen(undefined)
      setHata('')
      await degisti()
    } catch {
      setHata('Silinemedi. Yeniden dene.')
    }
    setMesgul(false)
  }

  const saat = ({ eklenme }: SuKaydi) =>
    // Takvim günü, gün 04.00'te başlamadan önce eklenmiş gece kayıtları içindir.
    [gununuBul(new Date(eklenme)), gunYaz(new Date(eklenme))].includes(gun)
      ? new Date(eklenme).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      : 'Sonradan eklendi'

  return (
    <Pencere baslikKimligi="su-basligi" vazgec={kapat}>
      <div className="pencere-ici">
        <header className="ust su-ustu">
          <div>
            <h1 id="su-basligi">Su</h1>
            <p className="soluk">{gunTarihi(gun, bugun)}</p>
          </div>
          {gun === bugun ? (
            <button type="button" onClick={() => setForm('hedef')}>
              {hedefMl === undefined ? 'Hedef gir' : `Hedef ${litreYazisi(hedefMl)} litre`}
            </button>
          ) : (
            hedefMl !== undefined && <span>Hedef {litreYazisi(hedefMl)} litre</span>
          )}
        </header>

        <div className="kaydirilan su-ici">
          <SurahiCizimi ml={ml} hedefMl={hedefMl} dokum={dokum} />
          <p className="su-sayisi" aria-hidden="true">
            <strong>{litreYazisi(gorunenMl)}</strong> litre
          </p>
          <p className="su-durumu" role="status">
            <span className="gizli-yazi">{litreYazisi(ml)} litre. </span>
            {hedefMl !== undefined && suDurumu(ml, hedefMl)}
          </p>
          {kayitlar.length > 0 && (
            <ul className="su-listesi" aria-label="Eklenenler">
              {[...kayitlar].reverse().map((kayit) => (
                <li key={kayit.id}>
                  <strong>{kayit.ml} ml</strong>
                  <span className="soluk">{saat(kayit)}</span>
                  <button
                    type="button"
                    aria-label={`${kayit.ml} ml, ${saat(kayit)}: sil`}
                    onClick={() => setSilinen(kayit)}
                  >
                    <Ikon ad="carpi" boyut={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="alt-islem alt-kenar">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          {silinen ? (
            <Soru
              yazi={`${silinen.ml} ml su silinsin mi?`}
              onayYazisi="Sil"
              mesgul={mesgul}
              geriDon={() => setSilinen(undefined)}
              onayla={() => void sil(silinen)}
            />
          ) : (
            <>
              <div className="ikili su-dugmeleri">
                <button
                  type="button"
                  className="ana-dugme"
                  onClick={() => void ekle(BARDAK_ML).catch(() => setHata('Kaydedilemedi. Yeniden dene.'))}
                >
                  Bardak ekle, {BARDAK_ML} ml
                </button>
                <button type="button" className="ikincil" onClick={() => setForm('miktar')}>
                  Miktar yaz
                </button>
              </div>
              <div className="ikili">
                <button
                  type="button"
                  className="yazi-dugmesi"
                  disabled={!son || mesgul}
                  onClick={() => son && void sil(son)}
                >
                  Geri al
                </button>
                <button type="button" className="yazi-dugmesi" onClick={kapat}>
                  Kapat
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {form === 'miktar' && (
        <SayiFormu
          baslik="Ne kadar içtin?"
          etiket="Miktar (ml)"
          ilkDeger=""
          tamSayi
          oku={miktariOku}
          kaydet={ekle}
          kapat={() => setForm(undefined)}
        />
      )}
      {form === 'hedef' && (
        <SayiFormu
          baslik="Su hedefi"
          aciklama="Bugünden itibaren her gün için geçerli olur. Geçmiş günlerin hedefi değişmez."
          etiket="Günlük hedef (litre)"
          ilkDeger={hedefMl === undefined ? '' : sayiYaz(hedefMl / 1000)}
          oku={suHedefiniOku}
          kaydet={async (yeni) => {
            await suHedefiKaydet({ baslangic: bugun, ml: yeni })
            await degisti()
          }}
          kapat={() => setForm(undefined)}
        />
      )}
    </Pencere>
  )
}
