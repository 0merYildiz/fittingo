import { sayiGoster } from './metin'
import { kadranHesapla, kiloDurumu } from './vucut'

const ORTA = 195
const YARICAP = 212
const MERKEZ = 232

/** Kadranın kenarından `icerde` kadar içerideki nokta */
function nokta(icerde: number, aci: number): string {
  const radyan = (aci * Math.PI) / 180
  const uzaklik = YARICAP - icerde
  return `${(ORTA + uzaklik * Math.sin(radyan)).toFixed(1)} ${(MERKEZ - uzaklik * Math.cos(radyan)).toFixed(1)}`
}

const cizgi = (aci: number, dis: number, ic: number) => `M${nokta(dis, aci)}L${nokta(ic, aci)}`

interface Ozellikler {
  /** undefined: henüz ölçü yok */
  kilo: number | undefined
  hedef: number | null
  /** Hedef yazısına dokununca hedef formu açılır. */
  hedefGir: () => void
}

/** Banyo terazisi: ibre sabit durur, kadran son kiloya döner. */
export function Terazi({ kilo, hedef, hedefGir }: Ozellikler) {
  // Ölçü yokken kadran boş bir terazi gibi sayısız çizilir.
  const { cizgiler, hedefAcisi } = kadranHesapla(kilo ?? 70, kilo === undefined ? null : hedef)
  return (
    <div className="kadran">
      <svg aria-hidden="true" viewBox="0 0 390 280">
        <circle className="kadran-tabani" cx={ORTA} cy={MERKEZ} r={YARICAP} />
        <path
          className="kadran-cizgisi"
          d={cizgiler.map(({ aci, yazi }) => cizgi(aci, 12, yazi ? 38 : 24)).join('')}
        />
        {hedefAcisi !== null && <path className="kadran-hedefi" d={cizgi(hedefAcisi, 2, 36)} />}
        {kilo !== undefined &&
          cizgiler.map(({ aci, yazi }) => {
            if (!yazi) return null
            const [x, y] = nokta(56, aci).split(' ')
            return (
              <text key={yazi} x={x} y={y} transform={`rotate(${aci} ${x} ${y})`}>
                {yazi}
              </text>
            )
          })}
        <path className="kadran-ibresi" d="M195 12l-9-9h18zM195 8v44" />
      </svg>
      <div className="kadran-yazisi">
        {kilo === undefined ? (
          <p className="kilo">Henüz ölçü yok</p>
        ) : (
          <p className="kilo">
            <strong>{sayiGoster(kilo)}</strong> kg
          </p>
        )}
        <button type="button" className={hedef === null ? 'hedefsiz' : undefined} onClick={hedefGir}>
          {hedef === null
            ? 'Hedef kilo gir'
            : kilo === undefined
              ? `Hedef ${sayiGoster(hedef)} kg`
              : kiloDurumu(kilo, hedef)}
        </button>
      </div>
    </div>
  )
}
