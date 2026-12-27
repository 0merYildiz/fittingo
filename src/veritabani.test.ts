import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { beforeEach, expect, test, vi } from 'vitest'
import type { BesinVerisi } from './veritabani'

const yulaf: BesinVerisi = {
  ad: 'Yulaf',
  birim: 'g',
  degerler: { kalori: 370, protein: 13.5, karbonhidrat: 59, yag: 7 },
  porsiyon: { ad: 'kase', miktar: 40 },
}

const SABLON = { tur: null, not: '', hedefler: {} }

/** Türden önceki sürümlerin şablon ve antrenmanları, yeni alanları boş gelmiş hâliyle */
const tamamla = (v: { sablonlar: object[]; antrenmanlar?: { hareketler: object[] }[] }) => ({
  sablonlar: v.sablonlar.map((sablon) => ({ ...sablon, ...SABLON })),
  antrenmanlar: (v.antrenmanlar ?? []).map((antrenman) => ({
    ...antrenman,
    gun: '1970-01-01',
    tur: null,
    not: '',
    hareketler: antrenman.hareketler.map((hareket) => ({ ...hareket, hedef: '' })),
  })),
})

const KENDI = { kaynakId: null, kategori: null, tahmini: false, duzeltildi: false }
/** Vücut ölçülerinden önceki sürümden gelen telefonda bu tablolar boştur. */
const HAFTASIZ = { haftaHedefleri: [] }
/** Elle işaretlenen hedefin, kalori açığıyla gelen alanları */
const ELLE = { kaloriAcigi: false, ogunlerTamam: false }
const HEDEFSIZ = { adimHedefleri: [], gunHedefleri: [], ...HAFTASIZ }
const SUSUZ = { suKayitlari: [], suHedefleri: [], ...HEDEFSIZ }
const VUCUTSUZ = { vucutOlculeri: [], vucutBilgileri: [], ...SUSUZ }

// Her test boş bir telefonda, uygulama yeni açılmış gibi başlar.
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory()
  vi.resetModules()
})

test('ilk sürümde kaydedilen besinler güncellemede korunur', async () => {
  // İlk yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 1, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
    },
  })
  await eski.add('besinler', { id: 'a', ad: 'yulaf' })
  await eski.add('besinler', { id: 'b', ad: 'Çilek' })
  eski.close()

  const { besinleriGetir } = await import('./veritabani')
  expect(await besinleriGetir()).toEqual([
    { id: 'b', ad: 'Çilek', birim: 'g', degerler: null, porsiyon: null, favori: false, ...KENDI },
    { id: 'a', ad: 'yulaf', birim: 'g', degerler: null, porsiyon: null, favori: false, ...KENDI },
  ])
})

test('eklenen besin uygulama yeniden açılınca aynen durur', async () => {
  const ilk = await import('./veritabani')
  await ilk.besinEkle(yulaf)

  vi.resetModules()
  const sonra = await import('./veritabani')
  expect(await sonra.besinleriGetir()).toEqual([{ ...yulaf, ...KENDI, id: expect.any(String), favori: false }])
})

test('düzenleme ve silme yalnızca seçilen besini etkiler', async () => {
  const vt = await import('./veritabani')
  await vt.besinEkle(yulaf)
  await vt.besinEkle({ ...yulaf, ad: 'Süt', birim: 'ml' })
  const [sut, ilkYulaf] = await vt.besinleriGetir()

  await vt.besinGuncelle({ ...ilkYulaf!, ad: 'Yulaf ezmesi' })
  expect((await vt.besinleriGetir()).map((b) => b.ad)).toEqual(['Süt', 'Yulaf ezmesi'])

  await vt.besinSil(ilkYulaf!.id)
  expect(await vt.besinleriGetir()).toEqual([sut])
})

test('ikinci sürümdeki besinler değerleriyle birlikte korunur', async () => {
  // Öğün kaydından önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 2, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
    },
  })
  const eksik = { id: 'b', ad: 'tavuk', birim: 'g', degerler: null, porsiyon: null }
  await eski.add('besinler', { ...yulaf, id: 'a' })
  await eski.add('besinler', eksik)
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.besinleriGetir()).toEqual([
    { ...eksik, ...KENDI, favori: false },
    { ...yulaf, ...KENDI, id: 'a', favori: false },
  ])
  expect(await vt.ogunKayitlariniGetir('2026-12-24')).toEqual([])
})

test('besin değişse ve silinse de eski öğün kaydı aynı kalır', async () => {
  const vt = await import('./veritabani')
  const { besinKopyala, ogunKaydiOlustur } = await import('./hesap')
  await vt.besinEkle(yulaf)
  const besin = (await vt.besinleriGetir())[0]!
  await vt.ogunKaydiEkle(
    ogunKaydiOlustur('2026-12-24', 'kahvalti', besin.id, besinKopyala(besin)!, { tur: 'porsiyon', sayi: 1 }),
  )
  const once = await vt.ogunKayitlariniGetir('2026-12-24')
  expect(once[0]!.toplam.kalori).toBeCloseTo(148)

  await vt.besinGuncelle({ ...besin, ad: 'Başka', degerler: { ...besin.degerler!, kalori: 1 } })
  expect(await vt.ogunKayitlariniGetir('2026-12-24')).toEqual(once)
  await vt.besinSil(besin.id)
  expect(await vt.ogunKayitlariniGetir('2026-12-24')).toEqual(once)
})

test('kayıtlar yalnızca kendi gününde görünür, düzeltilir ve silinir', async () => {
  const vt = await import('./veritabani')
  const { ogunKaydiOlustur } = await import('./hesap')
  const kopya = { ...yulaf, degerler: yulaf.degerler! }
  const veri = ogunKaydiOlustur('2026-12-24', 'ogle', 'a', kopya, { tur: 'birim', sayi: 50 })
  await vt.ogunKaydiEkle(veri)
  await vt.ogunKaydiEkle({ ...veri, gun: '2026-12-23' })

  const kayit = (await vt.ogunKayitlariniGetir('2026-12-24'))[0]!
  await vt.ogunKaydiGuncelle({ ...kayit, miktar: { tur: 'birim', sayi: 80 } })
  expect((await vt.ogunKayitlariniGetir('2026-12-24')).map((k) => k.miktar.sayi)).toEqual([80])

  await vt.ogunKaydiSil(kayit.id)
  expect(await vt.ogunKayitlariniGetir('2026-12-24')).toEqual([])
  expect(await vt.ogunKayitlariniGetir('2026-12-23')).toHaveLength(1)
})

test('üçüncü sürümdeki besinler ve öğün kayıtları korunur', async () => {
  // Hedeften önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 3, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
    },
  })
  const kayit = {
    id: 'k',
    eklenme: 1,
    gun: '2026-12-24',
    ogun: 'kahvalti',
    besinId: 'a',
    kopya: yulaf,
    miktar: { tur: 'birim', sayi: 100 },
    toplam: yulaf.degerler,
  }
  await eski.add('besinler', { ...yulaf, id: 'a' })
  await eski.add('ogunKayitlari', kayit)
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.besinleriGetir()).toEqual([{ ...yulaf, ...KENDI, id: 'a', favori: false }])
  expect(await vt.ogunKayitlariniGetir('2026-12-24')).toEqual([kayit])
  expect(await vt.hedefGetir('2026-12-24')).toBeNull()
})

test('yeni hedef geçmiş günleri değiştirmez', async () => {
  const vt = await import('./veritabani')
  const ocak1 = { baslangic: '2027-01-01', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }
  const ocak15 = { ...ocak1, baslangic: '2027-01-15', kalori: 2000 }
  await vt.hedefKaydet(ocak1)
  await vt.hedefKaydet(ocak15)

  expect(await vt.hedefGetir('2026-12-31')).toBeNull()
  expect(await vt.hedefGetir('2027-01-01')).toEqual(ocak1)
  expect(await vt.hedefGetir('2027-01-14')).toEqual(ocak1)
  expect(await vt.hedefGetir('2027-01-15')).toEqual(ocak15)
  expect(await vt.hedefGetir('2027-03-01')).toEqual(ocak15)

  // Aynı gün ikinci değişiklikte sonuncusu geçerlidir.
  await vt.hedefKaydet({ ...ocak15, kalori: 1900 })
  expect((await vt.hedefGetir('2027-01-15'))?.kalori).toBe(1900)
  expect((await vt.hedefGetir('2027-01-14'))?.kalori).toBe(2200)
})

test('dördüncü sürümdeki besin, öğün ve hedefler korunur', async () => {
  // Favorilerden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 4, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
    },
  })
  const eksik = { id: 'b', ad: 'tavuk', birim: 'g', degerler: null, porsiyon: null }
  const kayit = {
    id: 'k',
    eklenme: 1,
    gun: '2026-12-24',
    ogun: 'kahvalti',
    besinId: 'a',
    kopya: yulaf,
    miktar: { tur: 'birim', sayi: 100 },
    toplam: yulaf.degerler,
  }
  const hedef = { baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }
  await eski.add('besinler', { ...yulaf, id: 'a' })
  await eski.add('besinler', eksik)
  await eski.add('ogunKayitlari', kayit)
  await eski.add('hedefler', hedef)
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({
    besinler: [
      { ...yulaf, ...KENDI, id: 'a', favori: false },
      { ...eksik, ...KENDI, favori: false },
    ],
    gelenHazirBesinler: [],
    aktiviteler: [],
    ...VUCUTSUZ,
    tarifler: [],
    ogunKayitlari: [kayit],
    hareketler: [],
    sablonlar: [],
    antrenmanlar: [],
    hedefler: [hedef],
  })
})

test('yıldız kalıcıdır ve besin düzenlenince kaybolmaz', async () => {
  const vt = await import('./veritabani')
  await vt.besinEkle(yulaf)
  await vt.besinEkle({ ...yulaf, ad: 'Süt' })
  const [sut, ilkYulaf] = await vt.besinleriGetir()
  await vt.favoriYap(ilkYulaf!.id, true)

  vi.resetModules()
  const sonra = await import('./veritabani')
  const yildizli = { ...ilkYulaf, favori: true }
  expect(await sonra.besinleriGetir()).toEqual([sut, yildizli])

  // Form, besinin üstüne yalnızca kendi alanlarını yazar.
  await sonra.besinGuncelle({ ...(await sonra.besinleriGetir())[1]!, ...yulaf, ad: 'Yulaf ezmesi' })
  expect((await sonra.besinleriGetir())[1]).toEqual({ ...yildizli, ad: 'Yulaf ezmesi' })
  await sonra.favoriYap(ilkYulaf!.id, false)
  expect((await sonra.besinleriGetir())[1]!.favori).toBe(false)
})

test('beşinci sürümdeki besin, öğün ve hedefler korunur', async () => {
  // Tariflerden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 5, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
    },
  })
  const besin = { ...yulaf, id: 'a', favori: true }
  const kayit = {
    id: 'k',
    eklenme: 1,
    gun: '2026-12-24',
    ogun: 'kahvalti',
    besinId: 'a',
    kopya: yulaf,
    miktar: { tur: 'birim', sayi: 100 },
    toplam: yulaf.degerler,
  }
  const hedef = { baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }
  await eski.add('besinler', besin)
  await eski.add('ogunKayitlari', kayit)
  await eski.add('hedefler', hedef)
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({
    besinler: [{ ...besin, ...KENDI }],
    gelenHazirBesinler: [],
    aktiviteler: [],
    ...VUCUTSUZ,
    tarifler: [],
    ogunKayitlari: [kayit],
    hareketler: [],
    sablonlar: [],
    antrenmanlar: [],
    hedefler: [hedef],
  })
})

test('tarif kalıcıdır; değişse ve silinse de eski öğün kaydı aynı kalır', async () => {
  const vt = await import('./veritabani')
  const { ogunKaydiOlustur } = await import('./hesap')
  const { tarifKopyala } = await import('./tarif')
  const veri = {
    ad: 'Lapa',
    malzemeler: [
      {
        besinId: 'a',
        kopya: { ...yulaf, degerler: yulaf.degerler! },
        miktar: { tur: 'porsiyon' as const, sayi: 2 },
      },
    ],
    porsiyonSayisi: 2,
    pismisAgirlik: 400,
  }
  await vt.tarifEkle(veri)
  const [tarif] = await vt.tarifleriGetir()
  expect(tarif).toEqual({ ...veri, id: expect.any(String), favori: false })
  await vt.ogunKaydiEkle(
    ogunKaydiOlustur('2026-12-27', 'ara', tarif!.id, tarifKopyala(tarif!), { tur: 'birim', sayi: 200 }),
  )
  const onceki = await vt.ogunKayitlariniGetir('2026-12-27')
  // 80 g yulaf 296 kcal; 400 gramlık yemeğin yarısı yendi.
  expect(onceki[0]!.toplam.kalori).toBeCloseTo(148)

  await vt.tarifFavoriYap(tarif!.id, true)
  await vt.tarifGuncelle({ ...(await vt.tarifleriGetir())[0]!, ad: 'Yulaf lapası', porsiyonSayisi: 1 })
  expect((await vt.tarifleriGetir())[0]).toMatchObject({ ad: 'Yulaf lapası', favori: true })
  expect(await vt.ogunKayitlariniGetir('2026-12-27')).toEqual(onceki)

  await vt.tarifSil(tarif!.id)
  expect(await vt.tarifleriGetir()).toEqual([])
  expect(await vt.ogunKayitlariniGetir('2026-12-27')).toEqual(onceki)
})

test('altıncı sürümdeki besin, tarif, öğün ve hedefler korunur', async () => {
  // Hareketlerden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 6, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      db.createObjectStore('tarifler', { keyPath: 'id' })
    },
  })
  const besin = { ...yulaf, id: 'a', favori: true }
  const tarif = {
    id: 't',
    ad: 'Lapa',
    malzemeler: [{ besinId: 'a', kopya: yulaf, miktar: { tur: 'birim', sayi: 80 } }],
    porsiyonSayisi: 2,
    pismisAgirlik: 400,
    favori: true,
  }
  const kayit = {
    id: 'k',
    eklenme: 1,
    gun: '2026-12-27',
    ogun: 'ara',
    besinId: 't',
    kopya: { ad: 'Lapa', porsiyonDegerleri: yulaf.degerler, porsiyonAgirligi: 200 },
    miktar: { tur: 'porsiyon', sayi: 1 },
    toplam: yulaf.degerler,
  }
  const hedef = { baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }
  await eski.add('besinler', besin)
  await eski.add('tarifler', tarif)
  await eski.add('ogunKayitlari', kayit)
  await eski.add('hedefler', hedef)
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({
    besinler: [{ ...besin, ...KENDI }],
    gelenHazirBesinler: [],
    aktiviteler: [],
    ...VUCUTSUZ,
    tarifler: [tarif],
    ogunKayitlari: [kayit],
    hareketler: [],
    sablonlar: [],
    antrenmanlar: [],
    hedefler: [hedef],
  })
})

test('şablon sırası kalıcıdır; hareket silinince yalnızca onu içeren şablonlar değişir', async () => {
  const vt = await import('./veritabani')
  const bench = await vt.hareketEkle({ ad: 'Bench press', tur: 'agirlikli' })
  const sinav = await vt.hareketEkle({ ad: 'Şınav', tur: 'vucut' })
  const barfiks = await vt.hareketEkle({ ad: 'Barfiks', tur: 'vucut' })
  await vt.sablonEkle({ ...SABLON, ad: 'İtiş', hareketler: [sinav, bench] })
  await vt.sablonEkle({ ...SABLON, ad: 'Çekiş', hareketler: [barfiks] })
  await vt.sablonEkle({ ...SABLON, ad: 'Yalnız şınav', hareketler: [sinav] })

  vi.resetModules()
  const sonra = await import('./veritabani')
  const [cekis, itis, yalniz] = await sonra.sablonlariGetir()
  expect(itis!.hareketler).toEqual([sinav, bench])
  await sonra.sablonGuncelle({ ...itis!, hareketler: [bench, sinav] })
  await sonra.hareketGuncelle({ id: bench, ad: 'Göğüs press', tur: 'agirlikli' })

  await sonra.hareketSil(sinav)
  expect((await sonra.hareketleriGetir()).map((h) => h.ad)).toEqual(['Barfiks', 'Göğüs press'])
  expect(await sonra.sablonlariGetir()).toEqual([
    cekis,
    { ...itis, hareketler: [bench] },
    { ...yalniz, hareketler: [] },
  ])

  await sonra.sablonSil(itis!.id)
  expect(await sonra.sablonlariGetir()).toHaveLength(2)
  expect(await sonra.hareketleriGetir()).toHaveLength(2)
})

test('yedinci sürümdeki bütün kayıtlar korunur', async () => {
  // Antrenman kaydından önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 7, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      for (const ad of ['tarifler', 'hareketler', 'sablonlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
    },
  })
  const veriler = {
    besinler: [{ ...yulaf, id: 'a', favori: true }],
    tarifler: [
      {
        id: 't',
        ad: 'Lapa',
        malzemeler: [{ besinId: 'a', kopya: yulaf, miktar: { tur: 'birim', sayi: 80 } }],
        porsiyonSayisi: 2,
        pismisAgirlik: null,
        favori: false,
      },
    ],
    ogunKayitlari: [
      {
        id: 'k',
        eklenme: 1,
        gun: '2026-12-27',
        ogun: 'ara',
        besinId: 'a',
        kopya: yulaf,
        miktar: { tur: 'birim', sayi: 100 },
        toplam: yulaf.degerler,
      },
    ],
    hareketler: [{ id: 'h', ad: 'Bench press', tur: 'agirlikli' }],
    sablonlar: [{ id: 's', ad: 'İtiş günü', hareketler: ['h'] }],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({
    ...veriler,
    ...tamamla(veriler),
    besinler: [{ ...veriler.besinler[0], ...KENDI }],
    gelenHazirBesinler: [],
    aktiviteler: [],
    ...VUCUTSUZ,
  })
})

test('yarıda kapanan antrenman bütün setleriyle geri gelir, ikincisi başlatılamaz', async () => {
  const vt = await import('./veritabani')
  const { setEkle } = await import('./antrenmanKaydi')
  const id = await vt.hareketEkle({ ad: 'Bench press', tur: 'agirlikli' })
  const antrenman = await vt.antrenmanBaslat('İtiş günü', await vt.hareketleriGetir())
  // Beklenmeden art arda eklenen iki set de kaydedilmeli.
  await Promise.all(
    [60, 62.5].map((agirlik) =>
      vt.antrenmanDegistir(antrenman.id, (onceki) =>
        setEkle(onceki, id, { agirlik, tekrar: 8, zaman: 1 }),
      ),
    ),
  )

  vi.resetModules()
  const sonra = await import('./veritabani')
  const [suren] = await sonra.antrenmanlariGetir()
  expect(suren).toMatchObject({ id: antrenman.id, ad: 'İtiş günü', bitis: null })
  expect(suren!.hareketler[0]!.setler.map(({ agirlik }) => agirlik)).toEqual([60, 62.5])
  await expect(sonra.antrenmanBaslat('Başka', [])).rejects.toThrow()
  expect(await sonra.antrenmanlariGetir()).toEqual([suren])
})

test('hareket ve şablon değişse de silinse de eski antrenman aynı kalır', async () => {
  const vt = await import('./veritabani')
  const { antrenmaniBitir, setEkle } = await import('./antrenmanKaydi')
  const id = await vt.hareketEkle({ ad: 'Şınav', tur: 'vucut' })
  await vt.sablonEkle({ ...SABLON, ad: 'Ev', hareketler: [id] })
  const { id: antrenmanId } = await vt.antrenmanBaslat('Ev', await vt.hareketleriGetir())
  const biten = await vt.antrenmanDegistir(antrenmanId, (onceki) =>
    antrenmaniBitir(
      setEkle(onceki, id, { agirlik: null, tekrar: 12, zaman: onceki.baslangic }),
      onceki.baslangic + 60_000,
    ),
  )
  const [sablon] = await vt.sablonlariGetir()
  await vt.hareketGuncelle({ id, ad: 'Başka', tur: 'agirlikli' })
  await vt.sablonGuncelle({ ...sablon!, ad: 'Başka gün' })
  await vt.hareketSil(id)
  await vt.sablonSil(sablon!.id)
  expect(await vt.antrenmanlariGetir()).toEqual([biten])
  expect(biten.hareketler[0]!.ad).toBe('Şınav')

  // Biten antrenmandan sonra yenisi başlatılabilir.
  const yeni = await vt.antrenmanBaslat('Yeni', [])
  await vt.antrenmanSil(antrenmanId)
  expect(await vt.antrenmanlariGetir()).toEqual([yeni])
})

test('sekizinci sürümdeki bütün kayıtlar korunur, hazır besinler yanlarına eklenir', async () => {
  // Hazır besinlerden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 8, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      for (const ad of ['tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
    },
  })
  const miktar = { tur: 'birim', sayi: 100 }
  const veriler = {
    besinler: [
      { ...yulaf, id: 'a', favori: true },
      { id: 'b', ad: 'Muz', birim: 'g', degerler: null, porsiyon: null, favori: false },
    ],
    tarifler: [
      {
        id: 't',
        ad: 'Lapa',
        malzemeler: [{ besinId: 'a', kopya: yulaf, miktar }],
        porsiyonSayisi: 2,
        pismisAgirlik: 300,
        favori: true,
      },
    ],
    ogunKayitlari: [
      { id: 'k', eklenme: 1, gun: '2026-12-27', ogun: 'ara', besinId: 'a', kopya: yulaf, miktar, toplam: yulaf.degerler },
    ],
    hareketler: [{ id: 'h', ad: 'Bench press', tur: 'agirlikli' }],
    sablonlar: [{ id: 's', ad: 'İtiş günü', hareketler: ['h'] }],
    antrenmanlar: [
      {
        id: 'n',
        ad: 'İtiş günü',
        baslangic: 1000,
        bitis: null,
        hareketler: [
          {
            hareketId: 'h',
            ad: 'Bench press',
            tur: 'agirlikli',
            setler: [{ agirlik: 40, tekrar: 8, zaman: 2000 }],
          },
        ],
      },
    ],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const { HAZIR_BESINLER, hazirBesinleriEkle } = await import('./hazirBesinler')
  await hazirBesinleriEkle()
  const { besinler, gelenHazirBesinler, aktiviteler, ...digerleri } = await (
    await import('./veritabani')
  ).tumVerileriGetir()
  const { besinler: eskiBesinler, ...eskiDigerleri } = veriler
  expect(digerleri).toEqual({ ...eskiDigerleri, ...tamamla(veriler), ...VUCUTSUZ })
  expect(aktiviteler).toEqual([])
  expect(besinler.filter((besin) => besin.kaynakId === null)).toEqual(
    eskiBesinler.map((besin) => ({ ...besin, ...KENDI })),
  )
  expect(besinler).toHaveLength(2 + HAZIR_BESINLER.length)
  expect(gelenHazirBesinler).toHaveLength(HAZIR_BESINLER.length)
})

test('dokuzuncu sürümdeki bütün kayıtlar aynen korunur, aktivite eklenebilir', async () => {
  // Aktivitelerden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 9, {
    upgrade(db) {
      db.createObjectStore('besinler', { keyPath: 'id' })
      db.createObjectStore('ogunKayitlari', { keyPath: 'id' }).createIndex('gun', 'gun')
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      for (const ad of ['tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
    },
  })
  const miktar = { tur: 'birim', sayi: 100 }
  const setler = [{ agirlik: 40, tekrar: 8, zaman: 2000 }]
  const veriler = {
    besinler: [
      { ...yulaf, ...KENDI, id: 'a', favori: true },
      { ...yulaf, id: 'b', ad: 'Süt', favori: false, kaynakId: 'usda:1', kategori: 'Süt', tahmini: false, duzeltildi: true },
    ],
    gelenHazirBesinler: [{ kaynakId: 'usda:1' }, { kaynakId: 'usda:silinen' }],
    tarifler: [
      { id: 't', ad: 'Lapa', malzemeler: [{ besinId: 'a', kopya: yulaf, miktar }], porsiyonSayisi: 2, pismisAgirlik: 300, favori: true },
    ],
    ogunKayitlari: [
      { id: 'k', eklenme: 1, gun: '2026-12-27', ogun: 'ara', besinId: 'a', kopya: yulaf, miktar, toplam: yulaf.degerler },
    ],
    hareketler: [{ id: 'h', ad: 'Bench press', tur: 'agirlikli' }],
    sablonlar: [{ id: 's', ad: 'İtiş günü', hareketler: ['h'] }],
    antrenmanlar: [
      { id: 'm', ad: 'İtiş günü', baslangic: 1000, bitis: 5000, hareketler: [{ hareketId: 'h', ad: 'Bench press', tur: 'agirlikli', setler }] },
      { id: 'n', ad: 'Süren', baslangic: 9000, bitis: null, hareketler: [] },
    ],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({
    ...veriler,
    ...tamamla(veriler),
    aktiviteler: [],
    ...VUCUTSUZ,
  })
  await vt.aktiviteEkle('2026-12-27', { tur: 'dinlenme', not: '' })
  const { aktiviteler, ...digerleri } = await vt.tumVerileriGetir()
  expect(aktiviteler).toHaveLength(1)
  expect(digerleri).toEqual({ ...veriler, ...tamamla(veriler), ...VUCUTSUZ })
})

test('aynı güne birden çok aktivite girilir; düzenleme ve silme yalnızca seçileni etkiler', async () => {
  const ilk = await import('./veritabani')
  await ilk.aktiviteEkle('2026-12-27', { tur: 'kosu', sure: 1872, mesafe: 5.2, not: '' })
  await ilk.aktiviteEkle('2026-12-27', { tur: 'dinlenme', not: 'Akşam' })
  await ilk.aktiviteEkle('2026-12-26', { tur: 'ozel', ad: 'Yüzme', sure: 1800, not: '' })

  vi.resetModules()
  const vt = await import('./veritabani')
  const gun = await vt.aktiviteleriGetir('2026-12-27')
  expect(gun.map(({ tur }) => tur).sort()).toEqual(['dinlenme', 'kosu'])
  const kosu = gun.find(({ tur }) => tur === 'kosu')!
  await vt.aktiviteGuncelle({ ...kosu, not: 'Sahilde' })
  expect((await vt.aktiviteleriGetir('2026-12-27')).map(({ not }) => not).sort()).toEqual(['Akşam', 'Sahilde'])

  await vt.aktiviteSil(kosu.id)
  expect((await vt.aktiviteleriGetir('2026-12-27')).map(({ tur }) => tur)).toEqual(['dinlenme'])
  expect(await vt.aktiviteleriGetir('2026-12-26')).toHaveLength(1)
})

test('onuncu sürümdeki aktiviteler ve öbür kayıtlar aynen korunur, yeni spor eklenebilir', async () => {
  // Yeni sporlardan önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 10, {
    upgrade(db) {
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const gun = '2026-12-27'
  const aktiviteler = [
    { id: 'a', gun, eklenme: 1, tur: 'kosu', sure: 1872, mesafe: 5.2, not: 'Sahilde' },
    { id: 'b', gun, eklenme: 2, tur: 'saha', biz: 7, onlar: 5, gol: 2, asist: 1, sure: null, not: '' },
    { id: 'c', gun, eklenme: 3, tur: 'yuruyus', sure: 2700, mesafe: null, not: '' },
    { id: 'd', gun, eklenme: 4, tur: 'dinlenme', not: '' },
    { id: 'e', gun, eklenme: 5, tur: 'ozel', ad: 'Yüzme', sure: 1800, not: '' },
  ]
  const besin = { ...yulaf, ...KENDI, id: 'a', favori: true }
  for (const aktivite of aktiviteler) await eski.add('aktiviteler', aktivite)
  await eski.add('besinler', besin)
  eski.close()

  const vt = await import('./veritabani')
  const veriler = await vt.tumVerileriGetir()
  expect(veriler.aktiviteler).toEqual(aktiviteler)
  expect(veriler.besinler).toEqual([besin])
  await vt.aktiviteEkle(gun, { tur: 'yuzme', sure: 1800, olculer: { metre: 1500 }, cesit: null, not: '' })
  const sonra = await vt.aktiviteleriGetir(gun)
  expect(sonra.slice(0, 5)).toEqual(aktiviteler)
  expect(sonra[5]).toMatchObject({ tur: 'yuzme', olculer: { metre: 1500 } })
})

test('haftanın kayıtları, uçtaki günler dahil ve başka hafta karışmadan okunur', async () => {
  const vt = await import('./veritabani')
  const { ogunKaydiOlustur } = await import('./hesap')
  const kopya = { ...yulaf, degerler: yulaf.degerler! }
  const gunler = ['2026-12-27', '2026-12-28', '2027-01-03', '2027-01-04']
  for (const gun of gunler) {
    await vt.aktiviteEkle(gun, { tur: 'dinlenme', not: '' })
    await vt.ogunKaydiEkle(ogunKaydiOlustur(gun, 'ogle', 'a', kopya, { tur: 'birim', sayi: 50 }))
  }
  const beklenen = ['2026-12-28', '2027-01-03']
  const aktiviteler = await vt.aktiviteleriGetir('2026-12-28', '2027-01-03')
  expect(aktiviteler.map(({ gun }) => gun).sort()).toEqual(beklenen)
  const ogunler = await vt.ogunKayitlariniGetir('2026-12-28', '2027-01-03')
  expect(ogunler.map(({ gun }) => gun).sort()).toEqual(beklenen)
})

test('on birinci sürümdeki şablonlar ve setler korunur; tür, not ve hedef boş gelir', async () => {
  // Antrenman türlerinden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 11, {
    upgrade(db) {
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const setler = [
    { agirlik: 40, tekrar: 8, zaman: 2000 },
    { agirlik: 42.5, tekrar: 6, zaman: 3000 },
  ]
  const veriler = {
    hareketler: [{ id: 'h', ad: 'Bench press', tur: 'agirlikli' }],
    sablonlar: [
      { id: 's', ad: 'İtiş günü', hareketler: ['h'] },
      { id: 'u', ad: 'Boş kalan', hareketler: [] },
    ],
    antrenmanlar: [
      { id: 'm', ad: 'İtiş günü', baslangic: 1000, bitis: 5000, hareketler: [{ hareketId: 'h', ad: 'Bench press', tur: 'agirlikli', setler }] },
      { id: 'n', ad: 'Süren', baslangic: 9000, bitis: null, hareketler: [] },
    ],
    aktiviteler: [{ id: 'a', gun: '2026-12-27', eklenme: 1, tur: 'kosu', sure: 1872, mesafe: 5.2, not: '' }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  const bos = { besinler: [], gelenHazirBesinler: [], tarifler: [], ogunKayitlari: [], hedefler: [], ...VUCUTSUZ }
  const beklenen = { ...bos, ...veriler, ...tamamla(veriler) }
  expect(await vt.tumVerileriGetir()).toEqual(beklenen)

  // Eski antrenmana tür verilince başka hiçbir şeyi değişmez.
  await vt.antrenmanDegistir('m', (onceki) => ({ ...onceki, tur: 'itis' }))
  const { antrenmanlar } = await vt.tumVerileriGetir()
  expect(antrenmanlar).toEqual([{ ...beklenen.antrenmanlar[0], tur: 'itis' }, beklenen.antrenmanlar[1]])
})

test('on ikinci sürümdeki bütün kayıtlar aynen korunur, vücut ölçüsü eklenebilir', async () => {
  // Vücut ölçülerinden önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 12, {
    upgrade(db) {
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const set = { agirlik: 40, tekrar: 8, zaman: 2000 }
  const hareket = { hareketId: 'h', ad: 'Bench press', tur: 'agirlikli', hedef: '3 × 10', setler: [set] }
  const veriler = {
    besinler: [{ ...yulaf, ...KENDI, id: 'a', favori: true }],
    gelenHazirBesinler: [{ kaynakId: 'sablon:full body 1' }],
    tarifler: [],
    ogunKayitlari: [],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
    hareketler: [{ id: 'h', ad: 'Bench press', tur: 'agirlikli' }],
    sablonlar: [{ id: 's', ad: 'Ev', tur: 'itis', not: 'Isınma', hedefler: { h: '3 × 10' }, hareketler: ['h'] }],
    antrenmanlar: [
      { id: 'm', ad: 'Ev', tur: 'itis', not: '', baslangic: 1000, bitis: 5000, hareketler: [hareket] },
    ],
    aktiviteler: [{ id: 'a', gun: '2026-12-27', eklenme: 1, tur: 'dinlenme', not: '' }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  const antrenmanlar = veriler.antrenmanlar.map((kayit) => ({ ...kayit, gun: '1970-01-01' }))
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, ...VUCUTSUZ, antrenmanlar })
  const olcu = { gun: '2026-12-27', kilo: 70, bel: null }
  await vt.vucutOlcusuKaydet(olcu)
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, ...VUCUTSUZ, antrenmanlar, vucutOlculeri: [olcu] })
})

test('günde tek ölçü kalır; günü değişen ölçü taşınır, silme yalnızca seçileni etkiler', async () => {
  const vt = await import('./veritabani')
  await vt.vucutOlcusuKaydet({ gun: '2026-12-31', kilo: 70, bel: 80 })
  await vt.vucutOlcusuKaydet({ gun: '2027-01-02', kilo: 69.5, bel: null })
  await vt.vucutOlcusuKaydet({ gun: '2026-12-31', kilo: 70.4, bel: null })
  expect(await vt.vucutOlculeriniGetir()).toEqual([
    { gun: '2027-01-02', kilo: 69.5, bel: null },
    { gun: '2026-12-31', kilo: 70.4, bel: null },
  ])
  await vt.vucutOlcusuKaydet({ gun: '2027-01-01', kilo: 69.5, bel: 79 }, '2027-01-02')
  expect((await vt.vucutOlculeriniGetir()).map(({ gun }) => gun)).toEqual(['2027-01-01', '2026-12-31'])
  await vt.vucutOlcusuSil('2027-01-01')
  expect(await vt.vucutOlculeriniGetir()).toEqual([{ gun: '2026-12-31', kilo: 70.4, bel: null }])
})

test('boy ve hedef kilo tek kayıttır, yenisi öncekinin yerine geçer', async () => {
  const vt = await import('./veritabani')
  expect(await vt.vucutBilgisiniGetir()).toBeUndefined()
  await vt.vucutBilgisiKaydet({ boy: 170, hedefKilo: 65 })
  await vt.vucutBilgisiKaydet({ boy: 170, hedefKilo: null })
  expect(await vt.vucutBilgisiniGetir()).toEqual({ kimlik: 'ben', boy: 170, hedefKilo: null })
  expect((await vt.tumVerileriGetir()).vucutBilgileri).toHaveLength(1)
})

test('on üçüncü sürümdeki vücut ölçüleri ve öbür kayıtlar aynen korunur, su eklenebilir', async () => {
  // Su kayıtlarından önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 13, {
    upgrade(db) {
      db.createObjectStore('hedefler', { keyPath: 'baslangic' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      db.createObjectStore('vucutOlculeri', { keyPath: 'gun' })
      db.createObjectStore('vucutBilgileri', { keyPath: 'kimlik' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const veriler = {
    besinler: [{ ...yulaf, ...KENDI, id: 'a', favori: true }],
    gelenHazirBesinler: [{ kaynakId: 'sablon:full body 1 (ev)' }],
    tarifler: [],
    ogunKayitlari: [],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
    hareketler: [{ id: 'h', ad: 'Şınav', tur: 'vucut' }],
    sablonlar: [{ id: 's', ad: 'Ev', tur: null, not: '', hedefler: { h: '3 × 10' }, hareketler: ['h'] }],
    antrenmanlar: [],
    aktiviteler: [{ id: 'a', gun: '2026-12-27', eklenme: 1, tur: 'dinlenme', not: '' }],
    vucutOlculeri: [{ gun: '2026-12-27', kilo: 70.4, bel: null }],
    vucutBilgileri: [{ kimlik: 'ben', boy: 170, hedefKilo: 65 }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, ...SUSUZ })
  await vt.suEkle('2026-12-27', 200)
  const { suKayitlari, ...digerleri } = await vt.tumVerileriGetir()
  expect(suKayitlari).toMatchObject([{ gun: '2026-12-27', ml: 200 }])
  expect(digerleri).toEqual({ ...veriler, suHedefleri: [], ...HEDEFSIZ })
})

test('su yalnızca kendi gününde görünür, art arda eklenen kaybolmaz, silme birini siler', async () => {
  const vt = await import('./veritabani')
  await Promise.all([200, 200, 330].map((ml) => vt.suEkle('2026-12-27', ml)))
  await vt.suEkle('2026-12-26', 500)
  const kayitlar = await vt.suKayitlariniGetir('2026-12-27')
  expect(kayitlar.map(({ ml }) => ml).sort()).toEqual([200, 200, 330])
  await vt.suSil(kayitlar.find(({ ml }) => ml === 200)!.id)
  expect((await vt.suKayitlariniGetir('2026-12-27')).map(({ ml }) => ml).sort()).toEqual([200, 330])
  expect(await vt.suKayitlariniGetir('2026-12-26')).toHaveLength(1)
})

test('su hedefi değişince geçmiş günler eski hedefiyle kalır', async () => {
  const vt = await import('./veritabani')
  await vt.suHedefiKaydet({ baslangic: '2026-12-20', ml: 1500 })
  await vt.suHedefiKaydet({ baslangic: '2026-12-27', ml: 1800 })
  await vt.suHedefiKaydet({ baslangic: '2026-12-27', ml: 1700 })
  expect(await vt.suHedefiGetir('2026-12-19')).toBeNull()
  expect((await vt.suHedefiGetir('2026-12-26'))!.ml).toBe(1500)
  expect((await vt.suHedefiGetir('2027-01-05'))!.ml).toBe(1700)
})

test('on dördüncü sürümdeki su kayıtları ve öbür kayıtlar aynen korunur, hedef eklenebilir', async () => {
  // Üç hedeften önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 14, {
    upgrade(db) {
      for (const ad of ['hedefler', 'suHedefleri']) db.createObjectStore(ad, { keyPath: 'baslangic' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      db.createObjectStore('vucutOlculeri', { keyPath: 'gun' })
      db.createObjectStore('vucutBilgileri', { keyPath: 'kimlik' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler', 'suKayitlari']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const veriler = {
    besinler: [{ ...yulaf, ...KENDI, id: 'a', favori: true }],
    gelenHazirBesinler: [{ kaynakId: 'sablon:full body 1 (ev)' }],
    tarifler: [],
    ogunKayitlari: [],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
    hareketler: [{ id: 'h', ad: 'Şınav', tur: 'vucut' }],
    sablonlar: [{ id: 's', ad: 'Ev', tur: null, not: '', hedefler: { h: '3 × 10' }, hareketler: ['h'] }],
    antrenmanlar: [],
    aktiviteler: [{ id: 'a', gun: '2026-12-27', eklenme: 1, tur: 'dinlenme', not: '' }],
    vucutOlculeri: [{ gun: '2026-12-27', kilo: 70.4, bel: null }],
    vucutBilgileri: [{ kimlik: 'ben', boy: 170, hedefKilo: 65 }],
    suKayitlari: [{ id: 'su', gun: '2026-12-27', ml: 330, eklenme: 5 }],
    suHedefleri: [{ baslangic: '2026-12-27', ml: 1500 }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, ...HEDEFSIZ })
  await vt.gunHedefiniDegistir('2026-12-27', { metin: '5 km koşu' })
  const gunHedefleri = [{ gun: '2026-12-27', adimYapildi: false, metin: '5 km koşu', yapildi: false, ...ELLE }]
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, ...HEDEFSIZ, gunHedefleri })
})

test('işaretler birbirini bozmaz; hedef değişince yalnızca onun işareti kalkar', async () => {
  const vt = await import('./veritabani')
  const gun = '2026-12-27'
  await vt.gunHedefiniDegistir(gun, { metin: '5 km koşu' })
  await Promise.all([
    vt.gunHedefiniDegistir(gun, { adimYapildi: true }),
    vt.gunHedefiniDegistir(gun, { yapildi: true }),
  ])
  expect(await vt.gunHedefiGetir(gun)).toEqual({ gun, adimYapildi: true, metin: '5 km koşu', yapildi: true, ...ELLE })
  await vt.gunHedefiniDegistir(gun, { metin: '5 km koşu' })
  expect((await vt.gunHedefiGetir(gun))!.yapildi).toBe(true)
  await vt.gunHedefiniDegistir(gun, { metin: 'Yüzme' })
  expect(await vt.gunHedefiGetir(gun)).toEqual({ gun, adimYapildi: true, metin: 'Yüzme', yapildi: false, ...ELLE })
  await vt.gunHedefiniDegistir(gun, { metin: '', adimYapildi: false })
  expect(await vt.gunHedefiGetir(gun)).toBeNull()
})

test('bir günün hedefi öbür günlere, yeni adım hedefi geçmişe dokunmaz', async () => {
  const vt = await import('./veritabani')
  await vt.gunHedefiniDegistir('2026-12-26', { metin: 'Yüzme', yapildi: true })
  await vt.gunHedefiniDegistir('2026-12-26', { yapildi: true })
  await vt.gunHedefiniDegistir('2026-12-27', { metin: 'Koşu' })
  expect((await vt.gunHedefiGetir('2026-12-26'))!).toMatchObject({ metin: 'Yüzme', yapildi: true })
  // Plan her hafta yeniden seçilir; hiçbir gün kendiliğinden dolmaz.
  expect(await vt.gunHedefiGetir('2027-01-03')).toBeNull()

  await vt.adimHedefiKaydet({ baslangic: '2026-12-20', adim: 6500 })
  await vt.adimHedefiKaydet({ baslangic: '2026-12-27', adim: 7000 })
  expect(await vt.adimHedefiGetir('2026-12-19')).toBeNull()
  expect((await vt.adimHedefiGetir('2026-12-26'))!.adim).toBe(6500)
  expect((await vt.adimHedefiGetir('2027-01-03'))!.adim).toBe(7000)
})

test('on beşinci sürümdeki hedefler ve öbür kayıtlar aynen korunur, haftalık hedef eklenebilir', async () => {
  // Haftalık hedeften önce yayınlanan sürümün veritabanı birebir böyleydi.
  const eski = await openDB('fittingo', 15, {
    upgrade(db) {
      for (const ad of ['hedefler', 'suHedefleri', 'adimHedefleri']) {
        db.createObjectStore(ad, { keyPath: 'baslangic' })
      }
      for (const ad of ['vucutOlculeri', 'gunHedefleri']) db.createObjectStore(ad, { keyPath: 'gun' })
      db.createObjectStore('gelenHazirBesinler', { keyPath: 'kaynakId' })
      db.createObjectStore('vucutBilgileri', { keyPath: 'kimlik' })
      for (const ad of ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar']) {
        db.createObjectStore(ad, { keyPath: 'id' })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler', 'suKayitlari']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const veriler = {
    besinler: [{ ...yulaf, ...KENDI, id: 'a', favori: true }],
    gelenHazirBesinler: [{ kaynakId: 'sablon:full body 1 (ev)' }],
    tarifler: [],
    ogunKayitlari: [],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
    hareketler: [{ id: 'h', ad: 'Şınav', tur: 'vucut' }],
    sablonlar: [{ id: 's', ad: 'Ev', tur: null, not: '', hedefler: { h: '3 × 10' }, hareketler: ['h'] }],
    antrenmanlar: [],
    aktiviteler: [{ id: 'a', gun: '2026-12-27', eklenme: 1, tur: 'dinlenme', not: '' }],
    vucutOlculeri: [{ gun: '2026-12-27', kilo: 70.4, bel: null }],
    vucutBilgileri: [{ kimlik: 'ben', boy: 170, hedefKilo: 65 }],
    suKayitlari: [{ id: 'su', gun: '2026-12-27', ml: 330, eklenme: 5 }],
    suHedefleri: [{ baslangic: '2026-12-27', ml: 1500 }],
    adimHedefleri: [{ baslangic: '2026-12-27', adim: 6500 }],
    gunHedefleri: [{ gun: '2026-12-27', adimYapildi: true, metin: '5 km koşu', yapildi: true }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const gunHedefleri = veriler.gunHedefleri.map((kayit) => ({ ...kayit, ...ELLE }))
  const vt = await import('./veritabani')
  expect(await vt.tumVerileriGetir()).toEqual({ ...veriler, gunHedefleri, ...HAFTASIZ })
  await vt.haftaHedefiEkle('2026-12-21', 'Antrenman', 3)
  const { haftaHedefleri, ...digerleri } = await vt.tumVerileriGetir()
  expect(haftaHedefleri).toMatchObject([{ hafta: '2026-12-21', ad: 'Antrenman', kez: 3, isaretler: [] }])
  expect(digerleri).toEqual({ ...veriler, gunHedefleri })
})

test('haftalık işaretler art arda dokununca kaybolmaz, son konan geri alınır', async () => {
  const vt = await import('./veritabani')
  await vt.haftaHedefiEkle('2026-12-21', 'Antrenman', 3)
  await vt.haftaHedefiEkle('2026-12-28', 'Antrenman', 2)
  const [bu, gelecek] = (await vt.haftaHedefleriniGetir()).sort((a, b) => a.hafta.localeCompare(b.hafta))
  await Promise.all(['2026-12-22', '2026-12-22', '2026-12-24'].map((g) => vt.haftaHedefiniIsaretle(bu!.id, g)))
  await vt.haftaIsaretiniGeriAl(bu!.id)
  await vt.haftaIsaretiniGeriAl(gelecek!.id)
  await vt.haftaHedefiniDuzelt(bu!.id, 'Spor', 4)
  const oku = async (id: string) => (await vt.haftaHedefleriniGetir()).find((h) => h.id === id)
  expect(await oku(bu!.id)).toMatchObject({ ad: 'Spor', kez: 4, isaretler: ['2026-12-22', '2026-12-22'] })
  expect(await oku(gelecek!.id)).toEqual(gelecek)
  await vt.haftaHedefiSil(bu!.id)
  expect(await vt.haftaHedefleriniGetir()).toEqual([gelecek])
})

test('on altıncı sürümdeki antrenmanlar takvimde göründükleri günde kalır, başka hiçbir şey değişmez', async () => {
  const TABLOLAR = {
    baslangic: ['hedefler', 'suHedefleri', 'adimHedefleri'],
    gun: ['vucutOlculeri', 'gunHedefleri'],
    kaynakId: ['gelenHazirBesinler'],
    kimlik: ['vucutBilgileri'],
    id: ['besinler', 'tarifler', 'hareketler', 'sablonlar', 'antrenmanlar', 'haftaHedefleri'],
  }
  const eski = await openDB('fittingo', 16, {
    upgrade(db) {
      for (const [keyPath, adlar] of Object.entries(TABLOLAR)) {
        for (const ad of adlar) db.createObjectStore(ad, { keyPath })
      }
      for (const ad of ['ogunKayitlari', 'aktiviteler', 'suKayitlari']) {
        db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
      }
    },
  })
  const antrenman = (id: string, an: Date, bitti: boolean) => ({
    id,
    ad: 'Ev',
    tur: null,
    not: '',
    baslangic: an.getTime(),
    bitis: bitti ? an.getTime() + 1000 : null,
    hareketler: [{ hareketId: 'h', ad: 'Şınav', tur: 'vucut', hedef: '', setler: [{ agirlik: null, tekrar: 9, zaman: an.getTime() }] }],
  })
  const degerler = { kalori: 370, protein: 13, karbonhidrat: 59, yag: 7 }
  // Saatleri gece yarısından sonra, günleri takvim günü: hiçbiri kaymamalı.
  const gece = new Date(2026, 11, 26, 0, 30).getTime()
  const veriler = {
    besinler: [{ ...yulaf, ...KENDI, id: 'a', favori: true }],
    gelenHazirBesinler: [],
    tarifler: [],
    ogunKayitlari: [{ id: 'o', gun: '2026-12-26', ogun: 'ara', besinId: 'a', eklenme: gece, kopya: { ad: 'Yulaf', birim: 'g', degerler, porsiyon: null }, miktar: { tur: 'birim', sayi: 100 }, toplam: degerler }],
    hedefler: [{ baslangic: '2026-12-24', ...degerler }],
    hareketler: [{ id: 'h', ad: 'Şınav', tur: 'vucut' }],
    sablonlar: [],
    antrenmanlar: [
      antrenman('1', new Date(2026, 11, 24, 18, 0), true),
      antrenman('2', new Date(2026, 11, 26, 0, 30), true),
      antrenman('3', new Date(2026, 11, 27, 3, 59), false),
    ],
    aktiviteler: [{ id: 'k', gun: '2026-12-26', eklenme: gece, tur: 'dinlenme', not: '' }],
    vucutOlculeri: [{ gun: '2026-12-26', kilo: 70.4, bel: null }],
    vucutBilgileri: [{ kimlik: 'ben', boy: 170, hedefKilo: 65 }],
    suKayitlari: [{ id: 's', gun: '2026-12-26', ml: 200, eklenme: gece }],
    suHedefleri: [{ baslangic: '2026-12-26', ml: 1500 }],
    adimHedefleri: [{ baslangic: '2026-12-26', adim: 6500 }],
    gunHedefleri: [{ gun: '2026-12-26', adimYapildi: true, metin: 'Koşu', yapildi: true }],
    haftaHedefleri: [{ id: 'w', hafta: '2026-12-21', ad: 'Antrenman', kez: 3, isaretler: ['2026-12-26'], eklenme: gece }],
  }
  for (const [tablo, kayitlar] of Object.entries(veriler)) {
    for (const kayit of kayitlar) await eski.add(tablo, kayit)
  }
  eski.close()

  const vt = await import('./veritabani')
  const gunler = ['2026-12-24', '2026-12-26', '2026-12-27']
  expect(await vt.tumVerileriGetir()).toEqual({
    ...veriler,
    antrenmanlar: veriler.antrenmanlar.map((kayit, i) => ({ ...kayit, gun: gunler[i] })),
    gunHedefleri: veriler.gunHedefleri.map((kayit) => ({ ...kayit, ...ELLE })),
  })
})

test('gece yarısından sonra başlatılan antrenman önceki güne yazılır, saati aynı kalır', async () => {
  const vt = await import('./veritabani')
  const an = new Date(2027, 0, 1, 0, 30)
  vi.useFakeTimers({ now: an, toFake: ['Date'] })
  try {
    expect(await vt.antrenmanBaslat('Ev', [])).toMatchObject({ gun: '2026-12-31', baslangic: an.getTime() })
  } finally {
    vi.useRealTimers()
  }
})

test('öğünler birlikte ve sırasıyla eklenir, geri alma yalnızca onları siler; hatada hiçbiri kalmaz', async () => {
  const vt = await import('./veritabani')
  const { kalori, protein, karbonhidrat, yag } = yulaf.degerler!
  const degerler = { kalori, protein, karbonhidrat, yag }
  const veri = (ad: string) => ({
    gun: '2026-12-27',
    ogun: 'kahvalti' as const,
    besinId: ad,
    kopya: { ad, birim: 'g' as const, degerler, porsiyon: null },
    miktar: { tur: 'birim' as const, sayi: 100 },
    toplam: degerler,
  })
  const adlar = async () => (await vt.ogunKayitlariniGetir('2026-12-27')).map(({ besinId }) => besinId)
  await vt.ogunKaydiEkle(veri('Önceki'))
  await new Promise((bitti) => setTimeout(bitti, 5))
  const idler = await vt.ogunKayitlariniEkle(['C', 'A', 'B'].map(veri))
  expect(await adlar()).toEqual(['Önceki', 'C', 'A', 'B'])
  await vt.ogunKayitlariniSil(idler)
  expect(await adlar()).toEqual(['Önceki'])
  // Saklanamayan kayıt işlemin tamamını iptal eder.
  const bozuk = { ...veri('Bozuk'), miktar: (() => {}) as never }
  await expect(vt.ogunKayitlariniEkle([veri('D'), bozuk])).rejects.toThrow()
  expect(await adlar()).toEqual(['Önceki'])
})

test('on yedinci sürümdeki hedefler ve işaretler aynen korunur, eski "Kalori açığı" elle işaretli kalır', async () => {
  const eski = await openDB('fittingo', 17, {
    upgrade(db) {
      db.createObjectStore('gunHedefleri', { keyPath: 'gun' })
      for (const ad of ['hedefler', 'suHedefleri', 'adimHedefleri']) db.createObjectStore(ad, { keyPath: 'baslangic' })
      for (const ad of ['ogunKayitlari', 'suKayitlari']) db.createObjectStore(ad, { keyPath: 'id' }).createIndex('gun', 'gun')
    },
  })
  const hedefler = [
    { gun: '2026-12-24', adimYapildi: true, metin: 'Kalori açığı', yapildi: true },
    { gun: '2026-12-25', adimYapildi: false, metin: 'Koşu', yapildi: false },
    { gun: '2026-12-26', adimYapildi: true, metin: '', yapildi: false },
  ]
  for (const hedef of hedefler) await eski.add('gunHedefleri', hedef)
  eski.close()
  const vt = await import('./veritabani')
  expect(await vt.gunHedefleriniGetir()).toEqual(hedefler.map((hedef) => ({ ...hedef, ...ELLE })))
  expect((await vt.seriKayitlariniGetir()).gunHedefleri).toHaveLength(3)
})

test('kalori açığı elle işaretlenemez; hedef değişince öğünler tamam işareti kalkar', async () => {
  const vt = await import('./veritabani')
  const gun = '2026-12-27'
  const oku = () => vt.gunHedefiGetir(gun)
  await vt.gunHedefiniDegistir(gun, { metin: 'Kalori açığı' })
  await vt.gunHedefiniDegistir(gun, { yapildi: true, ogunlerTamam: true, adimYapildi: true })
  expect(await oku()).toEqual({ gun, adimYapildi: true, metin: 'Kalori açığı', yapildi: false, kaloriAcigi: true, ogunlerTamam: true })
  await vt.gunHedefiniDegistir(gun, { metin: 'Kalori açığı' })
  expect((await oku())!.ogunlerTamam).toBe(true)
  await vt.gunHedefiniDegistir(gun, { metin: 'Koşu' })
  expect(await oku()).toMatchObject({ yapildi: false, adimYapildi: true, ...ELLE })
  await vt.gunHedefiniDegistir(gun, { ogunlerTamam: true })
  expect((await oku())!.ogunlerTamam).toBe(false)
})

test('seri yalnızca öğünleri tamam denen günlerin öğünlerini okur', async () => {
  const vt = await import('./veritabani')
  const { kalori, protein, karbonhidrat, yag } = yulaf.degerler!
  const degerler = { kalori, protein, karbonhidrat, yag }
  for (const gun of ['2026-12-26', '2026-12-27']) {
    await vt.gunHedefiniDegistir(gun, { metin: 'Kalori açığı' })
    await vt.ogunKaydiEkle({ gun, ogun: 'ara', besinId: 'a', kopya: { ad: 'a', birim: 'g', degerler, porsiyon: null }, miktar: { tur: 'birim', sayi: 100 }, toplam: degerler })
  }
  await vt.gunHedefiniDegistir('2026-12-26', { ogunlerTamam: true })
  expect((await vt.seriKayitlariniGetir()).ogunKayitlari.map(({ gun }) => gun)).toEqual(['2026-12-26'])
})
