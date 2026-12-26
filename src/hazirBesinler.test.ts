import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import type { HazirBesin } from '../araclar/besinler/besinler'
import { besiniDuzenle } from './besinTaslagi'

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory()
  vi.resetModules()
})

const degerler = { kalori: 164, protein: 8.9, karbonhidrat: 27.4, yag: 2.6 }
const nohut: HazirBesin = {
  kaynakId: 'usda:1',
  ad: 'Nohut',
  kategori: 'Baklagiller',
  tahmini: false,
  degerler,
  porsiyon: null,
}
const pilav: HazirBesin = {
  kaynakId: 'yemek:pilav',
  ad: 'Pilav',
  kategori: 'Türk yemekleri',
  tahmini: true,
  degerler: { ...degerler, kalori: 170 },
  porsiyon: { ad: 'porsiyon', miktar: 181 },
}

test('hazır liste kategorisi ve tahmini işaretiyle gelir, tekrar aktarma kopya oluşturmaz', async () => {
  const vt = await import('./veritabani')
  const { HAZIR_BESINLER, hazirBesinleriEkle } = await import('./hazirBesinler')
  await hazirBesinleriEkle()
  const ilk = await vt.tumVerileriGetir()
  expect(ilk.besinler).toHaveLength(HAZIR_BESINLER.length)
  for (const hazir of HAZIR_BESINLER) {
    expect(ilk.besinler.find((besin) => besin.kaynakId === hazir.kaynakId)).toMatchObject(hazir)
  }

  await hazirBesinleriEkle()
  await Promise.all([hazirBesinleriEkle(), hazirBesinleriEkle()])
  expect(await vt.tumVerileriGetir()).toEqual(ilk)
})

test('kullanıcının eklediği, düzelttiği ve sildiği besinlere dokunulmaz', async () => {
  const vt = await import('./veritabani')
  // Aynı adla kendi eklediği besin
  await vt.besinEkle({ ad: 'Nohut', birim: 'g', degerler: { ...degerler, kalori: 1 }, porsiyon: null })
  const [kendi] = await vt.besinleriGetir()
  await vt.hazirBesinleriAktar([nohut, pilav])

  const hazir = (await vt.besinleriGetir()).find((besin) => besin.kaynakId === 'usda:1')!
  const veri = { ad: 'Nohut', birim: 'g' as const, degerler: { ...degerler, kalori: 150 }, porsiyon: null }
  const duzeltilmis = besiniDuzenle(hazir, veri)
  await vt.besinGuncelle(duzeltilmis)
  await vt.besinSil((await vt.besinleriGetir()).find((besin) => besin.ad === 'Pilav')!.id)

  await vt.hazirBesinleriAktar([{ ...nohut, ad: 'Yeni ad' }, { ...pilav, ad: 'Yeni pilav' }])
  const son = await vt.besinleriGetir()
  expect(son).toHaveLength(2)
  expect(son).toEqual(expect.arrayContaining([kendi, duzeltilmis]))
})

test('listede düzeltilen değer, kullanıcının dokunmadığı besine yansır; yıldızı ve öğün kaydı kalır', async () => {
  const vt = await import('./veritabani')
  const { besinKopyala, ogunKaydiOlustur } = await import('./hesap')
  await vt.hazirBesinleriAktar([nohut])
  const [besin] = await vt.besinleriGetir()
  await vt.favoriYap(besin!.id, true)
  const kayit = ogunKaydiOlustur('2026-12-27', 'ogle', besin!.id, besinKopyala(besin!)!, { tur: 'birim', sayi: 100 })
  await vt.ogunKaydiEkle(kayit)

  const yeniDegerler = { ...degerler, kalori: 160 }
  await vt.hazirBesinleriAktar([{ ...nohut, degerler: yeniDegerler }, pilav])
  const [guncel, eklenen] = await vt.besinleriGetir()
  expect(guncel).toEqual({ ...besin, favori: true, degerler: yeniDegerler })
  expect(eklenen!.ad).toBe('Pilav')
  expect((await vt.ogunKayitlariniGetir('2026-12-27'))[0]).toMatchObject(kayit)
  expect(kayit.toplam.kalori).toBe(164)
})

test('hiçbir şey değiştirmeden kaydetmek düzeltme sayılmaz; değer değişince tahmini kalkar', async () => {
  const vt = await import('./veritabani')
  await vt.hazirBesinleriAktar([pilav])
  const [besin] = await vt.besinleriGetir()
  const { ad, birim, porsiyon } = besin!
  const veri = { ad, birim, porsiyon, degerler: besin!.degerler }
  expect(besiniDuzenle(besin!, veri)).toEqual(besin)
  expect(besiniDuzenle(besin!, { ...veri, ad: 'Pilavım' })).toMatchObject({ tahmini: true, duzeltildi: true })
  expect(besiniDuzenle(besin!, { ...veri, degerler })).toMatchObject({ tahmini: false, duzeltildi: true })
})
