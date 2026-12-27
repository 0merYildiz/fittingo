import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { BosListe } from './BosListe'
import {
  basamakAdi,
  basamaklariBul,
  basamaklariYerlestir,
  BIRIMLER,
  degisimYazisi,
  OLCU_TURLERI,
  SURELER,
  type BasamakCizimi,
  type OlcuTuru,
  type Sure,
} from './degisim'
import { Ikon } from './Ikon'
import { sayiGoster } from './metin'
import type { VucutOlcusu } from './veritabani'

interface Ozellikler {
  olculer: VucutOlcusu[]
  hedefKilo: number | null
  bugun: string
  geri: () => void
}

/** Seçilen sürede kilonun veya belin değişimi, basamak basamak */
export function DegisimEkrani({ olculer, hedefKilo, bugun, geri }: Ozellikler) {
  const [sure, setSure] = useState<Sure>('ay1')
  const [tur, setTur] = useState<OlcuTuru>('kilo')
  // undefined: son basamak
  const [secilen, setSecilen] = useState<number>()
  const baslik = useRef<HTMLHeadingElement>(null)
  useEffect(() => baslik.current?.focus(), [])

  const { aralik, basamaklar } = basamaklariBul(olculer, tur, sure, bugun)
  const hedef = tur === 'kilo' ? hedefKilo : null
  const birim = BIRIMLER[tur]
  const ilk = basamaklar[0]
  const son = basamaklar.at(-1)
  const sira = Math.min(secilen ?? Infinity, basamaklar.length - 1)
  const secili = basamaklar[sira]
  const cizim = ilk && basamaklariYerlestir(basamaklar, hedef, bugun)

  return (
    <div className="kaydirilan vucut">
      <section className={`degisim degisim-${tur}`}>
        <header>
          <button type="button" aria-label="Teraziye dön" onClick={geri}>
            <Ikon ad="sol" boyut={26} />
          </button>
          <h1 ref={baslik} tabIndex={-1}>
            Değişim
          </h1>
          <div className="olcu-turu" role="radiogroup" aria-label="Ölçü">
            {(Object.keys(OLCU_TURLERI) as OlcuTuru[]).map((secenek) => (
              <label key={secenek}>
                <input
                  type="radio"
                  name="olcu-turu"
                  checked={tur === secenek}
                  onChange={() => {
                    setTur(secenek)
                    setSecilen(undefined)
                  }}
                />
                {OLCU_TURLERI[secenek]}
              </label>
            ))}
          </div>
        </header>

        <div className="sureler" role="radiogroup" aria-label="Süre">
          {(Object.keys(SURELER) as Sure[]).map((secenek) => (
            <label key={secenek}>
              <input
                type="radio"
                name="degisim-suresi"
                checked={sure === secenek}
                onChange={() => {
                  setSure(secenek)
                  setSecilen(undefined)
                }}
              />
              {SURELER[secenek]}
            </label>
          ))}
        </div>

        {ilk && son && cizim && secili ? (
          <>
            <div className="degisim-sayisi" aria-live="polite">
              {basamaklar.length > 1 ? (
                <>
                  <p className="kilo">
                    <strong>{degisimYazisi(ilk.deger, son.deger)}</strong> {birim}
                  </p>
                  <p>
                    İlk {sayiGoster(ilk.deger)} {birim}, son {sayiGoster(son.deger)} {birim}
                    {aralik !== 'gun' &&
                      ` (${aralik === 'hafta' ? 'haftalık' : 'aylık'} ortalamalar)`}
                  </p>
                </>
              ) : (
                <>
                  <p className="kilo">
                    <strong>{sayiGoster(son.deger)}</strong> {birim}
                  </p>
                  <p>Değişimi görmek için bir ölçü daha gir.</p>
                </>
              )}
            </div>
            <Basamaklar cizim={cizim} sira={sira} hedef={hedef} sec={setSecilen} />
          </>
        ) : (
          <BosListe
            ikon="vucut"
            yazi={
              olculer.some((olcu) => olcu[tur] !== null)
                ? 'Bu sürede ölçü yok. Daha uzun bir süre seç.'
                : `Henüz ${OLCU_TURLERI[tur].toLocaleLowerCase('tr')} ölçüsü yok.`
            }
          />
        )}
      </section>

      {secili && (
        <div className="vucut-alti">
          <div className="secili-basamak">
            <button
              type="button"
              aria-label="Önceki basamak"
              disabled={sira === 0}
              onClick={() => setSecilen(sira - 1)}
            >
              <Ikon ad="sol" />
            </button>
            <p aria-live="polite">
              <span>{basamakAdi(secili, aralik, bugun)}</span>
              <strong>
                {sayiGoster(secili.deger)} {birim}
              </strong>
            </p>
            <button
              type="button"
              aria-label="Sonraki basamak"
              disabled={sira === basamaklar.length - 1}
              onClick={() => setSecilen(sira + 1)}
            >
              <Ikon ad="sag" />
            </button>
          </div>
          {hedef !== null && cizim?.hedef === null && (
            <p className="soluk uzak-hedef">
              Hedefin {sayiGoster(hedef)} kg. Bu ölçekte uzak kaldığı için çizilmedi.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

const EN = 390
const BOY = 250
/** Basamakların çizildiği dikey bölge; üstünde ve altında boşluk kalır. */
const UST = 24
const ALT = 200

interface CizimOzellikleri {
  cizim: BasamakCizimi
  sira: number
  hedef: number | null
  sec: (sira: number) => void
}

/** Parmak gezdirilince altındaki basamak seçilir; aynı iş alttaki oklarla da yapılır. */
function Basamaklar({ cizim: { basamaklar, hedef: hedefYeri }, sira, hedef, sec }: CizimOzellikleri) {
  const y = (oran: number) => UST + oran * (ALT - UST)
  const cizgi = basamaklar
    .map(({ sag, ust }, i) => `${i === 0 ? `M0 ${y(ust)}` : `V${y(ust)}`}H${sag * EN}`)
    .join('')
  const secili = basamaklar[sira]!

  function bul(olay: PointerEvent<SVGSVGElement>) {
    const { left, width } = olay.currentTarget.getBoundingClientRect()
    const oran = (olay.clientX - left) / width
    const bulunan = basamaklar.findIndex(({ sag }) => oran < sag)
    sec(bulunan === -1 ? basamaklar.length - 1 : bulunan)
  }

  return (
    <svg
      className="basamaklar"
      aria-hidden="true"
      viewBox={`0 0 ${EN} ${BOY}`}
      onPointerDown={bul}
      onPointerMove={(olay) => olay.buttons > 0 && bul(olay)}
    >
      <path className="basamak-dolgusu" d={`${cizgi}V${BOY}H0z`} />
      <rect
        className="basamak-secili"
        x={secili.sol * EN}
        y={y(secili.ust)}
        width={(secili.sag - secili.sol) * EN}
        height={BOY - y(secili.ust)}
      />
      {hedefYeri !== null && (
        <>
          <path className="basamak-hedefi" d={`M0 ${y(hedefYeri)}H${EN}`} />
          <text x="20" y={y(hedefYeri) + 21}>
            Hedef {sayiGoster(hedef!)}
          </text>
        </>
      )}
      <path className="basamak-cizgisi" d={cizgi} />
      <circle cx={((secili.sol + secili.sag) / 2) * EN} cy={y(secili.ust)} r="9" />
    </svg>
  )
}
