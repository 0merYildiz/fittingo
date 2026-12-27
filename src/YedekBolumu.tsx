import { useRef, useState, type ChangeEvent } from 'react'
import { hazirBesinleriEkle } from './hazirBesinler'
import { hazirSablonlariEkle } from './hazirProgram'
import { Pencere } from './Pencere'
import { tumVerileriGetir, verileriDegistir, type TumVeriler } from './veritabani'
import { veriOzeti, yedegiOku, yedekOlustur, type Yedek } from './yedek'

const EN_BUYUK_DOSYA = 50 * 1024 * 1024

type Mesaj = { tur: 'bilgi' | 'hata'; yazi: string }

async function yedekDosyasiHazirla(): Promise<File> {
  const { ad, icerik } = yedekOlustur(await tumVerileriGetir(), new Date())
  return new File([icerik], ad, { type: 'application/json' })
}

/** iPhone'da paylaşma menüsünü açar, bilgisayarda dosyayı indirir. */
async function dosyayiVer(dosya: File): Promise<string> {
  // "standalone" yalnızca iPhone ve iPad'in tarayıcısında bulunur.
  if ('standalone' in navigator && navigator.canShare?.({ files: [dosya] })) {
    await navigator.share({ files: [dosya] })
    return "Yedek hazırlandı. Dosyalar'da göründüğünü kontrol et."
  }
  const adres = URL.createObjectURL(dosya)
  const baglanti = document.createElement('a')
  baglanti.href = adres
  baglanti.download = dosya.name
  baglanti.click()
  setTimeout(() => URL.revokeObjectURL(adres), 60_000)
  return `Yedek indirildi: ${dosya.name}`
}

const hataAdi = (hata: unknown) => (hata instanceof Error || hata instanceof DOMException ? hata.name : '')

function useYedekAl() {
  const [mesaj, setMesaj] = useState<Mesaj>()
  // iPhone menüyü geç kalmış sayıp açmazsa hazır dosya burada bekler.
  const [bekleyen, setBekleyen] = useState<File>()
  const [mesgul, setMesgul] = useState(false)

  async function yedekAl() {
    if (mesgul) return
    setMesgul(true)
    setMesaj(undefined)
    let dosya = bekleyen
    try {
      dosya ??= await yedekDosyasiHazirla()
      setMesaj({ tur: 'bilgi', yazi: await dosyayiVer(dosya) })
      setBekleyen(undefined)
    } catch (hata) {
      if (hataAdi(hata) === 'AbortError') {
        setBekleyen(undefined)
        setMesaj({ tur: 'bilgi', yazi: 'Yedek kaydedilmedi.' })
      } else if (hataAdi(hata) === 'NotAllowedError' && dosya && !bekleyen) {
        setBekleyen(dosya)
      } else {
        setBekleyen(undefined)
        setMesaj({ tur: 'hata', yazi: 'Yedek alınamadı. Yeniden dene.' })
      }
    } finally {
      setMesgul(false)
    }
  }

  return { yedekAl, mesaj, mesgul, dugmeYazisi: bekleyen ? 'Dosya hazır, kaydet' : 'Yedek al' }
}

function MesajYazisi({ mesaj }: { mesaj: Mesaj | undefined }) {
  return (
    <p className={mesaj?.tur === 'hata' ? 'hata' : 'soluk'} role="status">
      {mesaj?.yazi}
    </p>
  )
}

export function YedekBolumu({ yuklendi }: { yuklendi: () => void }) {
  const dosyaKutusu = useRef<HTMLInputElement>(null)
  const { yedekAl, mesaj, mesgul, dugmeYazisi } = useYedekAl()
  const [yukleme, setYukleme] = useState<Mesaj>()
  const [secilen, setSecilen] = useState<{ yedek: Yedek; mevcut: TumVeriler }>()

  async function dosyaSecildi(olay: ChangeEvent<HTMLInputElement>) {
    const dosya = olay.target.files?.[0]
    // Aynı dosya yeniden seçilebilsin.
    olay.target.value = ''
    if (!dosya) return
    setYukleme(undefined)
    try {
      if (dosya.size > EN_BUYUK_DOSYA) {
        setYukleme({ tur: 'hata', yazi: 'Bu dosya bir Fittingo yedeği için çok büyük.' })
        return
      }
      const sonuc = yedegiOku(await dosya.text())
      if ('hata' in sonuc) setYukleme({ tur: 'hata', yazi: sonuc.hata })
      else setSecilen({ yedek: sonuc.yedek, mevcut: await tumVerileriGetir() })
    } catch {
      setYukleme({ tur: 'hata', yazi: 'Dosya okunamadı. Yeniden dene.' })
    }
  }

  return (
    <section className="kart" aria-labelledby="yedek-basligi">
      <h2 id="yedek-basligi">Yedekleme</h2>
      <p className="soluk">
        Kayıtların yalnızca bu telefonda. Yedek dosyası şifresizdir, nereye kaydedeceğini sen
        seçersin.
      </p>
      <button type="button" className="ikincil" disabled={mesgul} onClick={() => void yedekAl()}>
        {dugmeYazisi}
      </button>
      <MesajYazisi mesaj={mesaj} />
      <button type="button" className="ikincil" onClick={() => dosyaKutusu.current?.click()}>
        Yedekten geri yükle
      </button>
      <MesajYazisi mesaj={yukleme} />
      <input
        ref={dosyaKutusu}
        type="file"
        accept=".json,application/json"
        aria-label="Yedek dosyası"
        hidden
        onChange={(olay) => void dosyaSecildi(olay)}
      />

      {secilen && (
        <GeriYukle
          {...secilen}
          kapat={() => setSecilen(undefined)}
          yuklendi={() => {
            setSecilen(undefined)
            setYukleme({
              tur: 'bilgi',
              yazi: `Yedek yüklendi: ${veriOzeti(secilen.yedek.veriler)}.`,
            })
            yuklendi()
          }}
        />
      )}
    </section>
  )
}

interface GeriYukleOzellikleri {
  yedek: Yedek
  mevcut: TumVeriler
  kapat: () => void
  yuklendi: () => void
}

/** Mevcut verinin yerine geçmeden önce ne olacağını gösterir ve onay ister. */
function GeriYukle({ yedek, mevcut, kapat, yuklendi }: GeriYukleOzellikleri) {
  const { yedekAl, mesaj, mesgul, dugmeYazisi } = useYedekAl()
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const tarih = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(yedek.tarih),
  )

  async function yukle() {
    if (yukleniyor) return
    setYukleniyor(true)
    setHata('')
    try {
      await verileriDegistir(yedek.veriler)
      // Eski yedekte hazır besinler yoktur. Eklenemezse sonraki açılışta eklenir.
      await hazirBesinleriEkle().catch(() => {})
      await hazirSablonlariEkle().catch(() => {})
      yuklendi()
    } catch {
      setHata('Yüklenemedi. Telefondaki verilerin olduğu gibi duruyor.')
      setYukleniyor(false)
    }
  }

  return (
    <Pencere baslikKimligi="geri-yukleme-basligi" vazgec={() => !yukleniyor && kapat()}>
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="geri-yukleme-basligi">Yedekten geri yükle</h1>
        </header>
        <div className="kaydirilan">
          <h2>Gelecek olan yedek</h2>
          <p>{tarih}</p>
          <p>{veriOzeti(yedek.veriler)}</p>
          <h2>Silinecek olan, telefondaki veri</h2>
          <p>{veriOzeti(mevcut)}</p>
          <p className="soluk">
            Yedek, telefondaki verinin yerine geçer; ikisi birleşmez. Bu işlem geri alınamaz, o yüzden
            önce mevcut verinin yedeğini al.
          </p>
          <button type="button" className="ikincil" disabled={mesgul} onClick={() => void yedekAl()}>
            {dugmeYazisi === 'Yedek al' ? 'Mevcut verinin yedeğini al' : dugmeYazisi}
          </button>
          <MesajYazisi mesaj={mesaj} />
        </div>
        <div className="alt-islem alt-kenar">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          <div className="ikili">
            <button type="button" className="ikincil" disabled={yukleniyor} onClick={kapat}>
              Vazgeç
            </button>
            <button
              type="button"
              className="tehlikeli"
              disabled={yukleniyor || mesgul}
              onClick={() => void yukle()}
            >
              Sil ve yükle
            </button>
          </div>
        </div>
      </div>
    </Pencere>
  )
}
