import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { HazirBesin } from '../araclar/besinler/besinler'
import { hareketKopyala } from './antrenmanKaydi'
import { gunYaz, gununuBul } from './gun'
import { kaloriAcigiMi } from './kaloriAcigi'
import { adAnahtari, type ProgramSablonu } from './program'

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
  /** Hazır besinin kaynağı, örneğin "usda:169757". null: kullanıcının kendi eklediği besin */
  kaynakId: string | null
  /** null: kategorisiz, "Eklediklerim" altında görünür */
  kategori: string | null
  /** Değerleri malzemelerinden hesaplanan yemek */
  tahmini: boolean
  /** Hazır besini kullanıcı değiştirdi; güncellemeler artık ona dokunmaz. */
  duzeltildi: boolean
}

/** Uygulamayla gelmiş hazır besin. Besin silinse de burada kalır, böylece geri gelmez. */
export interface GelenHazirBesin {
  kaynakId: string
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

/** agirlikli: setlerde ağırlık da girilir, vucut: yalnızca tekrar */
export type HareketTuru = 'agirlikli' | 'vucut'

export interface HareketVerisi {
  ad: string
  tur: HareketTuru
}

export interface Hareket extends HareketVerisi {
  id: string
}

export type AntrenmanTuru = 'itis' | 'cekis' | 'bacak' | 'fullbody1' | 'fullbody2'

export interface SablonVerisi {
  ad: string
  /** null: seçilmedi */
  tur: AntrenmanTuru | null
  /** Isınma ve bitiriş gibi, setle girilmeyen notlar; boş olabilir */
  not: string
  /** Hareketin id'sine göre hedef, örneğin "3 × 10, yavaş"; hedefi olmayan yazılmaz */
  hedefler: Record<string, string>
  /** Hareketlerin id'leri, antrenmandaki sırayla. Aynı hareket iki kez bulunmaz. */
  hareketler: string[]
}

export interface Sablon extends SablonVerisi {
  id: string
}

export interface SetKaydi {
  /** kg; vücut ağırlığı hareketinde null */
  agirlik: number | null
  tekrar: number
  /** Setin eklendiği an */
  zaman: number
}

/** Hareketin antrenmandaki hâli; adı ve türü o anki kopyadır. */
export interface AntrenmanHareketi {
  hareketId: string
  ad: string
  tur: HareketTuru
  /** Şablondaki hedefin o anki kopyası; boş olabilir */
  hedef: string
  setler: SetKaydi[]
}

export interface Antrenman {
  id: string
  /** Ad, tür ve not, şablonun o anki kopyasıdır. */
  ad: string
  tur: AntrenmanTuru | null
  not: string
  /** Ait olduğu gün; gece yarısından sonra başlayan antrenmanda önceki gün */
  gun: string
  baslangic: number
  /** null: sürüyor. Aynı anda en çok bir antrenman sürebilir. */
  bitis: number | null
  /** Aynı hareket iki kez bulunmaz. */
  hareketler: AntrenmanHareketi[]
}

export type SporTuru =
  | 'yuzme'
  | 'bisiklet'
  | 'basketbol'
  | 'voleybol'
  | 'tenis'
  | 'doga'
  | 'ip'
  | 'boks'
  | 'yoga'
  | 'kurek'

/** Hangi sporda hangisinin girildiği sporlar.ts'te yazar. */
export type Olcu =
  | 'km'
  | 'metre'
  | 'tirmanis'
  | 'atlama'
  | 'biz'
  | 'onlar'
  | 'sayi'
  | 'ribaunt'
  | 'asist'
  | 'blok'
  | 'as'
  | 'raunt'

export interface SporVerisi {
  tur: SporTuru
  /** null: girilmedi; yalnızca skorlu sporlarda boş kalabilir */
  sure: number | null
  /** Girilmeyen ölçü burada bulunmaz. */
  olculer: Partial<Record<Olcu, number>>
  /** Seçilen çeşidin o anki adı, örneğin "Kurbağa". null: seçilmedi */
  cesit: string | null
}

/** Süreler saniye, mesafeler km. Ağırlık antrenmanı burada değil, antrenmanlar tablosundadır. */
export type AktiviteVerisi = { not: string } & (
  | { tur: 'kosu'; sure: number; mesafe: number }
  | {
      tur: 'saha'
      biz: number
      onlar: number
      gol: number
      asist: number
      /** null: girilmedi */
      sure: number | null
    }
  | { tur: 'yuruyus'; sure: number; mesafe: number | null }
  | { tur: 'dinlenme' }
  | { tur: 'ozel'; ad: string; sure: number }
  | SporVerisi
)

export type AktiviteTuru = AktiviteVerisi['tur']

export type Aktivite = AktiviteVerisi & {
  id: string
  gun: string
  /** Eklenme anı; aktiviteler gün içinde buna göre sıralanır. */
  eklenme: number
}

/** Günde tek ölçü tutulur. */
export interface VucutOlcusu {
  gun: string
  /** kg */
  kilo: number
  /** cm; null: ölçülmedi */
  bel: number | null
}

/** Tek kayıttır, anahtarı hep aynıdır. null: girilmedi */
export interface VucutBilgisi {
  kimlik: 'ben'
  /** cm */
  boy: number | null
  /** kg */
  hedefKilo: number | null
}

/** Tek seferde içilen su */
export interface SuKaydi {
  id: string
  gun: string
  ml: number
  eklenme: number
}

/** Başladığı günden, bir sonraki hedefin başladığı güne kadar geçerlidir. */
export interface SuHedefi {
  baslangic: string
  ml: number
}

/** Başladığı günden, bir sonraki hedefin başladığı güne kadar geçerlidir. */
export interface AdimHedefi {
  baslangic: string
  adim: number
}

/**
 * Bir günün kendi hedefi ve elle konan işaretleri.
 * Su ve kalori açığının işareti saklanmaz, içilenden ve yenenden hesaplanır.
 */
export interface GunHedefi {
  gun: string
  adimYapildi: boolean
  /** O güne seçilen hedef; seçilmediyse boş */
  metin: string
  yapildi: boolean
  /** Günün hedefi kalori açığı mı? Öyleyse `yapildi` hep false kalır. */
  kaloriAcigi: boolean
  /** Kullanıcı o günkü öğünlerinin bittiğini söyledi; yalnızca kalori açığında kullanılır. */
  ogunlerTamam: boolean
}

/** Bir hafta için seçilen, güne bağlı olmayan hedef: "Antrenman, 3 kez" */
export interface HaftaHedefi {
  id: string
  /** Haftanın pazartesisi */
  hafta: string
  ad: string
  kez: number
  /** Yapıldığı günler, konma sırasıyla; aynı gün birden çok olabilir */
  isaretler: string[]
  eklenme: number
}

interface FittingoSemasi extends DBSchema {
  besinler: { key: string; value: Besin }
  gelenHazirBesinler: { key: string; value: GelenHazirBesin }
  tarifler: { key: string; value: Tarif }
  ogunKayitlari: { key: string; value: OgunKaydi; indexes: { gun: string } }
  hedefler: { key: string; value: Hedef }
  hareketler: { key: string; value: Hareket }
  sablonlar: { key: string; value: Sablon }
  antrenmanlar: { key: string; value: Antrenman }
  aktiviteler: { key: string; value: Aktivite; indexes: { gun: string } }
  vucutOlculeri: { key: string; value: VucutOlcusu }
  vucutBilgileri: { key: string; value: VucutBilgisi }
  suKayitlari: { key: string; value: SuKaydi; indexes: { gun: string } }
  suHedefleri: { key: string; value: SuHedefi }
  adimHedefleri: { key: string; value: AdimHedefi }
  gunHedefleri: { key: string; value: GunHedefi }
  haftaHedefleri: { key: string; value: HaftaHedefi }
}

// Tablo yapısı değişince bu sayı artırılır ve upgrade içine yeni bir adım eklenir.
// Yayınlanmış adımlar değiştirilmez; telefondaki kayıtlar böyle korunur.
export const SURUM = 18

/** Kullanıcının kendi eklediği besinin, hazır besinlerle ilgili alanları */
export const KENDI_BESINI = { kaynakId: null, kategori: null, tahmini: false, duzeltildi: false }

/** Tür, not ve hedeften önce kaydedilmiş şablona ve antrenmana, boş hâlleriyle bu alanları ekler. */
export const sablonuTamamla = <T extends object>(eski: T) => ({
  ...eski,
  tur: null,
  not: '',
  hedefler: {},
})
export const antrenmaniTamamla = <T extends { hareketler: object[] }>(eski: T) => ({
  ...eski,
  tur: null,
  not: '',
  hareketler: eski.hareketler.map((hareket) => ({ ...hareket, hedef: '' })),
})

/** Günü saklanmayan eski antrenman, o zaman göründüğü takvim gününde kalır. */
export const antrenmanaGunEkle = <T extends { baslangic: number }>(eski: T) => ({
  ...eski,
  gun: gunYaz(new Date(eski.baslangic)),
})

/** Kalori açığından önce kaydedilen hedef, adı ne olursa olsun elle işaretlenen hedef kalır. */
export const gunHedefiniTamamla = <T extends object>(eski: T) => ({
  kaloriAcigi: false,
  ogunlerTamam: false,
  ...eski,
})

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
      if (eskiSurum < 7) {
        db.createObjectStore('hareketler', { keyPath: 'id' })
        db.createObjectStore('sablonlar', { keyPath: 'id' })
      }
      if (eskiSurum < 8) {
        db.createObjectStore('antrenmanlar', { keyPath: 'id' })
      }
      if (eskiSurum < 9) {
        db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
        // Eldeki besinler kullanıcınındır; yalnızca yeni alanlar eklenir.
        let imlec = await islem.objectStore('besinler').openCursor()
        while (imlec) {
          await imlec.update({ ...imlec.value, ...KENDI_BESINI })
          imlec = await imlec.continue()
        }
      }
      if (eskiSurum < 10) {
        db.createObjectStore('aktiviteler', { keyPath: 'id' }).createIndex('gun', 'gun')
      }
      // 11: yeni spor türleri. Tablolar ve eski kayıtlar aynı; sayı, eski uygulamanın
      // yeni yedeği tanıyıp güncelleme istemesi için arttı.
      if (eskiSurum < 12) {
        let sablon = await islem.objectStore('sablonlar').openCursor()
        while (sablon) {
          await sablon.update(sablonuTamamla(sablon.value))
          sablon = await sablon.continue()
        }
        let antrenman = await islem.objectStore('antrenmanlar').openCursor()
        while (antrenman) {
          await antrenman.update(antrenmaniTamamla(antrenman.value) as Antrenman)
          antrenman = await antrenman.continue()
        }
      }
      if (eskiSurum < 13) {
        db.createObjectStore('vucutOlculeri', { keyPath: 'gun' })
        db.createObjectStore('vucutBilgileri', { keyPath: 'kimlik' })
      }
      if (eskiSurum < 14) {
        db.createObjectStore('suKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
        db.createObjectStore('suHedefleri', { keyPath: 'baslangic' })
      }
      if (eskiSurum < 15) {
        db.createObjectStore('adimHedefleri', { keyPath: 'baslangic' })
        db.createObjectStore('gunHedefleri', { keyPath: 'gun' })
      }
      if (eskiSurum < 16) db.createObjectStore('haftaHedefleri', { keyPath: 'id' })
      if (eskiSurum < 17) {
        let imlec = await islem.objectStore('antrenmanlar').openCursor()
        while (imlec) {
          await imlec.update(antrenmanaGunEkle(imlec.value))
          imlec = await imlec.continue()
        }
      }
      if (eskiSurum < 18) {
        let imlec = await islem.objectStore('gunHedefleri').openCursor()
        while (imlec) {
          await imlec.update(gunHedefiniTamamla(imlec.value))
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

export async function besinEkle(veri: BesinVerisi, kategori: string | null = null): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('besinler', {
    ...veri,
    ...KENDI_BESINI,
    kategori,
    id: crypto.randomUUID(),
    favori: false,
  })
}

/**
 * Hazır listeyi besinlerle birleştirir. Yeni olanları ekler, değeri sonradan düzeltilenleri günceller.
 * Kullanıcının eklediği, düzelttiği ve sildiği besinlere dokunmaz; her açılışta çalıştırılabilir.
 */
export async function hazirBesinleriAktar(liste: HazirBesin[]): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction(['besinler', 'gelenHazirBesinler'], 'readwrite')
  const besinler = islem.objectStore('besinler')
  const gelenler = islem.objectStore('gelenHazirBesinler')
  const gelmis = new Set(await gelenler.getAllKeys())
  const mevcut = new Map((await besinler.getAll()).map((besin) => [besin.kaynakId, besin]))
  for (const { kaynakId, ad, kategori, tahmini, degerler, porsiyon } of liste) {
    const veri = { ad, kategori, tahmini, degerler, porsiyon }
    const eski = mevcut.get(kaynakId)
    if (eski) {
      const ayni = Object.entries(veri).every(
        ([alan, deger]) => JSON.stringify(eski[alan as keyof typeof veri]) === JSON.stringify(deger),
      )
      if (!eski.duzeltildi && !ayni) await besinler.put({ ...eski, ...veri })
    } else if (!gelmis.has(kaynakId)) {
      await besinler.add({
        ...veri,
        kaynakId,
        birim: 'g',
        id: crypto.randomUUID(),
        favori: false,
        duzeltildi: false,
      })
    }
    if (!gelmis.has(kaynakId)) await gelenler.add({ kaynakId })
  }
  await islem.done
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

/** Bütün günlerin öğün kayıtları, sırasız */
export async function butunOgunKayitlariniGetir(): Promise<OgunKaydi[]> {
  const db = await veritabaniniAc()
  return db.getAll('ogunKayitlari')
}

/** `son` verilirse iki gün arasındaki, uçlar dahil, bütün kayıtlar */
export async function ogunKayitlariniGetir(gun: string, son = gun): Promise<OgunKaydi[]> {
  const db = await veritabaniniAc()
  const kayitlar = await db.getAllFromIndex('ogunKayitlari', 'gun', IDBKeyRange.bound(gun, son))
  return kayitlar.sort((a, b) => a.eklenme - b.eklenme)
}

export async function ogunKaydiEkle(veri: OgunKaydiVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('ogunKayitlari', { ...veri, id: crypto.randomUUID(), eklenme: Date.now() })
}

/** Hepsi ya birlikte eklenir ya hiç eklenmez. Eklenen kayıtların id'lerini verir. */
export async function ogunKayitlariniEkle(veriler: OgunKaydiVerisi[]): Promise<string[]> {
  const db = await veritabaniniAc()
  const islem = db.transaction('ogunKayitlari', 'readwrite')
  const simdi = Date.now()
  // Sıraları korunsun diye eklenme anları birer milisaniye arayla yazılır.
  const kayitlar = veriler.map((veri, i) => ({ ...veri, id: crypto.randomUUID(), eklenme: simdi + i }))
  try {
    for (const kayit of kayitlar) await islem.store.add(kayit)
    await islem.done
  } catch (hata) {
    islem.done.catch(() => {})
    try {
      islem.abort()
    } catch {
      // İşlem kendiliğinden iptal olmuş.
    }
    throw hata
  }
  return kayitlar.map(({ id }) => id)
}

export async function ogunKayitlariniSil(idler: string[]): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('ogunKayitlari', 'readwrite')
  await Promise.all([...idler.map((id) => islem.store.delete(id)), islem.done])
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

export async function hedefleriGetir(): Promise<Hedef[]> {
  const db = await veritabaniniAc()
  return db.getAll('hedefler')
}

/** Aynı gün ikinci kez kaydedilen hedef öncekinin yerine geçer. */
export async function hedefKaydet(hedef: Hedef): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('hedefler', hedef)
}

export async function hareketleriGetir(): Promise<Hareket[]> {
  const db = await veritabaniniAc()
  const hareketler = await db.getAll('hareketler')
  return hareketler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
}

/** Eklenen hareketin id'sini döndürür. */
export async function hareketEkle(veri: HareketVerisi): Promise<string> {
  const db = await veritabaniniAc()
  return db.add('hareketler', { ...veri, id: crypto.randomUUID() })
}

export async function hareketGuncelle(hareket: Hareket): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('hareketler', hareket)
}

/** Hareketi siler ve aynı işlemde, bulunduğu şablonlardan çıkarır. */
export async function hareketSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction(['hareketler', 'sablonlar'], 'readwrite')
  const sablonlar = islem.objectStore('sablonlar')
  await islem.objectStore('hareketler').delete(id)
  for (const sablon of await sablonlar.getAll()) {
    if (!sablon.hareketler.includes(id)) continue
    const hareketler = sablon.hareketler.filter((diger) => diger !== id)
    const hedefler = { ...sablon.hedefler }
    delete hedefler[id]
    await sablonlar.put({ ...sablon, hareketler, hedefler })
  }
  await islem.done
}

export async function sablonlariGetir(): Promise<Sablon[]> {
  const db = await veritabaniniAc()
  const sablonlar = await db.getAll('sablonlar')
  return sablonlar.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
}

export async function sablonEkle(veri: SablonVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('sablonlar', { ...veri, id: crypto.randomUUID() })
}

export async function sablonGuncelle(sablon: Sablon): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('sablonlar', sablon)
}

export async function sablonSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('sablonlar', id)
}

/** Programın kaydedilecek şablonları ve yeni hareketleri. İki şablonda da geçen hareket bir kezdir. */
function programKayitlari(program: ProgramSablonu[]): { hareketler: Hareket[]; sablonlar: Sablon[] } {
  const yeniler = new Map<string, Hareket>()
  const sablonlar = program.map(({ ad, tur, not, hareketler }) => {
    const idler: string[] = []
    const hedefler: Record<string, string> = {}
    for (const hareket of hareketler) {
      const anahtar = adAnahtari(hareket.ad)
      const eskiId = hareket.id ?? yeniler.get(anahtar)?.id
      const id = eskiId ?? crypto.randomUUID()
      if (!eskiId) yeniler.set(anahtar, { id, ad: hareket.ad, tur: hareket.tur })
      idler.push(id)
      if (hareket.hedef) hedefler[id] = hareket.hedef
    }
    return { id: crypto.randomUUID(), ad, tur, not, hedefler, hareketler: idler }
  })
  return { hareketler: [...yeniler.values()], sablonlar }
}

/** Programı tek işlemde ekler; yarım kalırsa hiçbir şey eklenmez. */
export async function programEkle(program: ProgramSablonu[]): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction(['hareketler', 'sablonlar'], 'readwrite')
  const { hareketler, sablonlar } = programKayitlari(program)
  await Promise.all([
    ...hareketler.map((hareket) => islem.objectStore('hareketler').add(hareket)),
    ...sablonlar.map((sablon) => islem.objectStore('sablonlar').add(sablon)),
    islem.done,
  ])
}

/**
 * Uygulamayla gelen şablonları bir kez ekler; her açılışta çalıştırılabilir.
 * Silinen veya aynı adla zaten bulunan şablon eklenmez, aynı adlı hareket geçmişiyle kullanılır.
 * Eski adıyla gelmiş şablonun yalnızca adı değişir.
 */
export async function hazirSablonlariAktar(
  program: ProgramSablonu[],
  eskiAdlar: Record<string, string> = {},
): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction(['hareketler', 'sablonlar', 'gelenHazirBesinler'], 'readwrite')
  // Hazır besinlerle aynı tabloda durur; böylece silinen şablon yedekten dönünce de geri gelmez.
  const gelenler = islem.objectStore('gelenHazirBesinler')
  const kimlik = ({ ad }: { ad: string }) => `sablon:${adAnahtari(ad)}`
  const eskiKimlik = ({ ad }: { ad: string }) => kimlik({ ad: eskiAdlar[ad] ?? ad })
  const gelmis = new Set(await gelenler.getAllKeys())
  const gelecek = program.filter((sablon) => !gelmis.has(kimlik(sablon)))
  const mevcutSablonlar = new Map(
    (await islem.objectStore('sablonlar').getAll()).map((sablon) => [kimlik(sablon), sablon]),
  )
  const adiDegisecekler = gelecek.flatMap((yeni) => {
    const eski = mevcutSablonlar.get(eskiKimlik(yeni))
    return eski && !mevcutSablonlar.has(kimlik(yeni)) ? [{ ...eski, ad: yeni.ad }] : []
  })
  const mevcutHareketler = new Map(
    (await islem.objectStore('hareketler').getAll()).map((x) => [adAnahtari(x.ad), x.id]),
  )
  const { hareketler, sablonlar } = programKayitlari(
    gelecek
      .filter(
        (sablon) =>
          !mevcutSablonlar.has(kimlik(sablon)) &&
          !mevcutSablonlar.has(eskiKimlik(sablon)) &&
          // Eski adıyla gelmiş ama artık yoksa kullanıcı silmiş veya adını değiştirmiştir.
          !gelmis.has(eskiKimlik(sablon)),
      )
      .map((sablon) => ({
        ...sablon,
        hareketler: sablon.hareketler.map((x) => ({
          ...x,
          id: mevcutHareketler.get(adAnahtari(x.ad)) ?? null,
        })),
      })),
  )
  await Promise.all([
    ...hareketler.map((hareket) => islem.objectStore('hareketler').add(hareket)),
    ...sablonlar.map((sablon) => islem.objectStore('sablonlar').add(sablon)),
    ...adiDegisecekler.map((sablon) => islem.objectStore('sablonlar').put(sablon)),
    ...gelecek.map((sablon) => gelenler.add({ kaynakId: kimlik(sablon) })),
    islem.done,
  ])
}

/** En yeni antrenman başta gelir; süren antrenman da listededir. */
export async function antrenmanlariGetir(): Promise<Antrenman[]> {
  const db = await veritabaniniAc()
  const antrenmanlar = await db.getAll('antrenmanlar')
  return antrenmanlar.sort((a, b) => b.baslangic - a.baslangic)
}

/** Yeni antrenman başlatır. Süren antrenman varsa hata verir. */
export async function antrenmanBaslat(
  ad: string,
  hareketler: Hareket[],
  { tur, not, hedefler }: Omit<SablonVerisi, 'ad' | 'hareketler'> = sablonuTamamla({}),
): Promise<Antrenman> {
  const db = await veritabaniniAc()
  const islem = db.transaction('antrenmanlar', 'readwrite')
  const suren = (await islem.store.getAll()).some(({ bitis }) => bitis === null)
  if (suren) throw new Error('Süren antrenman var')
  const an = new Date()
  const antrenman: Antrenman = {
    id: crypto.randomUUID(),
    ad,
    tur,
    not,
    gun: gununuBul(an),
    baslangic: an.getTime(),
    bitis: null,
    hareketler: hareketler.map((hareket) => ({
      ...hareketKopyala(hareket),
      hedef: hedefler[hareket.id] ?? '',
    })),
  }
  await islem.store.add(antrenman)
  await islem.done
  return antrenman
}

/** Kayıttaki son hâli okuyup değiştirir; art arda eklenen setler birbirini ezmez. */
export async function antrenmanDegistir(
  id: string,
  degistir: (onceki: Antrenman) => Antrenman,
): Promise<Antrenman> {
  const db = await veritabaniniAc()
  const islem = db.transaction('antrenmanlar', 'readwrite')
  const onceki = await islem.store.get(id)
  if (!onceki) throw new Error('Antrenman bulunamadı')
  const yeni = degistir(onceki)
  await islem.store.put(yeni)
  await islem.done
  return yeni
}

export async function antrenmanSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('antrenmanlar', id)
}

/** `son` verilirse iki gün arasındaki, uçlar dahil, bütün aktiviteler */
export async function aktiviteleriGetir(gun: string, son = gun): Promise<Aktivite[]> {
  const db = await veritabaniniAc()
  const aktiviteler = await db.getAllFromIndex('aktiviteler', 'gun', IDBKeyRange.bound(gun, son))
  return aktiviteler.sort((a, b) => a.eklenme - b.eklenme)
}

export async function aktiviteEkle(gun: string, veri: AktiviteVerisi): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('aktiviteler', { ...veri, gun, id: crypto.randomUUID(), eklenme: Date.now() })
}

export async function aktiviteGuncelle(aktivite: Aktivite): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('aktiviteler', aktivite)
}

export async function aktiviteSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('aktiviteler', id)
}

/** En yeni gün başta gelir. */
export async function vucutOlculeriniGetir(): Promise<VucutOlcusu[]> {
  const db = await veritabaniniAc()
  return (await db.getAll('vucutOlculeri')).reverse()
}

/**
 * O günün ölçüsü varsa yerine geçer; sormak ekranın işidir.
 * Düzeltilen ölçünün günü değiştiyse `eskiGun` kaydı silinir.
 */
export async function vucutOlcusuKaydet(olcu: VucutOlcusu, eskiGun = olcu.gun): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('vucutOlculeri', 'readwrite')
  await Promise.all([
    islem.store.put(olcu),
    eskiGun === olcu.gun ? undefined : islem.store.delete(eskiGun),
    islem.done,
  ])
}

export async function vucutOlcusuSil(gun: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('vucutOlculeri', gun)
}

export async function vucutBilgisiniGetir(): Promise<VucutBilgisi | undefined> {
  const db = await veritabaniniAc()
  return db.get('vucutBilgileri', 'ben')
}

export async function vucutBilgisiKaydet(bilgi: Omit<VucutBilgisi, 'kimlik'>): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('vucutBilgileri', { ...bilgi, kimlik: 'ben' })
}

/** İlk içilen başta gelir. */
export async function suKayitlariniGetir(gun: string): Promise<SuKaydi[]> {
  const db = await veritabaniniAc()
  const kayitlar = await db.getAllFromIndex('suKayitlari', 'gun', gun)
  return kayitlar.sort((a, b) => a.eklenme - b.eklenme)
}

export async function suEkle(gun: string, ml: number): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('suKayitlari', { id: crypto.randomUUID(), gun, ml, eklenme: Date.now() })
}

export async function suSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('suKayitlari', id)
}

/** O gün geçerli olan su hedefi */
export async function suHedefiGetir(gun: string): Promise<SuHedefi | null> {
  const db = await veritabaniniAc()
  const imlec = await db
    .transaction('suHedefleri')
    .store.openCursor(IDBKeyRange.upperBound(gun), 'prev')
  return imlec?.value ?? null
}

/** Aynı gün ikinci kez kaydedilen hedef öncekinin yerine geçer. */
export async function suHedefiKaydet(hedef: SuHedefi): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('suHedefleri', hedef)
}

/** O gün geçerli olan adım hedefi */
export async function adimHedefiGetir(gun: string): Promise<AdimHedefi | null> {
  const db = await veritabaniniAc()
  const imlec = await db
    .transaction('adimHedefleri')
    .store.openCursor(IDBKeyRange.upperBound(gun), 'prev')
  return imlec?.value ?? null
}

/** Aynı gün ikinci kez kaydedilen hedef öncekinin yerine geçer. */
export async function adimHedefiKaydet(hedef: AdimHedefi): Promise<void> {
  const db = await veritabaniniAc()
  await db.put('adimHedefleri', hedef)
}

export async function gunHedefiGetir(gun: string): Promise<GunHedefi | null> {
  const db = await veritabaniniAc()
  return (await db.get('gunHedefleri', gun)) ?? null
}

/** Eski günden yeniye */
export async function gunHedefleriniGetir(): Promise<GunHedefi[]> {
  const db = await veritabaniniAc()
  return db.getAll('gunHedefleri')
}

/** Yalnızca verilen alanları değiştirir. Hedefin yazısı değişirse yapıldı işareti kalkar. */
export async function gunHedefiniDegistir(
  gun: string,
  degisim: Partial<Omit<GunHedefi, 'gun' | 'kaloriAcigi'>>,
): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('gunHedefleri', 'readwrite')
  const eski = (await islem.store.get(gun)) ??
    gunHedefiniTamamla({ gun, adimYapildi: false, metin: '', yapildi: false })
  const yeni = { ...eski, ...degisim }
  if (degisim.metin !== undefined) yeni.kaloriAcigi = kaloriAcigiMi(yeni.metin)
  if (yeni.metin !== eski.metin || yeni.kaloriAcigi !== eski.kaloriAcigi) {
    yeni.yapildi = false
    yeni.ogunlerTamam = false
  }
  if (!yeni.metin || yeni.kaloriAcigi) yeni.yapildi = false
  if (!yeni.kaloriAcigi) yeni.ogunlerTamam = false
  if (yeni.metin || yeni.adimYapildi) await islem.store.put(yeni)
  else await islem.store.delete(gun)
  await islem.done
}

/** Serinin hesaplandığı kayıtlar; hepsi aynı andaki haliyle okunur. */
export async function seriKayitlariniGetir() {
  const db = await veritabaniniAc()
  const islem = db.transaction([
    'adimHedefleri',
    'suHedefleri',
    'suKayitlari',
    'gunHedefleri',
    'hedefler',
    'ogunKayitlari',
  ])
  const [adimHedefleri, suHedefleri, suKayitlari, gunHedefleri, hedefler] = await Promise.all([
    islem.objectStore('adimHedefleri').getAll(),
    islem.objectStore('suHedefleri').getAll(),
    islem.objectStore('suKayitlari').getAll(),
    islem.objectStore('gunHedefleri').getAll(),
    islem.objectStore('hedefler').getAll(),
  ])
  // Öğünler yalnızca kalori açığı değerlendirilen günler için gerekir.
  const gunun = islem.objectStore('ogunKayitlari').index('gun')
  const ogunKayitlari = await Promise.all(
    gunHedefleri.filter((hedef) => hedef.ogunlerTamam).map(({ gun }) => gunun.getAll(gun)),
  )
  return {
    adimHedefleri,
    suHedefleri,
    suKayitlari,
    gunHedefleri,
    hedefler,
    ogunKayitlari: ogunKayitlari.flat(),
  }
}

/** Bütün haftaların hedefleri; ilk eklenen başta. */
export async function haftaHedefleriniGetir(): Promise<HaftaHedefi[]> {
  const db = await veritabaniniAc()
  return (await db.getAll('haftaHedefleri')).sort((a, b) => a.eklenme - b.eklenme)
}

export async function haftaHedefiEkle(hafta: string, ad: string, kez: number): Promise<void> {
  const db = await veritabaniniAc()
  await db.add('haftaHedefleri', {
    id: crypto.randomUUID(),
    hafta,
    ad,
    kez,
    isaretler: [],
    eklenme: Date.now(),
  })
}

/** Kaydı okuyup değiştirir; art arda dokunuşlar birbirini ezmez. */
async function haftaHedefiniDegistir(
  id: string,
  degistir: (hedef: HaftaHedefi) => HaftaHedefi,
): Promise<void> {
  const db = await veritabaniniAc()
  const islem = db.transaction('haftaHedefleri', 'readwrite')
  const hedef = await islem.store.get(id)
  if (hedef) await islem.store.put(degistir(hedef))
  await islem.done
}

/** Konmuş işaretler durur. */
export function haftaHedefiniDuzelt(id: string, ad: string, kez: number): Promise<void> {
  return haftaHedefiniDegistir(id, (hedef) => ({ ...hedef, ad, kez }))
}

export function haftaHedefiniIsaretle(id: string, gun: string): Promise<void> {
  return haftaHedefiniDegistir(id, (hedef) => ({ ...hedef, isaretler: [...hedef.isaretler, gun] }))
}

/** Son konan işareti kaldırır. */
export function haftaIsaretiniGeriAl(id: string): Promise<void> {
  return haftaHedefiniDegistir(id, (hedef) => ({ ...hedef, isaretler: hedef.isaretler.slice(0, -1) }))
}

export async function haftaHedefiSil(id: string): Promise<void> {
  const db = await veritabaniniAc()
  await db.delete('haftaHedefleri', id)
}

/** Yedeğe giren her şey. Yeni tablo eklenince buraya, yedek.ts'ye ve testine de eklenir. */
export interface TumVeriler {
  besinler: Besin[]
  gelenHazirBesinler: GelenHazirBesin[]
  tarifler: Tarif[]
  ogunKayitlari: OgunKaydi[]
  hareketler: Hareket[]
  sablonlar: Sablon[]
  antrenmanlar: Antrenman[]
  aktiviteler: Aktivite[]
  hedefler: Hedef[]
  vucutOlculeri: VucutOlcusu[]
  vucutBilgileri: VucutBilgisi[]
  suKayitlari: SuKaydi[]
  suHedefleri: SuHedefi[]
  adimHedefleri: AdimHedefi[]
  gunHedefleri: GunHedefi[]
  haftaHedefleri: HaftaHedefi[]
}

const TABLOLAR = [
  'besinler',
  'gelenHazirBesinler',
  'tarifler',
  'ogunKayitlari',
  'hareketler',
  'sablonlar',
  'antrenmanlar',
  'aktiviteler',
  'hedefler',
  'vucutOlculeri',
  'vucutBilgileri',
  'suKayitlari',
  'suHedefleri',
  'adimHedefleri',
  'gunHedefleri',
  'haftaHedefleri',
] as const satisfies (keyof TumVeriler)[]

export async function tumVerileriGetir(): Promise<TumVeriler> {
  const db = await veritabaniniAc()
  // Tek işlemde okunur ki tablolar aynı ana ait olsun.
  const islem = db.transaction(TABLOLAR)
  const [
    besinler,
    gelenHazirBesinler,
    tarifler,
    ogunKayitlari,
    hareketler,
    sablonlar,
    antrenmanlar,
    aktiviteler,
    hedefler,
    vucutOlculeri,
    vucutBilgileri,
    suKayitlari,
    suHedefleri,
    adimHedefleri,
    gunHedefleri,
    haftaHedefleri,
  ] = await Promise.all([
    islem.objectStore('besinler').getAll(),
    islem.objectStore('gelenHazirBesinler').getAll(),
    islem.objectStore('tarifler').getAll(),
    islem.objectStore('ogunKayitlari').getAll(),
    islem.objectStore('hareketler').getAll(),
    islem.objectStore('sablonlar').getAll(),
    islem.objectStore('antrenmanlar').getAll(),
    islem.objectStore('aktiviteler').getAll(),
    islem.objectStore('hedefler').getAll(),
    islem.objectStore('vucutOlculeri').getAll(),
    islem.objectStore('vucutBilgileri').getAll(),
    islem.objectStore('suKayitlari').getAll(),
    islem.objectStore('suHedefleri').getAll(),
    islem.objectStore('adimHedefleri').getAll(),
    islem.objectStore('gunHedefleri').getAll(),
    islem.objectStore('haftaHedefleri').getAll(),
  ])
  return {
    besinler,
    gelenHazirBesinler,
    tarifler,
    ogunKayitlari,
    hareketler,
    sablonlar,
    antrenmanlar,
    aktiviteler,
    hedefler,
    vucutOlculeri,
    vucutBilgileri,
    suKayitlari,
    suHedefleri,
    adimHedefleri,
    gunHedefleri,
    haftaHedefleri,
  }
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
    for (const gelen of veriler.gelenHazirBesinler) {
      await islem.objectStore('gelenHazirBesinler').add(gelen)
    }
    for (const tarif of veriler.tarifler) await islem.objectStore('tarifler').add(tarif)
    for (const kayit of veriler.ogunKayitlari) await islem.objectStore('ogunKayitlari').add(kayit)
    for (const hareket of veriler.hareketler) await islem.objectStore('hareketler').add(hareket)
    for (const sablon of veriler.sablonlar) await islem.objectStore('sablonlar').add(sablon)
    for (const kayit of veriler.antrenmanlar) await islem.objectStore('antrenmanlar').add(kayit)
    for (const kayit of veriler.aktiviteler) await islem.objectStore('aktiviteler').add(kayit)
    for (const hedef of veriler.hedefler) await islem.objectStore('hedefler').add(hedef)
    for (const olcu of veriler.vucutOlculeri) await islem.objectStore('vucutOlculeri').add(olcu)
    for (const bilgi of veriler.vucutBilgileri) await islem.objectStore('vucutBilgileri').add(bilgi)
    for (const kayit of veriler.suKayitlari) await islem.objectStore('suKayitlari').add(kayit)
    for (const hedef of veriler.suHedefleri) await islem.objectStore('suHedefleri').add(hedef)
    for (const hedef of veriler.adimHedefleri) await islem.objectStore('adimHedefleri').add(hedef)
    for (const hedef of veriler.gunHedefleri) await islem.objectStore('gunHedefleri').add(hedef)
    for (const hedef of veriler.haftaHedefleri) await islem.objectStore('haftaHedefleri').add(hedef)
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
