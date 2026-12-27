import { useState } from 'react'
import { Soru } from './Pencere'

/** Formdaki kaydetme ve silme işlemi: aynı anda bir tane çalışır, hatası formda görünür. */
export function useFormIslemi() {
  const [mesgul, setMesgul] = useState(false)
  const [hata, setHata] = useState('')
  const [soru, setSoru] = useState<'sil' | 'vazgec' | 'uzerine'>()

  async function calistir(islem: () => Promise<void>, hataYazisi: string) {
    if (mesgul) return
    setMesgul(true)
    setHata('')
    try {
      await islem()
    } catch {
      setHata(hataYazisi)
      setSoru(undefined)
      setMesgul(false)
    }
  }

  return { mesgul, hata, soru, setSoru, calistir }
}

interface Ozellikler {
  islem: ReturnType<typeof useFormIslemi>
  /** Kaydedilmemiş değişiklik varsa sorar, yoksa kapatır. */
  vazgec: () => void
  kapat: () => void
  silSorusu: string
  sil: () => Promise<void>
  /** Kaydetmek başka bir kaydın yerine geçecekse sorulur. */
  uzerine?: { yazi: string; kaydet: () => Promise<void> }
}

/** Formun altındaki Vazgeç ve Kaydet düğmeleri; gerekince yerlerinde soru çıkar. */
export function FormAlti({ islem, vazgec, kapat, silSorusu, sil, uzerine }: Ozellikler) {
  const { mesgul, hata, soru, setSoru, calistir } = islem
  return (
    <div className="alt-islem alt-kenar">
      {hata && (
        <p className="hata" role="alert">
          {hata}
        </p>
      )}
      {soru === 'sil' ? (
        <Soru
          yazi={silSorusu}
          onayYazisi="Sil"
          mesgul={mesgul}
          geriDon={() => setSoru(undefined)}
          onayla={() => void calistir(sil, 'Silinemedi. Yeniden dene.')}
        />
      ) : soru === 'uzerine' && uzerine ? (
        <Soru
          yazi={uzerine.yazi}
          onayYazisi="Değiştir"
          mesgul={mesgul}
          geriDon={() => setSoru(undefined)}
          onayla={() => void calistir(uzerine.kaydet, 'Kaydedilemedi. Yeniden dene.')}
        />
      ) : soru === 'vazgec' ? (
        <Soru
          yazi="Yazdıkların kaydedilmeden kapatılsın mı?"
          onayYazisi="Kapat"
          mesgul={mesgul}
          geriDon={() => setSoru(undefined)}
          onayla={kapat}
        />
      ) : (
        <div className="ikili">
          <button type="button" className="ikincil" onClick={vazgec}>
            Vazgeç
          </button>
          <button type="submit" className="ana-dugme" disabled={mesgul}>
            Kaydet
          </button>
        </div>
      )}
    </div>
  )
}
