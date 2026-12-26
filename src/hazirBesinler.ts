import type { HazirBesin } from '../araclar/besinler/besinler'
import liste from '../araclar/besinler/besinler.json'
import { hazirBesinleriAktar } from './veritabani'

/** "npm run besinler" ile üretilen liste; elle değiştirilmez. */
export const HAZIR_BESINLER = liste as HazirBesin[]

export const hazirBesinleriEkle = () => hazirBesinleriAktar(HAZIR_BESINLER)
