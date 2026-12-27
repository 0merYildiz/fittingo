import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { haftaHedefiniDenetle, oncekiHaftaHedefleri, type HaftaHedefiTaslagi } from './haftaHedefi'
import { Pencere } from './Pencere'
import { haftaHedefiEkle, haftaHedefiniDuzelt, haftaHedefiSil, type HaftaHedefi } from './veritabani'
import { VucutKutusu } from './VucutKutusu'

interface Ozellikler {
  /** Haftanın pazartesisi */
  hafta: string
  haftaAdi: string
  /** Düzeltilen hedef; yeni eklerken yok */
  hedef: HaftaHedefi | undefined
  /** Bütün haftaların hedefleri */
  hepsi: HaftaHedefi[]
  kapat: () => void
  degisti: () => Promise<void>
}

export function HaftaHedefiFormu({ hafta, haftaAdi, hedef, hepsi, kapat, degisti }: Ozellikler) {
  const ilk = { ad: hedef?.ad ?? '', kez: hedef ? String(hedef.kez) : '' }
  const [taslak, setTaslak] = useState<HaftaHedefiTaslagi>(ilk)
  const [hatalar, setHatalar] = useState<Partial<HaftaHedefiTaslagi>>({})
  const islem = useFormIslemi()
  const oneriler = hedef ? [] : oncekiHaftaHedefleri(hepsi, hafta)

  function vazgec() {
    if (taslak.ad !== ilk.ad || taslak.kez !== ilk.kez) islem.setSoru('vazgec')
    else kapat()
  }

  function sakla(ad: string, kez: number) {
    void islem.calistir(async () => {
      if (hedef) await haftaHedefiniDuzelt(hedef.id, ad, kez)
      else await haftaHedefiEkle(hafta, ad, kez)
      await degisti()
      kapat()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  function gonder(olay: FormEvent) {
    olay.preventDefault()
    const digerleri = hepsi.filter((diger) => diger.hafta === hafta && diger.id !== hedef?.id)
    const sonuc = haftaHedefiniDenetle(taslak, digerleri)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      document.getElementById(sonuc.hatalar.ad ? 'hafta-hedefi-ad' : 'hafta-hedefi-kez')?.focus()
      return
    }
    sakla(sonuc.ad, sonuc.kez)
  }

  const kutu = (alan: keyof HaftaHedefiTaslagi, ad: string) => ({
    kimlik: `hafta-hedefi-${alan}`,
    ad,
    deger: taslak[alan],
    hata: hatalar[alan],
    degistir: (deger: string) => {
      setTaslak({ ...taslak, [alan]: deger })
      setHatalar({ ...hatalar, [alan]: undefined })
    },
  })

  return (
    <Pencere baslikKimligi="hafta-hedefi-basligi" vazgec={vazgec}>
      <form onSubmit={gonder} noValidate>
        <header className="ust">
          <h1 id="hafta-hedefi-basligi">{haftaAdi}</h1>
        </header>
        <div className="kaydirilan">
          <VucutKutusu
            {...kutu('ad', 'Haftalık hedef')}
            inputMode="text"
            maxLength={40}
            placeholder="Örneğin antrenman"
          />
          <VucutKutusu
            {...kutu('kez', 'Haftada kaç kez')}
            inputMode="numeric"
            maxLength={2}
            placeholder="Örneğin 3"
          />
          {oneriler.length > 0 && (
            <section className="hedef-onerileri">
              <h2>Önceki haftalardan</h2>
              <div>
                {oneriler.map(({ ad, kez }) => (
                  <button type="button" key={ad} disabled={islem.mesgul} onClick={() => sakla(ad, kez)}>
                    {ad}, {kez} kez
                  </button>
                ))}
              </div>
            </section>
          )}
          {hedef && (
            <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
              Hedefi sil
            </button>
          )}
        </div>
        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu={hedef?.isaretler.length ? 'Hedef işaretleriyle birlikte silinsin mi?' : 'Hedef silinsin mi?'}
          sil={async () => {
            if (hedef) await haftaHedefiSil(hedef.id)
            await degisti()
            kapat()
          }}
        />
      </form>
    </Pencere>
  )
}
