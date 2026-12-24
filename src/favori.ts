import { aramayaUyar } from './metin'
import type { Besin } from './veritabani'

/** Aramaya uyan besinleri favoriler ve diğerleri diye ayırır; ikisinin de sırası korunur. */
export function favorileriAyir(besinler: Besin[], arama: string) {
  const uyanlar = besinler.filter((besin) => aramayaUyar(besin.ad, arama))
  return {
    favoriler: uyanlar.filter((besin) => besin.favori),
    digerleri: uyanlar.filter((besin) => !besin.favori),
  }
}
