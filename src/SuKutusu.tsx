import { Ikon } from './Ikon'
import { BARDAK_ML, dolulukOrani, litreYazisi, suDurumu, suToplami } from './su'
import type { SuKaydi } from './veritabani'

interface Ozellikler {
  kayitlar: SuKaydi[]
  hedefMl: number | undefined
  /** Hedef yalnızca bugünden itibaren girilebilir. */
  bugunMu: boolean
  /** Sürahi penceresini açar. */
  ac: () => void
  bardakEkle: () => void
}

/** Bugün ekranında, su içildikçe soldan sağa dolan kutu */
export function SuKutusu({ kayitlar, hedefMl, bugunMu, ac, bardakEkle }: Ozellikler) {
  const ml = suToplami(kayitlar)
  return (
    <section className="su-kutusu" aria-label="Su">
      <span
        className="su-dolgusu"
        style={{ transform: `scaleX(${dolulukOrani(ml, hedefMl)})` }}
        aria-hidden="true"
      />
      <button type="button" className="su-ozeti" onClick={ac}>
        <Ikon ad="surahi" boyut={26} />
        <span>
          <strong>{litreYazisi(ml)} litre su</strong>
          <span>{hedefMl !== undefined ? suDurumu(ml, hedefMl) : bugunMu ? 'Hedefini gir' : 'Hedef yok'}</span>
        </span>
      </button>
      <button
        type="button"
        className="yuvarlak"
        aria-label={`Bir bardak su ekle, ${BARDAK_ML} ml`}
        onClick={bardakEkle}
      >
        <Ikon ad="arti" boyut={22} />
      </button>
    </section>
  )
}
