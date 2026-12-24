import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

export interface Besin {
  id: string
  ad: string
}

interface FittingoSemasi extends DBSchema {
  besinler: { key: string; value: Besin }
}

// Tablo yapısı değişince bu sayı artırılır ve upgrade içine yeni bir adım eklenir.
// Yayınlanmış adımlar değiştirilmez; telefondaki kayıtlar böyle korunur.
const SURUM = 1

let baglanti: Promise<IDBPDatabase<FittingoSemasi>> | undefined

function veritabaniniAc() {
  baglanti ??= openDB<FittingoSemasi>('fittingo', SURUM, {
    upgrade(db, eskiSurum) {
      if (eskiSurum < 1) {
        db.createObjectStore('besinler', { keyPath: 'id' })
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

export async function besinEkle(ad: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('besinler', { id: crypto.randomUUID(), ad })
}
