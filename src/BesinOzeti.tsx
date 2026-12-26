import { kaloriGoster, sayiGoster } from './metin'
import { tarifKopyala } from './tarif'
import type { BesinVerisi, Tarif } from './veritabani'

/** Listelerde besin adının altında görünen değerler. */
export function BesinOzeti({ besin }: { besin: BesinVerisi }) {
  const { degerler, birim, porsiyon } = besin
  if (!degerler) return <span className="eksik">Değerleri eksik, tamamlamak için dokun</span>
  return (
    <span className="soluk">
      100 {birim}: {sayiGoster(degerler.kalori)} kcal, P {sayiGoster(degerler.protein)}, K{' '}
      {sayiGoster(degerler.karbonhidrat)}, Y {sayiGoster(degerler.yag)}
      {porsiyon && (
        <>
          <br />1 {porsiyon.ad} = {sayiGoster(porsiyon.miktar)} {birim}
        </>
      )}
    </span>
  )
}

export function TarifOzeti({ tarif }: { tarif: Tarif }) {
  const { porsiyonDegerleri: degerler, porsiyonAgirligi } = tarifKopyala(tarif)
  return (
    <span className="soluk">
      1 porsiyon{porsiyonAgirligi !== null && ` (${sayiGoster(porsiyonAgirligi)} g)`}:{' '}
      {kaloriGoster(degerler.kalori)} kcal, P {sayiGoster(degerler.protein)}, K{' '}
      {sayiGoster(degerler.karbonhidrat)}, Y {sayiGoster(degerler.yag)}
    </span>
  )
}
