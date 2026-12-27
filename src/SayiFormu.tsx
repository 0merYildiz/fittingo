import { useState, type FormEvent } from 'react'
import { FormAlti, useFormIslemi } from './FormAlti'
import { Pencere } from './Pencere'

interface Ozellikler {
  baslik: string
  aciklama?: string
  etiket: string
  ilkDeger: string
  tamSayi?: boolean
  oku: (yazi: string) => { sayi: number } | { hata: string }
  kaydet: (sayi: number) => Promise<void>
  kapat: () => void
}

/** Tek sayı sorulan küçük form: su miktarı, su ve adım hedefi */
export function SayiFormu(ozellikler: Ozellikler) {
  const { baslik, aciklama, etiket, ilkDeger, tamSayi, oku, kaydet, kapat } = ozellikler
  const [yazi, setYazi] = useState(ilkDeger)
  const [hata, setHata] = useState('')
  const islem = useFormIslemi()

  function vazgec() {
    if (yazi !== ilkDeger) islem.setSoru('vazgec')
    else kapat()
  }

  function gonder(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = oku(yazi)
    if ('hata' in sonuc) {
      setHata(sonuc.hata)
      document.getElementById('sayi-formu-kutusu')?.focus()
      return
    }
    void islem.calistir(async () => {
      await kaydet(sonuc.sayi)
      kapat()
    }, 'Kaydedilemedi. Yeniden dene.')
  }

  return (
    <Pencere baslikKimligi="sayi-formu-basligi" vazgec={vazgec}>
      <form onSubmit={gonder} noValidate>
        <header className="ust">
          <h1 id="sayi-formu-basligi">{baslik}</h1>
        </header>
        <div className="kaydirilan">
          {aciklama && <p className="soluk form-aciklamasi">{aciklama}</p>}
          <div className="alan">
            <label htmlFor="sayi-formu-kutusu">{etiket}</label>
            <input
              id="sayi-formu-kutusu"
              value={yazi}
              onChange={(olay) => {
                setYazi(olay.target.value)
                setHata('')
              }}
              inputMode={tamSayi ? 'numeric' : 'decimal'}
              maxLength={6}
              autoComplete="off"
              aria-invalid={hata ? true : undefined}
              aria-describedby="sayi-formu-hatasi"
            />
            <p className="hata" id="sayi-formu-hatasi" role="alert">
              {hata}
            </p>
          </div>
        </div>
        <FormAlti islem={islem} vazgec={vazgec} kapat={kapat} silSorusu="" sil={async () => {}} />
      </form>
    </Pencere>
  )
}
