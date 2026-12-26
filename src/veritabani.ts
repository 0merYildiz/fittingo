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
  favori: boolean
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

/** Tarifin öğüne eklendiği andaki hâli. */
export interface TarifKopyasi {
  ad: string
  porsiyonDegerleri: BesinDegerleri
  /** Bir porsiyonun gramı. null: pişmiş ağırlık girilmemiş, yalnızca porsiyonla yenir. */
  porsiyonAgirligi: number | null
}

export type Kopya = BesinKopyasi | TarifKopyasi

export interface Malzeme {
  besinId: string
  kopya: BesinKopyasi
  miktar: Miktar
}

export interface TarifVerisi {
  ad: string
  malzemeler: Malzeme[]
  porsiyonSayisi: number
  /** Yemeğin tamamının gramı; null: girilmedi */
  pismisAgirlik: number | null
}

export interface Tarif extends TarifVerisi {
  id: string
  favori: boolean
}

export interface OgunKaydiVerisi {
  gun: string
  ogun: OgunTuru
  /** Kaynak besinin veya tarifin id'si */
  besinId: string
  kopya: Kopya
  miktar: Miktar
  toplam: BesinDegerleri
}

export interface OgunKaydi extends OgunKaydiVerisi {
  id: string
  /** Eklenme anı; kayıtlar öğün içinde buna göre sıralanır. */
  eklenme: number
}

/** Günlük hedef; başlangıç gününden, sonraki hedefin başladığı güne kadar geçerlidir. */
export interface Hedef extends BesinDegerleri {
  baslangic: string
}

interface FittingoSemasi extends DBSchema {
  besinler: { key: string; value: Besin }
  tarifler: { key: string; value: Tarif }
  ogunKayitlari: { key: string; value: OgunKaydi; indexes: { gun: string } }
  hedefler: { key: string; value: Hedef }
}

// Tablo yapısı değişince bu sayı artırılır ve upgrade içine yeni bir adım eklenir.
// Yayınlanmış adımlar değiştirilmez; telefondaki kayıtlar böyle korunur.
export const SURUM = 6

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
      if (eskiSurum < 4) {
        db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      }
      if (eskiSurum < 5) {
        // Besinlere favori alanını ekler, başka hiçbir şeyi değiştirmez.
        let imlec = await islem.objectStore('besinler').openCursor()
        while (imlec) {
          await imlec.update({ ...imlec.value, favori: false })
          imlec = await imlec.continue()
        }
      }
      if (eskiSurum < 6) {
        db.createObjectStore('tarifler', { keyPath: 'id' })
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
  await db.add('besinler', { ...veri, id: crypto.randomUUID(), favori: false })
}

export async function besinGuncelle(besin: Besin): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('besinler', besin)
}

export async function favoriYap(id: string, favori: boolean): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('besinler', 'readwrite')
  const besin = await islem.store.get(id)
  if (besin) await islem.store.put({ ...besin, favori })
  await islem.done
}

export async function besinSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('besinler', id)
}

export async function tarifleriGetir(): Promise<Tarif[]> {
  const db = await veritabaniniAc()
  const tarifler = await db.getAll('tarifler')
  return tarifler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
}

export async function tarifEkle(veri: TarifVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('tarifler', { ...veri, id: crypto.randomUUID(), favori: false })
}

export async function tarifGuncelle(tarif: Tarif): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('tarifler', tarif)
}

export async function tarifFavoriYap(id: string, favori: boolean): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('tarifler', 'readwrite')
  const tarif = await islem.store.get(id)
  if (tarif) await islem.store.put({ ...tarif, favori })
  await islem.done
}

export async function tarifSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('tarifler', id)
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

/** O gün geçerli olan hedef: başlangıcı o gün veya öncesi olan en yeni hedef. */
export async function hedefGetir(gun: string): Promise<Hedef | null> {
  const db = await veritabaniniAc()
  const imlec = await db
    .transaction('hedefler')
    .store.openCursor(IDBKeyRange.upperBound(gun), 'prev')
  return imlec?.value ?? null
}

/** Aynı gün ikinci kez kaydedilen hedef öncekinin yerine geçer. */
export async function hedefKaydet(hedef: Hedef): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('hedefler', hedef)
}

/** Yedeğe giren her şey. Yeni tablo eklenince buraya, yedek.ts'ye ve testine de eklenir. */
export interface TumVeriler {
  besinler: Besin[]
  tarifler: Tarif[]
  ogunKayitlari: OgunKaydi[]
  hedefler: Hedef[]
}

const TABLOLAR = [
  'besinler',
  'tarifler',
  'ogunKayitlari',
  'hedefler',
] as const satisfies (keyof TumVeriler)[]

export async function tumVerileriGetir(): Promise<TumVeriler> {
  const db = await veritabaniniAc()
  // Tek işlemde okunur ki tablolar aynı ana ait olsun.
  const islem = db.transaction(TABLOLAR)
  const [besinler, tarifler, ogunKayitlari, hedefler] = await Promise.all([
    islem.objectStore('besinler').getAll(),
    islem.objectStore('tarifler').getAll(),
    islem.objectStore('ogunKayitlari').getAll(),
    islem.objectStore('hedefler').getAll(),
  ])
  return { besinler, tarifler, ogunKayitlari, hedefler }
}

/** Bütün verileri siler ve yenilerini yazar. Hata çıkarsa hiçbir şey değişmemiş olur. */
export async function verileriDegistir(veriler: TumVeriler): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction(TABLOLAR, 'readwrite')
  const bitti = islem.done
  bitti.catch(() => {})
  try {
    for (const tablo of TABLOLAR) await islem.objectStore(tablo).clear()
    for (const besin of veriler.besinler) await islem.objectStore('besinler').add(besin)
    for (const tarif of veriler.tarifler) await islem.objectStore('tarifler').add(tarif)
    for (const kayit of veriler.ogunKayitlari) await islem.objectStore('ogunKayitlari').add(kayit)
    for (const hedef of veriler.hedefler) await islem.objectStore('hedefler').add(hedef)
    await bitti
  } catch (hata) {
    try {
      islem.abort()
    } catch {
      // İşlem hata yüzünden zaten geri alınmış.
    }
    await bitti.catch(() => {})
    throw hata
  }
}
