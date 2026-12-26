import { aramayaUyar } from './metin'

/** Aramaya uyan besin ve tarifleri favoriler ve diğerleri diye ayırır; ikisinin de sırası korunur. */
export function favorileriAyir<T extends { ad: string; favori: boolean }>(
  liste: T[],
  arama: string,
) {
  const uyanlar = liste.filter((kayit) => aramayaUyar(kayit.ad, arama))
  return {
    favoriler: uyanlar.filter((kayit) => kayit.favori),
    digerleri: uyanlar.filter((kayit) => !kayit.favori),
  }
}
