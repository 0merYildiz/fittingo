import { BARDAK_BOYU, bardagiDoldur, KATMAN_SIRASI, type OgunKalorileri } from './bardak'
import { hedefDurumu } from './hedef'
import { Ikon } from './Ikon'
import { kaloriGoster } from './metin'

/** Dalga, katman çiziminin üst kenarından bu kadar aşağıdadır; tepesi kesilmesin diye. */
const DALGA_PAYI = 6
const KATMAN_BOYU = BARDAK_BOYU + 30

/** Dolan gün: her öğün hedefteki payı kadar, kendi rengiyle alttan yükselir. */
export function Bardak({
  kaloriler,
  hedefKalori,
}: {
  kaloriler: OgunKalorileri
  hedefKalori: number | undefined
}) {
  const katmanlar = bardagiDoldur(kaloriler, hedefKalori)
  const toplam = KATMAN_SIRASI.reduce((ara, tur) => ara + kaloriler[tur], 0)
  const enUst = Math.max(0, Math.min(...katmanlar.map((katman) => katman.ust)))
  const { sayi, yazi } = hedefDurumu(toplam, hedefKalori)

  const buyukSayi = (
    <>
      <strong>{sayi}</strong>
      <span>{yazi}</span>
    </>
  )

  return (
    <div className="bardak" style={{ height: BARDAK_BOYU }}>
      {/* Alttaki öğün üsttekinin önünde durur; bu yüzden tersten çizilir. */}
      {[...katmanlar].reverse().map(({ tur, ust, alt }) => (
        <svg
          key={tur}
          className={`katman ${tur}`}
          aria-hidden="true"
          height={KATMAN_BOYU}
          viewBox={`0 0 390 ${KATMAN_BOYU}`}
          preserveAspectRatio="none"
          style={{ transform: `translateY(${ust - DALGA_PAYI}px)`, opacity: alt > ust ? 1 : 0 }}
        >
          <path
            d={
              KATMAN_SIRASI.indexOf(tur) % 2 === 0
                ? `M0 6C65 1 130 1 195 6S325 11 390 6V${KATMAN_BOYU}H0Z`
                : `M0 6C65 11 130 11 195 6S325 1 390 6V${KATMAN_BOYU}H0Z`
            }
          />
        </svg>
      ))}
      {katmanlar.map(({ tur, ust, alt }) => {
        const boyut = alt - ust >= 30 ? 24 : alt - ust >= 20 ? 16 : 0
        return (
          <span
            key={tur}
            className="katman-ikonu"
            style={{ transform: `translateY(${(ust + alt) / 2 - 12}px)`, opacity: boyut ? 1 : 0 }}
          >
            <Ikon ad={tur} boyut={boyut || 16} />
          </span>
        )
      })}
      {/* Sayı iki kez yazılır: boş zeminde kalan bölümü sayfa renginde, dalgadaki bölümü koyu. */}
      <p className="buyuk-sayi" style={{ clipPath: `inset(0 0 ${BARDAK_BOYU - enUst}px 0)` }}>
        {buyukSayi}
      </p>
      <p
        className="buyuk-sayi dalgada"
        aria-hidden="true"
        style={{ clipPath: `inset(${enUst}px 0 0 0)` }}
      >
        {buyukSayi}
      </p>
      {hedefKalori !== undefined && (
        <>
          <div className={toplam > hedefKalori ? 'hedef-cizgisi asildi' : 'hedef-cizgisi'} />
          <p className="hedef-yazisi">
            Hedef {kaloriGoster(hedefKalori)}
            <br />
            Yenen {kaloriGoster(toplam)}
          </p>
        </>
      )}
    </div>
  )
}
