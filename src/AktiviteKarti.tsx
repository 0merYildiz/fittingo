import type { ReactNode } from 'react'
import { aktiviteAdi, aktiviteOzeti } from './aktivite'
import { setSayisi, sureYazisi } from './antrenmanKaydi'
import { Ikon } from './Ikon'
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
  dinlenme: [0, 26, 52].map((y) => (
    <path key={y} d={`M196 ${104 + y}q22-20 44 0t44 0 44 0 44 0`} />
  )),
  ozel: [22, 46, 70, 94].map((r) => <circle key={r} cx="318" cy="150" r={r} />),
  antrenman: (
    <path d="M200 119h158M244 74h4q8 0 8 8v74q0 8-8 8h-4q-8 0-8-8V82q0-8 8-8M271 84h4q8 0 8 8v54q0 8-8 8h-4q-8 0-8-8V92q0-8 8-8M296 96h2q6 0 6 6v34q0 6-6 6h-2q-6 0-6-6v-34q0-6 6-6" />
  ),
}

export function AktiviteCizimi({ tur }: { tur: CizimTuru }) {
  return (
    <svg
      className="akt-cizim"
      aria-hidden="true"
      viewBox="0 0 358 178"
      preserveAspectRatio={tur === 'saha' ? 'xMidYMid slice' : 'xMaxYMax slice'}
    >
      {CIZIMLER[tur]}
    </svg>
  )
}

export function AktiviteKarti({ aktivite, sec }: { aktivite: Aktivite; sec: () => void }) {
  const { buyuk, ayrinti } = aktiviteOzeti(aktivite)
  return (
    <button type="button" className={`akt akt-${aktivite.tur} aktivite-karti`} onClick={sec}>
      <AktiviteCizimi tur={aktivite.tur} />
      <span className="aktivite-adi">
        <Ikon ad={aktivite.tur} boyut={22} />
        {aktiviteAdi(aktivite)}
      </span>
      {aktivite.tur === 'saha' && (
        <span className="skor">
          <span>
            <strong>{aktivite.biz}</strong> Biz
          </span>
          <span>
            <strong>{aktivite.onlar}</strong> Onlar
          </span>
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
  return (
    <button type="button" className="akt akt-antrenman aktivite-karti" onClick={sec}>
      <AktiviteCizimi tur="antrenman" />
      <span className="aktivite-adi">
        <Ikon ad="antrenman" boyut={22} />
        {antrenman.ad}
      </span>
      <span>
        {sureYazisi(antrenman.bitis! - antrenman.baslangic)}, {setSayisi(antrenman)} set
      </span>
      <span className="aktivite-notu">Antrenman kaydından geldi</span>
    </button>
  )
}
