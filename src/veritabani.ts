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

export type OgunTuru = 'kahvalti' | 'ogle' | 'aksam' | 'ara'

/** Besinin öğüne eklendiği andaki hâli. */
export interface BesinKopyasi extends BesinVerisi {
  degerler: BesinDegerleri
}

export interface Miktar {
  /** birim: gram veya mililitre */
  tur: 'birim' | 'porsiyon'
  sayi: number
}

export interface OgunKaydiVerisi {
  gun: string
  ogun: OgunTuru
  besinId: string
  kopya: BesinKopyasi
  miktar: Miktar
  toplam: BesinDegerleri
}

export interface OgunKaydi extends OgunKaydiVerisi {
  id: string
  /** Eklenme anı; kayıtlar öğün içinde buna göre sıralanır. */
  eklenme: number
}

interface FittingoSemasi extends DBSchema {
  besinler: { key: string; value: Besin }
  ogunKayitlari: { key: string; value: OgunKaydi; indexes: { gun: string } }
}

// Tablo yapısı değişince bu sayı artırılır ve upgrade içine yeni bir adım eklenir.
// Yayınlanmış adımlar değiştirilmez; telefondaki kayıtlar böyle korunur.
const SURUM = 3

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
      if (eskiSurum < 3) {
        db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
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

export async function ogunKayitlariniGetir(gun: string): Promise<OgunKaydi[]> {
  const db = await veritabaniniAc()
  const kayitlar = await db.getAllFromIndex('ogunKayitlari', 'gun', gun)
  return kayitlar.sort((a, b) => a.eklenme - b.eklenme)
}

export async function ogunKaydiEkle(veri: OgunKaydiVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('ogunKayitlari', { ...veri, id: crypto.randomUUID(), eklenme: Date.now() })
}

export async function ogunKaydiGuncelle(kayit: OgunKaydi): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('ogunKayitlari', kayit)
}

export async function ogunKaydiSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('ogunKayitlari', id)
}
