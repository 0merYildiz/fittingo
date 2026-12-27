import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { gunTarihi } from './gun'
import { Pencere } from './Pencere'
import { vucutOlcusuKaydet, vucutOlcusuSil, type VucutOlcusu } from './veritabani'
import { olcuTaslagiOlustur, olcuYazisi, olcuyuDenetle, type OlcuAlani, type OlcuTaslagi } from './vucut'
import { VucutKutusu } from './VucutKutusu'

interface Ozellikler {
  /** null: yeni ölçü */
  olcu: VucutOlcusu | null
  /** Aynı günün ölçüsü var mı diye bakılır. */
  olculer: VucutOlcusu[]
  bugun: string
  kapat: () => void
  degisti: () => void
}

export function VucutOlcusuFormu({ olcu, olculer, bugun, kapat, degisti }: Ozellikler) {
  const [ilk] = useState(() => olcuTaslagiOlustur(olcu, bugun))
  const [taslak, setTaslak] = useState(ilk)
  const [hatalar, setHatalar] = useState<Partial<OlcuTaslagi>>({})
  const islem = useFormIslemi()
  const ayniGun = olculer.find(({ gun }) => gun === taslak.gun && gun !== olcu?.gun)

  function vazgec() {
    if (JSON.stringify(taslak) !== JSON.stringify(ilk)) islem.setSoru('vazgec')
    else kapat()
  }

  async function yaz() {
    const sonuc = olcuyuDenetle(taslak, bugun)
    if ('hatalar' in sonuc) return
    await vucutOlcusuKaydet(sonuc.olcu, olcu?.gun)
    degisti()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = olcuyuDenetle(taslak, bugun)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      document.getElementById(`olcu-${Object.keys(sonuc.hatalar)[0]}`)?.focus()
    } else if (ayniGun) islem.setSoru('uzerine')
    else void islem.calistir(yaz, 'Kaydedilemedi. Yeniden dene.')
  }

  const kutu = (alan: OlcuAlani, ad: string) => ({
    kimlik: `olcu-${alan}`,
    ad,
    deger: taslak[alan],
    hata: hatalar[alan],
    degistir: (deger: string) => {
      setTaslak({ ...taslak, [alan]: deger })
      setHatalar({ ...hatalar, [alan]: undefined })
      // Sorudan sonra gün değişirse eski soru ekranda kalmasın.
      islem.setSoru(undefined)
    },
  })

  return (
    <Pencere baslikKimligi="olcu-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="olcu-basligi">{olcu ? 'Ölçüyü düzelt' : 'Ölçü ekle'}</h1>
        </header>
        <div className="kaydirilan">
          <VucutKutusu {...kutu('kilo', 'Kilo (kg)')} />
          <VucutKutusu {...kutu('bel', 'Bel (cm, isteğe bağlı)')} />
          <VucutKutusu {...kutu('gun', 'Gün')} type="date" max={bugun} maxLength={undefined} />
          {olcu && (
            <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
              Ölçüyü sil
            </button>
          )}
        </div>
        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu="Bu ölçü silinsin mi? Geri alınamaz."
          sil={async () => {
            if (!olcu) return
            await vucutOlcusuSil(olcu.gun)
            degisti()
          }}
          uzerine={
            ayniGun && {
              yazi: `${gunTarihi(ayniGun.gun, bugun)} için ölçü var: ${olcuYazisi(ayniGun)}. Yerine bu ölçü geçsin mi?`,
              kaydet: yaz,
            }
          }
        />
      </form>
    </Pencere>
  )
}
