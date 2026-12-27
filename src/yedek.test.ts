import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import type { TumVeriler } from './veritabani'

const degerler = { kalori: 370.5, protein: 13.5, karbonhidrat: 59, yag: 7 }
const yulaf = { ad: 'Yulaf ığüşöç', birim: 'g' as const, degerler, porsiyon: { ad: 'kase', miktar: 40 } }
const KENDI = { kaynakId: null, kategori: null, tahmini: false, duzeltildi: false }
const tarifKopyasi = { ad: 'Lapa', porsiyonDegerleri: degerler, porsiyonAgirligi: null }

function ornek(): TumVeriler {
  return structuredClone({
    besinler: [
      { ...yulaf, ...KENDI, id: 'a', favori: true },
      { id: 'b', ad: 'tavuk', birim: 'g', degerler: null, porsiyon: null, favori: false, ...KENDI },
      {
        ...yulaf,
        id: 'c',
        ad: 'Hazır çorba',
        favori: false,
        kaynakId: 'yemek:corba',
        kategori: 'Türk yemekleri',
        tahmini: true,
        duzeltildi: true,
      },
    ],
    gelenHazirBesinler: [{ kaynakId: 'usda:1' }, { kaynakId: 'yemek:corba' }],
    tarifler: [
      {
        id: 't',
        ad: 'Lapa',
        malzemeler: [{ besinId: 'a', kopya: yulaf, miktar: { tur: 'porsiyon', sayi: 2 } }],
        porsiyonSayisi: 2.5,
        pismisAgirlik: 400,
        favori: true,
      },
    ],
    ogunKayitlari: [
      {
        id: 'k',
        eklenme: 1,
        gun: '2026-12-24',
        ogun: 'kahvalti',
        besinId: 'silinmis-besin',
        kopya: yulaf,
        miktar: { tur: 'porsiyon', sayi: 1.5 },
        toplam: degerler,
      },
      {
        id: 'l',
        eklenme: 2,
        gun: '2026-12-24',
        ogun: 'ara',
        besinId: 't',
        kopya: tarifKopyasi,
        miktar: { tur: 'porsiyon', sayi: 1 },
        toplam: degerler,
      },
    ],
    hareketler: [
      { id: 'h1', ad: 'Bench press', tur: 'agirlikli' },
      { id: 'h2', ad: 'Şınav', tur: 'vucut' },
    ],
    sablonlar: [
      {
        id: 's1',
        ad: 'İtiş günü',
        tur: 'itis',
        not: 'Isınma: 5 dk',
        hedefler: { h1: '3 × 10' },
        hareketler: ['h2', 'h1'],
      },
      { id: 's2', ad: 'Boş kalan', tur: null, not: '', hedefler: {} as Record<string, string>, hareketler: [] },
    ],
    antrenmanlar: [
      {
        id: 'a1',
        ad: 'İtiş günü',
        tur: 'itis',
        not: 'Isınma: 5 dk',
        gun: '1970-01-01',
        baslangic: 1000,
        bitis: 5000,
        hareketler: [
          {
            hareketId: 'silinmis-hareket',
            ad: 'Eski adıyla press',
            tur: 'agirlikli',
            hedef: '3 × 10',
            setler: [{ agirlik: 22.5, tekrar: 8, zaman: 2000 }],
          },
          {
            hareketId: 'h2',
            ad: 'Şınav',
            tur: 'vucut',
            hedef: '',
            setler: [{ agirlik: null, tekrar: 12, zaman: 3000 }],
          },
        ],
      },
      { id: 'a2', ad: 'Süren', tur: null, not: '', gun: '1970-01-01', baslangic: 9000, bitis: null, hareketler: [] },
    ],
    aktiviteler: [
      { id: 'k1', gun: '2026-12-24', eklenme: 1, tur: 'kosu', sure: 1872, mesafe: 5.2, not: 'Sahilde' },
      {
        id: 'k2',
        gun: '2026-12-24',
        eklenme: 2,
        tur: 'saha',
        biz: 7,
        onlar: 5,
        gol: 2,
        asist: 1,
        sure: null,
        not: '',
      },
      { id: 'k3', gun: '2026-12-25', eklenme: 3, tur: 'yuruyus', sure: 2700, mesafe: null, not: '' },
      { id: 'k4', gun: '2026-12-26', eklenme: 4, tur: 'dinlenme', not: '' },
      { id: 'k5', gun: '2026-12-27', eklenme: 5, tur: 'ozel', ad: 'Yüzme', sure: 1800, not: '' },
      {
        id: 'k6',
        gun: '2026-12-27',
        eklenme: 6,
        tur: 'bisiklet',
        sure: 3600,
        olculer: { km: 24.5, tirmanis: 350 },
        cesit: 'Yol',
        not: '',
      },
      {
        id: 'k7',
        gun: '2026-12-27',
        eklenme: 7,
        tur: 'basketbol',
        sure: null,
        olculer: { biz: 78, onlar: 65, sayi: 14 },
        cesit: null,
        not: '',
      },
    ],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
    vucutOlculeri: [
      { gun: '2026-12-20', kilo: 70.5, bel: null },
      { gun: '2026-12-24', kilo: 70, bel: 80.5 },
    ],
    vucutBilgileri: [{ kimlik: 'ben', boy: 170, hedefKilo: null }],
    suKayitlari: [
      { id: 'su1', gun: '2026-12-24', ml: 200, eklenme: 1 },
      { id: 'su2', gun: '2026-12-24', ml: 330, eklenme: 2 },
    ],
    suHedefleri: [{ baslangic: '2026-12-20', ml: 1500 }],
    adimHedefleri: [{ baslangic: '2026-12-20', adim: 6500 }],
    gunHedefleri: [
      { gun: '2026-12-24', adimYapildi: true, metin: '5 km koşu', yapildi: true, kaloriAcigi: false, ogunlerTamam: false },
      { gun: '2026-12-25', adimYapildi: true, metin: '', yapildi: false, kaloriAcigi: false, ogunlerTamam: false },
      { gun: '2026-12-26', adimYapildi: false, metin: 'Kalori açığı', yapildi: false, kaloriAcigi: true, ogunlerTamam: true },
    ],
    haftaHedefleri: [
      { id: 'hh', hafta: '2026-12-21', ad: 'Antrenman', kez: 3, isaretler: ['2026-12-22', '2026-12-24'], eklenme: 7 },
    ],
  } satisfies TumVeriler)
}

const simdi = new Date(2026, 11, 24, 9, 30)

// Her test boş bir telefonda, uygulama yeni açılmış gibi başlar.
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory()
  vi.resetModules()
})

async function yukle() {
  return { vt: await import('./veritabani'), y: await import('./yedek') }
}

/** Örnek yedeği değiştirip okur; hata yazısını döndürür. */
async function hataVer(degistir: (yedek: any) => void) {
  const { y } = await yukle()
  const yedek = JSON.parse(y.yedekOlustur(ornek(), simdi).icerik)
  degistir(yedek)
  const sonuc = y.yedegiOku(JSON.stringify(yedek))
  return 'hata' in sonuc ? sonuc.hata : undefined
}

test('yedek, boş uygulamaya yüklenince bütün kayıtlar birebir döner', async () => {
  const eski = await yukle()
  await eski.vt.verileriDegistir(ornek())
  const { ad, icerik } = eski.y.yedekOlustur(await eski.vt.tumVerileriGetir(), simdi)
  expect(ad).toBe('fittingo-yedek-2026-12-24.json')

  globalThis.indexedDB = new IDBFactory()
  vi.resetModules()
  const yeni = await yukle()
  const bos = {
    besinler: [],
    gelenHazirBesinler: [],
    tarifler: [],
    ogunKayitlari: [],
    hareketler: [],
    sablonlar: [],
    antrenmanlar: [],
    aktiviteler: [],
    hedefler: [],
    vucutOlculeri: [],
    vucutBilgileri: [],
    suKayitlari: [],
    suHedefleri: [],
    adimHedefleri: [],
    gunHedefleri: [],
    haftaHedefleri: [],
  }
  expect(await yeni.vt.tumVerileriGetir()).toEqual(bos)
  const sonuc = yeni.y.yedegiOku(icerik)
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await yeni.vt.verileriDegistir(sonuc.yedek.veriler)
  expect(await yeni.vt.tumVerileriGetir()).toEqual(ornek())
  expect((await yeni.vt.ogunKayitlariniGetir('2026-12-24'))[0]!.kopya).toEqual(yulaf)
})

test('yedek mevcut verilerle birleşmez, yerine geçer', async () => {
  const { vt } = await yukle()
  await vt.besinEkle({ ...yulaf, ad: 'Yedekte olmayan' })
  await vt.hedefKaydet({ ...ornek().hedefler[0]!, baslangic: '2026-12-30' })
  await vt.verileriDegistir(ornek())
  expect(await vt.tumVerileriGetir()).toEqual(ornek())
})

test('yükleme yarıda hata verirse eski veri aynen kalır', async () => {
  const { vt } = await yukle()
  await vt.verileriDegistir(ornek())
  const bozuk = ornek()
  bozuk.besinler = [{ ...yulaf, ...KENDI, id: 'yeni', favori: false }]
  // Aynı başlangıç günü iki kez: hata, diğer tablolar yazıldıktan sonra çıkar.
  bozuk.hedefler.push(bozuk.hedefler[0]!)
  await expect(vt.verileriDegistir(bozuk)).rejects.toThrow()
  expect(await vt.tumVerileriGetir()).toEqual(ornek())
})

test('bozuk, yarım ve yabancı dosyalar reddedilir', async () => {
  const { y } = await yukle()
  const { icerik } = y.yedekOlustur(ornek(), simdi)
  for (const yazi of ['', 'merhaba', icerik.slice(0, -20), '[]', 'null', '{"ad":"başka uygulama"}']) {
    expect(y.yedegiOku(yazi)).toHaveProperty('hata')
  }
  expect(y.yedegiOku('\uFEFF' + icerik)).toHaveProperty('yedek')
})

test('daha yeni sürümün yedeği güncelleme uyarısı verir', async () => {
  expect(await hataVer((d) => (d.surum = 999))).toContain('güncelle')
})

test('tek hatalı kayıt bile yedeğin tamamını reddettirir', async () => {
  expect(await hataVer(() => {})).toBeUndefined()
  const bozmalar: ((d: any) => void)[] = [
    (d) => delete d.surum,
    (d) => (d.tarih = 'dün'),
    (d) => delete d.veriler.hedefler,
    (d) => (d.veriler.besinler = {}),
    (d) => (d.veriler.besinler[0].degerler.kalori = '370'),
    (d) => (d.veriler.besinler[0].degerler.yag = -1),
    (d) => (d.veriler.besinler[0].birim = 'kg'),
    (d) => (d.veriler.besinler[0].porsiyon.miktar = 0),
    (d) => (d.veriler.besinler[1].id = 'a'),
    (d) => delete d.veriler.besinler[0].favori,
    (d) => delete d.veriler.besinler[0].kaynakId,
    (d) => (d.veriler.besinler[0].kategori = 3),
    (d) => (d.veriler.besinler[0].tahmini = 'evet'),
    (d) => delete d.veriler.besinler[0].duzeltildi,
    (d) => delete d.veriler.gelenHazirBesinler,
    (d) => (d.veriler.gelenHazirBesinler[1].kaynakId = 'usda:1'),
    (d) => (d.veriler.ogunKayitlari[0].gun = '2026-02-30'),
    (d) => (d.veriler.ogunKayitlari[0].ogun = 'brunch'),
    (d) => (d.veriler.ogunKayitlari[0].kopya.degerler = null),
    (d) => (d.veriler.ogunKayitlari[0].kopya.porsiyon = null),
    (d) => delete d.veriler.ogunKayitlari[0].toplam,
    (d) => (d.veriler.hedefler[0].baslangic = 'bugün'),
    (d) => delete d.veriler.tarifler,
    (d) => (d.veriler.tarifler[0].malzemeler = []),
    (d) => (d.veriler.tarifler[0].porsiyonSayisi = 0),
    (d) => (d.veriler.tarifler[0].pismisAgirlik = '400'),
    (d) => (d.veriler.tarifler[0].malzemeler[0].kopya.porsiyon = null),
    (d) => delete d.veriler.tarifler[0].malzemeler[0].kopya.degerler,
    // Ağırlığı bilinmeyen tarif gramla yenmiş olamaz.
    (d) => (d.veriler.ogunKayitlari[1].miktar.tur = 'birim'),
    (d) => (d.veriler.ogunKayitlari[1].kopya.porsiyonAgirligi = 0),
    (d) => delete d.veriler.hareketler,
    (d) => delete d.veriler.sablonlar,
    (d) => (d.veriler.hareketler[0].tur = 'kardiyo'),
    (d) => (d.veriler.hareketler[0].ad = ''),
    // Şablondaki hareket yedekte yok.
    (d) => d.veriler.hareketler.pop(),
    (d) => (d.veriler.sablonlar[0].hareketler = ['h1', 'h1']),
    (d) => (d.veriler.sablonlar[0].tur = 'yuzme'),
    (d) => (d.veriler.sablonlar[0].hedefler = { yok: '3 × 10' }),
    (d) => delete d.veriler.sablonlar[0].not,
    (d) => (d.veriler.antrenmanlar[0].tur = 'toString'),
    (d) => delete d.veriler.antrenmanlar[0].hareketler[0].hedef,
    (d) => delete d.veriler.antrenmanlar,
    (d) => (d.veriler.antrenmanlar[0].bitis = 999),
    // İki antrenman aynı anda süremez.
    (d) => (d.veriler.antrenmanlar[0].bitis = null),
    (d) => (d.veriler.antrenmanlar[0].hareketler[0].setler[0].agirlik = null),
    (d) => (d.veriler.antrenmanlar[0].hareketler[0].setler[0].tekrar = 7.5),
    (d) => (d.veriler.antrenmanlar[0].hareketler[1].setler[0].agirlik = 10),
    (d) => (d.veriler.antrenmanlar[0].hareketler[1].hareketId = 'silinmis-hareket'),
    (d) => delete d.veriler.aktiviteler,
    (d) => (d.veriler.aktiviteler[0].tur = 'tenis'),
    (d) => (d.veriler.aktiviteler[0].gun = '2026-02-30'),
    (d) => (d.veriler.aktiviteler[0].mesafe = null),
    (d) => (d.veriler.aktiviteler[0].sure = 0),
    (d) => delete d.veriler.aktiviteler[0].not,
    (d) => (d.veriler.aktiviteler[1].gol = 1.5),
    (d) => (d.veriler.aktiviteler[1].biz = -1),
    (d) => (d.veriler.aktiviteler[4].ad = ''),
    (d) => (d.veriler.aktiviteler[1].id = 'k1'),
    (d) => (d.veriler.aktiviteler[5].sure = null),
    (d) => (d.veriler.aktiviteler[5].olculer.km = '24'),
    (d) => (d.veriler.aktiviteler[5].olculer.raunt = 3),
    (d) => (d.veriler.aktiviteler[5].cesit = ''),
    (d) => (d.veriler.aktiviteler[5].tur = 'toString'),
    (d) => delete d.veriler.aktiviteler[6].olculer.biz,
    (d) => delete d.veriler.aktiviteler[6].olculer,
    (d) => delete d.veriler.vucutOlculeri,
    (d) => (d.veriler.vucutOlculeri[0].kilo = 0),
    (d) => (d.veriler.vucutOlculeri[0].kilo = '70'),
    (d) => delete d.veriler.vucutOlculeri[0].bel,
    (d) => (d.veriler.vucutOlculeri[0].gun = '2026-02-30'),
    (d) => (d.veriler.vucutOlculeri[0].gun = '2026-12-24'),
    (d) => delete d.veriler.vucutBilgileri,
    (d) => (d.veriler.vucutBilgileri[0].kimlik = 'baska'),
    (d) => (d.veriler.vucutBilgileri[0].boy = -1),
    (d) => delete d.veriler.vucutBilgileri[0].hedefKilo,
    (d) => delete d.veriler.suKayitlari,
    (d) => (d.veriler.suKayitlari[0].ml = 0),
    (d) => (d.veriler.suKayitlari[0].gun = '24.12.2026'),
    (d) => (d.veriler.suKayitlari[1].id = 'su1'),
    (d) => delete d.veriler.suHedefleri,
    (d) => delete d.veriler.adimHedefleri,
    (d) => (d.veriler.adimHedefleri[0].adim = 0),
    (d) => delete d.veriler.gunHedefleri,
    (d) => (d.veriler.gunHedefleri[0].yapildi = 'evet'),
    (d) => (d.veriler.gunHedefleri[1].yapildi = true),
    (d) => delete d.veriler.gunHedefleri[0].kaloriAcigi,
    (d) => (d.veriler.gunHedefleri[0].ogunlerTamam = true),
    (d) => (d.veriler.gunHedefleri[2].yapildi = true),
    (d) => delete d.veriler.haftaHedefleri,
    (d) => (d.veriler.haftaHedefleri[0].hafta = '2026-12-22'),
    (d) => (d.veriler.haftaHedefleri[0].kez = 0),
    (d) => (d.veriler.haftaHedefleri[0].isaretler = ['dün']),
    (d) => (d.veriler.suHedefleri[0].ml = '1500'),
  ]
  for (const boz of bozmalar) expect(await hataVer(boz), boz.toString()).toContain('hatalı kayıt')
})

/** Hazır besinlerden önceki örnek: yalnızca kullanıcının besinleri var. */
function hazirsizOrnek(): TumVeriler {
  const veriler = ornek()
  veriler.besinler.pop()
  return turlerBos({ ...veriler, gelenHazirBesinler: [], aktiviteler: [] })
}

/** Türden önceki dosyada bulunmayan alanları ve tabloları çıkarır. */
function turleriSil(veriler: any) {
  for (const tablo of Object.keys(SUSUZ)) delete veriler[tablo]
  delete veriler.vucutOlculeri
  delete veriler.vucutBilgileri
  for (const sablon of veriler.sablonlar) for (const alan of ['tur', 'not', 'hedefler']) delete sablon[alan]
  for (const antrenman of veriler.antrenmanlar) {
    for (const alan of ['tur', 'not']) delete antrenman[alan]
    for (const hareket of antrenman.hareketler) delete hareket.hedef
  }
}

const HAFTASIZ = { haftaHedefleri: [] }
const HEDEFSIZ = { adimHedefleri: [], gunHedefleri: [], ...HAFTASIZ }
const SUSUZ = { suKayitlari: [], suHedefleri: [], ...HEDEFSIZ }

/** Türden önce alınmış yedek yüklenince beklenen: yeni alanlar boş, gerisi aynı */
function turlerBos(veriler: ReturnType<typeof ornek>) {
  for (const sablon of veriler.sablonlar) Object.assign(sablon, { tur: null, not: '', hedefler: {} })
  for (const antrenman of veriler.antrenmanlar) {
    Object.assign(antrenman, { tur: null, not: '' })
    for (const hareket of antrenman.hareketler) hareket.hedef = ''
  }
  return Object.assign(veriler, { vucutOlculeri: [], vucutBilgileri: [], ...SUSUZ })
}

/** Önceki bir sürümün yazdığı dosyayı yükler; sonradan eklenen her şey dosyadan çıkarılır. */
async function eskiYedegiYukle(surum: number, eskit: (veriler: any) => void) {
  const { vt, y } = await yukle()
  const eski = JSON.parse(y.yedekOlustur(hazirsizOrnek(), simdi).icerik)
  eski.surum = surum
  turleriSil(eski.veriler)
  delete eski.veriler.gelenHazirBesinler
  delete eski.veriler.aktiviteler
  for (const besin of eski.veriler.besinler) {
    for (const alan of Object.keys(KENDI)) delete besin[alan]
  }
  eskit(eski.veriler)
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await vt.verileriDegistir(sonuc.yedek.veriler)
  return vt.tumVerileriGetir()
}

test('favorilerden önce alınmış yedek yüklenir, besinler yıldızsız gelir', async () => {
  const yuklenen = await eskiYedegiYukle(4, (veriler) => {
    delete veriler.tarifler
    delete veriler.hareketler
    delete veriler.sablonlar
    delete veriler.antrenmanlar
    veriler.ogunKayitlari.pop()
    for (const besin of veriler.besinler) delete besin.favori
  })
  const beklenen = { ...hazirsizOrnek(), tarifler: [], hareketler: [], sablonlar: [], antrenmanlar: [] }
  for (const besin of beklenen.besinler) besin.favori = false
  beklenen.ogunKayitlari.pop()
  expect(yuklenen).toEqual(beklenen)
})

test('tariflerden önce alınmış yedek yıldızlarıyla birlikte yüklenir', async () => {
  const yuklenen = await eskiYedegiYukle(5, (veriler) => {
    delete veriler.tarifler
    delete veriler.hareketler
    delete veriler.sablonlar
    delete veriler.antrenmanlar
    veriler.ogunKayitlari.pop()
  })
  const beklenen = { ...hazirsizOrnek(), tarifler: [], hareketler: [], sablonlar: [], antrenmanlar: [] }
  beklenen.ogunKayitlari.pop()
  expect(yuklenen).toEqual(beklenen)
})

test('hareketlerden önce alınmış yedek tarifleriyle birlikte yüklenir', async () => {
  const yuklenen = await eskiYedegiYukle(6, (veriler) => {
    delete veriler.hareketler
    delete veriler.sablonlar
    delete veriler.antrenmanlar
  })
  expect(yuklenen).toEqual({ ...hazirsizOrnek(), hareketler: [], sablonlar: [], antrenmanlar: [] })
})

test('antrenmanlardan önce alınmış yedek şablonlarıyla birlikte yüklenir', async () => {
  const yuklenen = await eskiYedegiYukle(7, (veriler) => delete veriler.antrenmanlar)
  expect(yuklenen).toEqual({ ...hazirsizOrnek(), antrenmanlar: [] })
})

test('hazır besinlerden önce alınmış yedek yüklenince besinler kullanıcının kalır, hazırlar eklenir', async () => {
  expect(await eskiYedegiYukle(8, () => {})).toEqual(hazirsizOrnek())
  const { HAZIR_BESINLER, hazirBesinleriEkle } = await import('./hazirBesinler')
  await hazirBesinleriEkle()
  const { vt } = await yukle()
  const { besinler } = await vt.tumVerileriGetir()
  expect(besinler).toHaveLength(2 + HAZIR_BESINLER.length)
  expect(besinler.filter((besin) => besin.kaynakId === null)).toEqual(hazirsizOrnek().besinler)
})

test('aktivitelerden önce alınmış yedek bütün kayıtlarıyla yüklenir', async () => {
  const { vt, y } = await yukle()
  const eski = JSON.parse(y.yedekOlustur(ornek(), simdi).icerik)
  eski.surum = 9
  turleriSil(eski.veriler)
  delete eski.veriler.aktiviteler
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await vt.verileriDegistir(sonuc.yedek.veriler)
  expect(await vt.tumVerileriGetir()).toEqual({ ...turlerBos(ornek()), aktiviteler: [] })
})

test('yeni sporlardan önce alınmış yedek aktiviteleriyle birlikte yüklenir', async () => {
  const { y } = await yukle()
  const veriler = { ...turlerBos(ornek()), aktiviteler: ornek().aktiviteler.slice(0, 5) }
  const eski = { ...JSON.parse(y.yedekOlustur(veriler, simdi).icerik), surum: 10 }
  turleriSil(eski.veriler)
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual(veriler)
})

test('antrenman türlerinden önce alınmış yedek bütün kayıtlarıyla yüklenir', async () => {
  const { y } = await yukle()
  const eski = { ...JSON.parse(y.yedekOlustur(ornek(), simdi).icerik), surum: 11 }
  turleriSil(eski.veriler)
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual(turlerBos(ornek()))
})

test('vücut ölçülerinden önce alınmış yedek bütün kayıtlarıyla yüklenir', async () => {
  const { y } = await yukle()
  const eski = { ...JSON.parse(y.yedekOlustur(ornek(), simdi).icerik), surum: 12 }
  for (const tablo of ['vucutOlculeri', 'vucutBilgileri', ...Object.keys(SUSUZ)]) {
    delete eski.veriler[tablo]
  }
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual({
    ...ornek(),
    vucutOlculeri: [],
    vucutBilgileri: [],
    ...SUSUZ,
  })
})

test('su kayıtlarından önce alınmış yedek vücut ölçüleriyle birlikte yüklenir', async () => {
  const { y } = await yukle()
  const eski = { ...JSON.parse(y.yedekOlustur(ornek(), simdi).icerik), surum: 13 }
  for (const tablo of Object.keys(SUSUZ)) delete eski.veriler[tablo]
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual({ ...ornek(), ...SUSUZ })
})

test('üç hedeften önce alınmış yedek su kayıtlarıyla birlikte yüklenir', async () => {
  const { y } = await yukle()
  const eski = { ...JSON.parse(y.yedekOlustur(ornek(), simdi).icerik), surum: 14 }
  for (const tablo of Object.keys(HEDEFSIZ)) delete eski.veriler[tablo]
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual({ ...ornek(), ...HEDEFSIZ })
})

test('haftalık hedeften önce alınmış yedek günlük hedeflerle birlikte yüklenir', async () => {
  const { y } = await yukle()
  const eski = { ...JSON.parse(y.yedekOlustur(ornek(), simdi).icerik), surum: 15 }
  delete eski.veriler.haftaHedefleri
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual({ ...ornek(), ...HAFTASIZ })
})

test('antrenmanın gününden önce alınmış yedekte antrenmanlar göründükleri günde kalır', async () => {
  const { y } = await yukle()
  const baslangic = new Date(2026, 11, 27, 0, 30).getTime()
  const veriler = ornek()
  Object.assign(veriler.antrenmanlar[0]!, { gun: '2026-12-27', baslangic, bitis: baslangic + 1000 })
  const eski = { ...JSON.parse(y.yedekOlustur(veriler, simdi).icerik), surum: 16 }
  for (const antrenman of eski.veriler.antrenmanlar) delete antrenman.gun
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual(veriler)
  // Yeni yedekte gün eksik olamaz.
  expect(y.yedegiOku(JSON.stringify({ ...eski, surum: 17 }))).toHaveProperty('hata')
})

test('kalori açığından önce alınmış yedekte hedefler ve işaretler aynı kalır', async () => {
  const { y } = await yukle()
  const veriler = ornek()
  veriler.gunHedefleri.pop()
  const eski = { ...JSON.parse(y.yedekOlustur(veriler, simdi).icerik), surum: 17 }
  for (const hedef of eski.veriler.gunHedefleri) {
    delete hedef.kaloriAcigi
    delete hedef.ogunlerTamam
  }
  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  expect(sonuc.yedek.veriler).toEqual(veriler)
  expect(y.yedegiOku(JSON.stringify({ ...eski, surum: 18 }))).toHaveProperty('hata')
})

test('silinen hazır besin, yedekten dönünce de geri gelmez', async () => {
  const { vt, y } = await yukle()
  const { HAZIR_BESINLER, hazirBesinleriEkle } = await import('./hazirBesinler')
  await hazirBesinleriEkle()
  await vt.besinSil((await vt.besinleriGetir())[0]!.id)
  const sonuc = y.yedegiOku(y.yedekOlustur(await vt.tumVerileriGetir(), simdi).icerik)
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await vt.verileriDegistir(sonuc.yedek.veriler)
  await hazirBesinleriEkle()
  expect(await vt.besinleriGetir()).toHaveLength(HAZIR_BESINLER.length - 1)
})
