import { litreYazisi, SURAHI_ML } from './su'

const GOVDE = 'M16 14L42 44L32 200Q31 222 53 222H137Q159 222 158 200L150 14Z'
const BARDAK = 'M0 0L6 50Q7 57 13 57H31Q37 57 38 50L44 0'
const DIP = 222
/** Çizimde bir litrenin yüksekliği */
const LITRE = 60

const yukseklik = (ml: number) => (Math.min(ml, SURAHI_ML) / 1000) * LITRE

interface Ozellikler {
  ml: number
  hedefMl: number | undefined
  /** Her dökülüşte artar. 0: pencere açıldığından beri su eklenmedi */
  dokum: number
}

/** Su seviyesi stil.css'teki geçişle yükselir; bardak her dökümde baştan canlanır. */
export function SurahiCizimi({ ml, hedefMl, dokum }: Ozellikler) {
  const hedefY = hedefMl !== undefined && hedefMl <= SURAHI_ML ? DIP - yukseklik(hedefMl) : null
  return (
    <svg
      className={dokum > 0 ? 'surahi dokuluyor' : 'surahi'}
      role="img"
      aria-label={`Sürahide ${litreYazisi(ml)} litre su`}
      viewBox="0 -90 214 318"
    >
      <defs>
        <clipPath id="surahi-ici">
          <path d={GOVDE} />
        </clipPath>
        <clipPath id="bardak-ici">
          <path d={`${BARDAK}Z`} />
        </clipPath>
      </defs>
      <path className="cam kulp" d="M153 46H176Q198 46 196 70L191 138Q189 162 158 162" />
      <path className="surahi-boslugu" d={GOVDE} />
      <g clipPath="url(#surahi-ici)">
        <g className="su-seviyesi" style={{ transform: `translateY(${-yukseklik(ml)}px)` }}>
          <path
            key={dokum}
            className="su dalga"
            d={`M0 ${DIP}q23.5 -7 47 0t47 0 47 0 47 0 47 0 47 0V460H0z`}
          />
        </g>
      </g>
      {dokum > 0 && <path key={dokum} className="akan-su" pathLength="1" d="M96 -26V212" />}
      {hedefY !== null && <path className="su-hedefi" d={`M40 ${hedefY}H152`} />}
      <path className="cam" d={GOVDE} />
      {[1, 2].map((litre) => (
        <g key={litre}>
          <path className="cam olcek" d={`M138 ${DIP - litre * LITRE}h13`} />
          <text x="131" y={DIP - litre * LITRE + 6}>
            {litre} L
          </text>
        </g>
      ))}
      <path className="cam olcek" d={`M145 ${DIP - LITRE / 2}h8M145 ${DIP - LITRE * 1.5}h7`} />
      {dokum > 0 && (
        <g key={`b${dokum}`} transform="translate(98 -28)">
          {/* Bardak ağzının sol kenarı etrafında eğilir; içindeki su ters yöne dönüp düz kalır. */}
          <g className="dokulen-bardak">
            <g clipPath="url(#bardak-ici)">
              <rect className="su bardaktaki-su" x="-90" y="0" width="200" height="120" />
            </g>
            <path className="cam" d={BARDAK} />
          </g>
        </g>
      )}
    </svg>
  )
}
