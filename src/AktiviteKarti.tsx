import type { ReactNode } from 'react'
import { aktiviteAdi, aktiviteOzeti } from './aktivite'
import { ANTRENMAN_TURLERI } from './antrenman'
import { setSayisi, sureYazisi } from './antrenmanKaydi'
import { Ikon } from './Ikon'
import { SPORLAR, sporMu } from './sporlar'
import type { Aktivite, AktiviteTuru, Antrenman } from './veritabani'

type CizimTuru = AktiviteTuru | 'antrenman'

/** Her türün kendi çizgileri. Kart genişleyince saha ortadan, öbürleri sağdan hizalanır. */
const CIZIMLER: Record<CizimTuru, ReactNode> = {
  saha: (
    <>
      <path d="M179 0v178M0 39h44v100H0M358 39h-44v100h44" />
      <circle cx="179" cy="89" r="48" />
    </>
  ),
  kosu: [0, 20, 40, 60].map((i) => (
    <path key={i} d={`M222 ${188 - i}h54a${70 - i} ${70 - i} 0 0 0 0-${140 - 2 * i}h-54`} />
  )),
  yuruyus: (
    <path d="M200 170c70 0 60-52 100-52s60-50 10-60 0-44 60-50" strokeDasharray="1 12" strokeWidth="6" />
  ),
  // Kulvar ipleri, dalgalar ve kulaç atan yüzücü
  yuzme: (
    <>
      <path d="M186 40h172M186 162h172" strokeDasharray="10 7" strokeWidth="5" />
      <path d="M186 122q14-12 28.700 0t28.700 0 28.700 0 28.700 0 28.700 0 28.700 0M186 140q14-12 28.700 0t28.700 0 28.700 0 28.700 0 28.700 0 28.700 0" />
      <path d="M222 112l56-6 14-42 44 34" strokeWidth="7" strokeLinejoin="round" />
      <circle cx="304" cy="103" r="12" />
    </>
  ),
  // Tekerlek telleri ve kadro
  bisiklet: (
    <>
      {[226, 318].map((x) => (
        <g key={x}>
          <circle cx={x} cy="128" r="36" />
          <path d={`M${x} 92v72M${x - 36} 128h72M${x - 25} 103l50 50M${x + 25} 103l-50 50`} strokeWidth="1" />
        </g>
      ))}
      <path d="M226 128l28-52h42l22 52M254 76l20 52 22-52M226 128h48M246 66h18M296 76l-6-22h20" strokeWidth="4" strokeLinejoin="round" />
    </>
  ),
  basketbol: (
    <>
      <path d="M179 0v178M0 14h34a75 75 0 0 1 0 150H0M0 62h62v54H0M62 68a21 21 0 0 1 0 42M358 14h-34a75 75 0 0 0 0 150h34M358 62h-62v54h62M296 68a21 21 0 0 0 0 42" />
      <circle cx="179" cy="89" r="28" />
    </>
  ),
  // Ortada file, iki yanda hücum çizgileri
  voleybol: (
    <>
      <path d="M138 0v178M220 0v178" />
      <path d="M173 2v174M185 2v174M173 14l12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12" strokeWidth="1.5" />
    </>
  ),
  tenis: <path d="M0 5h358M0 173h358M24 5v168M334 5v168M134 89h90M179 0v178" />,
  doga: (
    <>
      <path d="M168 178l62-92 28 40 36-62 72 122M214 110l12 6 10-8 10 4M280 88l12 8 10-10 12 6" strokeLinejoin="round" />
      <circle cx="238" cy="52" r="13" />
    </>
  ),
  ip: (
    <>
      <path d="M212 74c-22 128 142 128 120 0M212 74V40M332 74V40" />
      <path d="M206 44h12v28h-12zM326 44h12v28h-12z" strokeWidth="4" strokeLinejoin="round" />
      <path d="M232 74c-10 84 90 84 80 0" strokeDasharray="1 9" strokeWidth="4" />
    </>
  ),
  // Ring köşesi: direk ve halatlar
  boks: (
    <path d="M286 44h18v134h-18zM190 78l96-14M190 114l96-6M190 150l96 2M304 64l54 12M304 108l54 5M304 152l54-2" strokeWidth="4" />
  ),
  // Nilüfer
  yoga: (
    <path d="M278 158c-26-24-26-66 0-94 26 28 26 70 0 94zM278 158c-38-4-52-32-50-68 18 6 32 18 38 32M278 158c38-4 52-32 50-68-18 6-32 18-38 32M278 158c-34 10-64-4-76-32 12-4 20-4 30-1M278 158c34 10 64-4 76-32-12-4-20-4-30-1M214 172h128" strokeLinejoin="round" />
  ),
  kurek: (
    <>
      <path d="M192 118h160c-14 26-44 34-80 34s-66-8-80-34zM252 62l44 66M240 48l16-10 14 26-14 8z" strokeLinejoin="round" strokeWidth="3.500" />
      <path d="M180 166q15-12 29.700 0t29.700 0 29.700 0 29.700 0 29.700 0 29.700 0" />
    </>
  ),
  dinlenme: [0, 26, 52].map((y) => (
    <path key={y} d={`M196 ${104 + y}q22-20 44 0t44 0 44 0 44 0`} />
  )),
  ozel: [22, 46, 70, 94].map((r) => <circle key={r} cx="318" cy="150" r={r} />),
  antrenman: (
    <path d="M200 119h158M244 74h4q8 0 8 8v74q0 8-8 8h-4q-8 0-8-8V82q0-8 8-8M271 84h4q8 0 8 8v54q0 8-8 8h-4q-8 0-8-8V92q0-8 8-8M296 96h2q6 0 6 6v34q0 6-6 6h-2q-6 0-6-6v-34q0-6 6-6" />
  ),
}

/** Skorlu sporlarda çizim bütün sahadır, karta ortalanır. */
const ortali = (tur: CizimTuru) => tur === 'saha' || (sporMu(tur) && !!SPORLAR[tur].skor)

export function AktiviteCizimi({ tur }: { tur: CizimTuru }) {
  return (
    <svg
      className="akt-cizim"
      aria-hidden="true"
      viewBox="0 0 358 178"
      preserveAspectRatio={ortali(tur) ? 'xMidYMid slice' : 'xMaxYMax slice'}
    >
      {CIZIMLER[tur]}
    </svg>
  )
}

export function AktiviteKarti({ aktivite, sec }: { aktivite: Aktivite; sec: () => void }) {
  const { buyuk, skor, ayrinti } = aktiviteOzeti(aktivite)
  return (
    <button type="button" className={`akt akt-${aktivite.tur} aktivite-karti`} onClick={sec}>
      <AktiviteCizimi tur={aktivite.tur} />
      <span className="aktivite-adi">
        <Ikon ad={aktivite.tur} boyut={22} />
        {aktiviteAdi(aktivite)}
      </span>
      {skor && (
        <span className="skor">
          {skor.map(({ taraf, sayi }) => (
            <span key={taraf}>
              <strong>{sayi}</strong> {taraf}
            </span>
          ))}
        </span>
      )}
      {buyuk && (
        <span className="aktivite-sayisi">
          {buyuk.sayi} <small>{buyuk.birim}</small>
        </span>
      )}
      {ayrinti && <span>{ayrinti}</span>}
      {aktivite.not && <span className="aktivite-notu">{aktivite.not}</span>}
    </button>
  )
}

/** Bitmiş ağırlık antrenmanı; ayrıca girilmez, antrenman kaydından gelir. */
export function AntrenmanKarti({ antrenman, sec }: { antrenman: Antrenman; sec: () => void }) {
  const turAdi = antrenman.tur && ANTRENMAN_TURLERI[antrenman.tur]
  return (
    <button type="button" className="akt akt-antrenman aktivite-karti" onClick={sec}>
      <AktiviteCizimi tur="antrenman" />
      <span className="aktivite-adi">
        <Ikon ad={antrenman.tur ?? 'antrenman'} boyut={22} />
        {antrenman.ad}
      </span>
      <span>
        {sureYazisi(antrenman.bitis! - antrenman.baslangic)}, {setSayisi(antrenman)} set
      </span>
      <span className="aktivite-notu">
        {turAdi && turAdi !== antrenman.ad ? turAdi : 'Antrenman kaydından geldi'}
      </span>
    </button>
  )
}
