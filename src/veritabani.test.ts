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
    { id: 'b', ad: 'Çilek', birim: 'g', degerler: null, porsiyon: null },
    { id: 'a', ad: 'yulaf', birim: 'g', degerler: null, porsiyon: null },
  ])
})

test('eklenen besin uygulama yeniden açılınca aynen durur', async () => {
  const ilk = await import('./veritabani')
  await ilk.besinEkle(yulaf)

  vi.resetModules()
  const sonra = await import('./veritabani')
  expect(await sonra.besinleriGetir()).toEqual([{ ...yulaf, id: expect.any(String) }])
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
  expect(await vt.besinleriGetir()).toEqual([eksik, { ...yulaf, id: 'a' }])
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
