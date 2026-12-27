import type { InputHTMLAttributes } from 'react'

interface Ozellikler extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  kimlik: string
  ad: string
  deger: string
  hata: string | undefined
  degistir: (deger: string) => void
}

/** Vücut formlarındaki adı ve hatasıyla birlikte tek yazı kutusu */
export function VucutKutusu({ kimlik, ad, deger, hata, degistir, ...ek }: Ozellikler) {
  return (
    <div className="alan">
      <label htmlFor={kimlik}>{ad}</label>
      <input
        id={kimlik}
        value={deger}
        onChange={(olay) => degistir(olay.target.value)}
        inputMode="decimal"
        maxLength={6}
        autoComplete="off"
        aria-invalid={hata ? true : undefined}
        aria-describedby={`${kimlik}-hatasi`}
        {...ek}
      />
      <p className="hata" id={`${kimlik}-hatasi`} role="alert">
        {hata}
      </p>
    </div>
  )
}
