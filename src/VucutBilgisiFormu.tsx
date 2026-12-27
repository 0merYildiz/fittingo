import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { Pencere } from './Pencere'
import { vucutBilgisiKaydet, type VucutBilgisi } from './veritabani'
import { bilgiTaslagiOlustur, bilgiyiDenetle, type BilgiAlani, type BilgiTaslagi } from './vucut'
import { VucutKutusu } from './VucutKutusu'

interface Ozellikler {
  bilgi: VucutBilgisi | undefined
  kapat: () => void
  degisti: () => void
}

export function VucutBilgisiFormu({ bilgi, kapat, degisti }: Ozellikler) {
  const [ilk] = useState(() => bilgiTaslagiOlustur(bilgi))
  const [taslak, setTaslak] = useState(ilk)
  const [hatalar, setHatalar] = useState<Partial<BilgiTaslagi>>({})
  const islem = useFormIslemi()

  function vazgec() {
    if (JSON.stringify(taslak) !== JSON.stringify(ilk)) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = bilgiyiDenetle(taslak)
    if ('hatalar' in sonuc) {
      setHatalar(sonuc.hatalar)
      document.getElementById(`bilgi-${Object.keys(sonuc.hatalar)[0]}`)?.focus()
      return
    }
    void islem.calistir(async () => {
      await vucutBilgisiKaydet(sonuc.bilgi)
      degisti()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  const kutu = (alan: BilgiAlani, ad: string) => ({
    kimlik: `bilgi-${alan}`,
    ad,
    deger: taslak[alan],
    hata: hatalar[alan],
    degistir: (deger: string) => {
      setTaslak({ ...taslak, [alan]: deger })
      setHatalar({ ...hatalar, [alan]: undefined })
    },
  })

  return (
    <Pencere baslikKimligi="bilgi-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="bilgi-basligi">Boy ve hedef</h1>
        </header>
        <div className="kaydirilan">
          <p className="soluk form-aciklamasi">İstediğini boş bırakabilir, sonradan değiştirebilirsin.</p>
          <VucutKutusu {...kutu('hedefKilo', 'Hedef kilo (kg)')} />
          <VucutKutusu {...kutu('boy', 'Boy (cm)')} />
        </div>
        <FormAlti islem={islem} vazgec={vazgec} kapat={kapat} silSorusu="" sil={async () => {}} />
      </form>
    </Pencere>
  )
}
