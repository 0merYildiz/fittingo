import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import { programiOku, programOzeti } from './program'
import type { Hareket, Sablon } from './veritabani'

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory()
  vi.resetModules()
})

const METIN = `
# Gün 1
Tür: full body 1
Isınma: 5 dk yürüyüş
- Omuz press | 3 × 10, yavaş
-  Plank  | 3 × 30 sn | Vücut
Soğuma: germe

# Gün 2
• Omuz  Press | 4 × 8
- Kürek çekme
`

const oku = (metin: string, hareketler: Hareket[] = [], sablonlar: Sablon[] = []) => {
  const sonuc = programiOku(metin, hareketler, sablonlar)
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  return sonuc.program
}

test('program şablon, tür, hedef ve notlarıyla okunur', () => {
  expect(oku(METIN)).toEqual([
    {
      ad: 'Gün 1',
      tur: 'fullbody1',
      not: 'Isınma: 5 dk yürüyüş\nSoğuma: germe',
      hareketler: [
        { ad: 'Omuz press', tur: 'agirlikli', hedef: '3 × 10, yavaş', id: null },
        { ad: 'Plank', tur: 'vucut', hedef: '3 × 30 sn', id: null },
      ],
    },
    {
      ad: 'Gün 2',
      tur: null,
      not: '',
      hareketler: [
        { ad: 'Omuz Press', tur: 'agirlikli', hedef: '4 × 8', id: null },
        { ad: 'Kürek çekme', tur: 'agirlikli', hedef: '', id: null },
      ],
    },
  ])
  expect(programOzeti(oku(METIN))).toBe('2 şablon, 3 yeni hareket eklenecek.')
})

test('aynı adlı hareket zaten varsa o kullanılır, türü değişmez', () => {
  const eski: Hareket = { id: 'p', ad: 'PLANK', tur: 'agirlikli' }
  const program = oku(METIN, [eski])
  expect(program[0]!.hareketler[1]).toMatchObject({ id: 'p', ad: 'PLANK', tur: 'agirlikli' })
  expect(programOzeti(program)).toContain('2 yeni hareket eklenecek. 1 hareket zaten vardı')
})

test('hatalı program, satırıyla birlikte söylenir', () => {
  const hata = (metin: string, sablonlar: Sablon[] = []) => {
    const sonuc = programiOku(metin, [], sablonlar)
    return 'hata' in sonuc ? sonuc.hata : undefined
  }
  const eski = { id: 's', ad: 'Gün 1', tur: null, not: '', hedefler: {}, hareketler: [] }
  expect(hata('  \n')).toBeTruthy()
  expect(hata('- Squat')).toContain('1. satır')
  expect(hata('# A\nTür: Yüzme\n- Squat')).toContain('2. satır')
  expect(hata('# A\n- Squat\n- SQUAT')).toContain('3. satır')
  expect(hata('# A\n- Squat | 3 × 10 | ağır')).toContain('2. satır')
  expect(hata('# A\n- Squat\n# a\n- Press')).toContain('zaten var')
  expect(hata('# A\nyalnızca not')).toContain('hareket yok')
  expect(hata(METIN, [eski])).toContain('"Gün 1" adlı şablon zaten var')
})

test('program eklenir, başlayan antrenman tür, not ve hedefi kopyalar', async () => {
  const vt = await import('./veritabani')
  const { sablonunHareketleri } = await import('./antrenman')
  const plank = await vt.hareketEkle({ ad: 'Plank', tur: 'vucut' })
  await vt.programEkle(oku(METIN, await vt.hareketleriGetir()))

  const hareketler = await vt.hareketleriGetir()
  expect(hareketler.map(({ ad }) => ad)).toEqual(['Kürek çekme', 'Omuz press', 'Plank'])
  const [bir, iki] = await vt.sablonlariGetir()
  // İki şablon da aynı omuz press hareketini gösterir.
  expect(iki!.hareketler[0]).toBe(bir!.hareketler[0])
  expect(bir!.hedefler[plank]).toBe('3 × 30 sn')
  expect(iki!.hedefler).toEqual({ [bir!.hareketler[0]!]: '4 × 8' })

  const antrenman = await vt.antrenmanBaslat(
    bir!.ad,
    sablonunHareketleri(bir!.hareketler, hareketler),
    bir!,
  )
  expect(antrenman).toMatchObject({ ad: 'Gün 1', tur: 'fullbody1', not: bir!.not })
  expect(antrenman.hareketler.map(({ hedef }) => hedef)).toEqual(['3 × 10, yavaş', '3 × 30 sn'])

  // Şablon sonradan değişse de antrenman aynı kalır.
  await vt.sablonGuncelle({ ...bir!, tur: 'itis', not: '', hedefler: {} })
  expect(await vt.antrenmanlariGetir()).toEqual([antrenman])

  // Silinen hareketin hedefi de şablondan gider; kalan şablon yedekte geçerli olur.
  await vt.sablonGuncelle(bir!)
  await vt.hareketSil(plank)
  const { yedegiOku, yedekOlustur } = await import('./yedek')
  const veriler = await vt.tumVerileriGetir()
  expect(veriler.sablonlar.some(({ hedefler }) => plank in hedefler)).toBe(false)
  expect(yedegiOku(yedekOlustur(veriler, new Date()).icerik)).toHaveProperty('yedek')
})

test('yarıda kalan program hiçbir şey eklemez', async () => {
  const vt = await import('./veritabani')
  const program = oku(METIN)
  // Aynı id'li ikinci şablon eklenemez.
  const kimlik = vi.spyOn(crypto, 'randomUUID').mockReturnValue('a-a-a-a-a')
  await expect(vt.programEkle(program)).rejects.toThrow()
  kimlik.mockRestore()
  expect(await vt.sablonlariGetir()).toEqual([])
  expect(await vt.hareketleriGetir()).toEqual([])
})

test('hazır şablonlar bir kez gelir; silinen geri gelmez, düzenlenen değişmez', async () => {
  const vt = await import('./veritabani')
  const { hazirSablonlariEkle } = await import('./hazirProgram')
  await hazirSablonlariEkle()
  const [bir, iki] = await vt.sablonlariGetir()
  expect([bir, iki].map((x) => [x!.ad, x!.tur, x!.hareketler.length])).toEqual([
    ['Full Body 1 (Ev)', 'fullbody1', 17],
    ['Full Body 2 (Ev)', 'fullbody2', 19],
  ])
  // Dumbbell lateral raise iki günde de vardır.
  expect(await vt.hareketleriGetir()).toHaveLength(35)

  await vt.sablonSil(iki!.id)
  const duzenlenen = { ...bir!, ad: 'Pazartesi', not: '' }
  await vt.sablonGuncelle(duzenlenen)
  await hazirSablonlariEkle()
  expect(await vt.sablonlariGetir()).toEqual([duzenlenen])

  // Yedekten dönünce de geri gelmez.
  const { yedegiOku, yedekOlustur } = await import('./yedek')
  const sonuc = yedegiOku(yedekOlustur(await vt.tumVerileriGetir(), new Date()).icerik)
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  await vt.verileriDegistir(sonuc.yedek.veriler)
  await hazirSablonlariEkle()
  expect(await vt.sablonlariGetir()).toEqual([duzenlenen])
})

test('program zaten yapıştırılmışsa ikinci kez gelmez, eski hareketin geçmişi bölünmez', async () => {
  const vt = await import('./veritabani')
  const { hazirProgram, hazirSablonlariEkle } = await import('./hazirProgram')
  const id = await vt.hareketEkle({ ad: 'halter curl', tur: 'agirlikli' })
  await vt.programEkle(hazirProgram().slice(0, 1))
  const [yapistirilan] = await vt.sablonlariGetir()

  await hazirSablonlariEkle()
  const sablonlar = await vt.sablonlariGetir()
  expect(sablonlar.map(({ ad }) => ad)).toEqual(['Full Body 1 (Ev)', 'Full Body 2 (Ev)'])
  expect(sablonlar[0]).toEqual(yapistirilan)
  expect(sablonlar[1]!.hareketler).toContain(id)
  expect(await vt.hareketleriGetir()).toHaveLength(35)
})

test('eski adıyla gelmiş şablon "(Ev)" adını alır; içi, silineni ve eski antrenman değişmez', async () => {
  const vt = await import('./veritabani')
  const { hazirProgram, hazirSablonlariEkle } = await import('./hazirProgram')
  // İlk yayınlanan sürüm şablonları bu adlarla eklemişti.
  await vt.hazirSablonlariAktar(
    hazirProgram().map((sablon) => ({ ...sablon, ad: sablon.ad.replace(' (Ev)', '') })),
  )
  const [bir, iki] = await vt.sablonlariGetir()
  expect(bir!.ad).toBe('Full Body 1')
  const duzenlenen = { ...bir!, hareketler: bir!.hareketler.slice(0, 5) }
  await vt.sablonGuncelle(duzenlenen)
  await vt.sablonSil(iki!.id)
  const antrenman = await vt.antrenmanBaslat(bir!.ad, [], bir!)
  const hareketler = await vt.hareketleriGetir()

  await hazirSablonlariEkle()
  await hazirSablonlariEkle()
  expect(await vt.sablonlariGetir()).toEqual([{ ...duzenlenen, ad: 'Full Body 1 (Ev)' }])
  expect(await vt.antrenmanlariGetir()).toEqual([antrenman])
  expect(await vt.hareketleriGetir()).toEqual(hareketler)

  // Kullanıcı sonradan "Full Body 1" adlı salon şablonu açarsa ona dokunulmaz.
  await vt.sablonEkle({ ad: 'Full Body 1', tur: 'fullbody1', not: '', hedefler: {}, hareketler: [] })
  await hazirSablonlariEkle()
  expect((await vt.sablonlariGetir()).map(({ ad }) => ad)).toEqual(['Full Body 1', 'Full Body 1 (Ev)'])
})
