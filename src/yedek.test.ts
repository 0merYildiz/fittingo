import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import type { TumVeriler } from './veritabani'

const degerler = { kalori: 370.5, protein: 13.5, karbonhidrat: 59, yag: 7 }
const yulaf = { ad: 'Yulaf ığüşöç', birim: 'g' as const, degerler, porsiyon: { ad: 'kase', miktar: 40 } }

function ornek(): TumVeriler {
  return structuredClone({
    besinler: [
      { ...yulaf, id: 'a', favori: true },
      { id: 'b', ad: 'tavuk', birim: 'g', degerler: null, porsiyon: null, favori: false },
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
    ],
    hedefler: [{ baslangic: '2026-12-24', kalori: 2200, protein: 150, karbonhidrat: 220, yag: 70 }],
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
  const bos = { besinler: [], ogunKayitlari: [], hedefler: [] }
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
  bozuk.besinler = [{ ...yulaf, id: 'yeni', favori: false }]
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
    (d) => (d.veriler.ogunKayitlari[0].gun = '2026-02-30'),
    (d) => (d.veriler.ogunKayitlari[0].ogun = 'brunch'),
    (d) => (d.veriler.ogunKayitlari[0].kopya.degerler = null),
    (d) => (d.veriler.ogunKayitlari[0].kopya.porsiyon = null),
    (d) => delete d.veriler.ogunKayitlari[0].toplam,
    (d) => (d.veriler.hedefler[0].baslangic = 'bugün'),
  ]
  for (const boz of bozmalar) expect(await hataVer(boz), boz.toString()).toContain('hatalı kayıt')
})

test('favorilerden önce alınmış yedek yüklenir, besinler yıldızsız gelir', async () => {
  const { vt, y } = await yukle()
  const eski = JSON.parse(y.yedekOlustur(ornek(), simdi).icerik)
  // Önceki sürümün yazdığı dosya birebir böyleydi.
  eski.surum = 4
  for (const besin of eski.veriler.besinler) delete besin.favori

  const sonuc = y.yedegiOku(JSON.stringify(eski))
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await vt.verileriDegistir(sonuc.yedek.veriler)
  const beklenen = ornek()
  for (const besin of beklenen.besinler) besin.favori = false
  expect(await vt.tumVerileriGetir()).toEqual(beklenen)
})
