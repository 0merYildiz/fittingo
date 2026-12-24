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
