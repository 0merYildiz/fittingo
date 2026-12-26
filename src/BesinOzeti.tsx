import { kaloriGoster, sayiGoster } from './metin'
import { tarifKopyala } from './tarif'
import type { Tarif } from './veritabani'

/** Listelerde tarif adının altında görünen değerler. */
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
