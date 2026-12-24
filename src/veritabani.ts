import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

export type Birim = 'g' | 'ml'

/** 100 g veya 100 ml içindeki değerler. */
export interface BesinDegerleri {
  kalori: number
  protein: number
  karbonhidrat: number
  yag: number
}

export interface Porsiyon {
  ad: string
  miktar: number
}

export interface BesinVerisi {
  ad: string
  birim: Birim
  /** null: değerler henüz girilmedi (ilk sürümde yalnızca adı kaydedilen besinler) */
  degerler: BesinDegerleri | null
  porsiyon: Porsiyon | null
}

export interface Besin extends BesinVerisi {
  id: string
}

interface FittingoSemasi extends DBSchema {
  besinler: { key: string; value: Besin }
}

// Tablo yapısı değişince bu sayı artırılır ve upgrade içine yeni bir adım eklenir.
// Yayınlanmış adımlar değiştirilmez; telefondaki kayıtlar böyle korunur.
const SURUM = 2

let baglanti: Promise<IDBPDatabase<FittingoSemasi>> | undefined

function veritabaniniAc() {
  baglanti ??= openDB<FittingoSemasi>('fittingo', SURUM, {
    async upgrade(db, eskiSurum, _yeniSurum, islem) {
      if (eskiSurum < 1) {
        db.createObjectStore('besinler', { keyPath: 'id' })
      }
      if (eskiSurum < 2) {
        // Yalnızca adı olan besinlere yeni alanları ekler, adlarını korur.
        let imlec = await islem.objectStore('besinler').openCursor()
        while (imlec) {
          await imlec.update({ ...imlec.value, birim: 'g', degerler: null, porsiyon: null })
          imlec = await imlec.continue()
        }
      }
    },
    // Uygulamanın yeni sürümü tabloları güncellemek isterse ona engel olma.
    blocking(_eski, _yeni, olay) {
      ;(olay.target as IDBDatabase).close()
      baglanti = undefined
    },
    // iPhone arka plandaki bağlantıyı kesebilir; sonraki işlem yeniden bağlanır.
    terminated() {
      baglanti = undefined
    },
  }).catch((hata) => {
    baglanti = undefined
    throw hata
  })
  return baglanti
}

export async function besinleriGetir(): Promise<Besin[]> {
  const db = await veritabaniniAc()
  const besinler = await db.getAll('besinler')
  return besinler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
}

export async function besinEkle(veri: BesinVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('besinler', { ...veri, id: crypto.randomUUID() })
}

export async function besinGuncelle(besin: Besin): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('besinler', besin)
}

export async function besinSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('besinler', id)
}
