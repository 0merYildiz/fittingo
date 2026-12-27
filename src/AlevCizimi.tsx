const ALEV = 'M50 4C58 26 88 42 88 76A38 38 0 0 1 12 76C12 58 24 50 28 34C36 40 40 46 42 52C48 40 53 24 50 4Z'
/** Dıştan içe; içteki kat ilk hedefle yanar. */
const KATLAR = [
  { ad: 'dis', olcek: 1, sira: 3 },
  { ad: 'orta', olcek: 0.84, sira: 2 },
  { ad: 'ic', olcek: 0.5, sira: 1 },
]
const DIP = 114

const yerlestir = (olcek: number) =>
  `translate(${50 * (1 - olcek)} ${DIP * (1 - olcek)}) scale(${olcek})`

interface Ozellikler {
  /** Tamamlanan hedef sayısı, 0-3 */
  seviye: number
  /** Büyük alevin içine yazılan gün sayısı */
  gunSayisi?: number
}

/** Üç katlı alev; her hedef bir katı yakar. Boyutu bulunduğu yerin stilinden gelir. */
export function Alev({ seviye, gunSayisi }: Ozellikler) {
  const buyuk = gunSayisi !== undefined
  return (
    <svg className={`alev seviye-${seviye}${buyuk ? ' buyuk' : ''}`} viewBox="-3 -1 106 120" aria-hidden="true">
      {KATLAR.map(({ ad, olcek, sira }) => (
        <g key={ad} transform={yerlestir(olcek)}>
          {(buyuk || sira === 3) && seviye < sira && <path className="alev-cizgisi" d={ALEV} />}
          <path className={`alev-kati ${ad}${seviye >= sira ? ' yanan' : ''}`} d={ALEV} />
        </g>
      ))}
      {buyuk && (
        <g className="alev-sayisi">
          <text x="50" y="91">
            {gunSayisi}
          </text>
          <text className="kucuk" x="50" y="104">
            gün
          </text>
        </g>
      )}
    </svg>
  )
}
