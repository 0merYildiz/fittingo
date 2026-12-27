import { ANTRENMAN_TURLERI } from './antrenman'
import { gunYaz, haftaGunuSirasi } from './gun'
import { SPORLAR, sporMu } from './sporlar'
import {
  antrenmanaGunEkle,
  antrenmaniTamamla,
  gunHedefiniTamamla,
  KENDI_BESINI,
  sablonuTamamla,
  SURUM,
  type Olcu,
  type TumVeriler,
} from './veritabani'

export interface Yedek {
  uygulama: 'fittingo'
  /** Yedek alındığında veritabanının sürümü; eski yedekleri tanımak için. */
  surum: number
  tarih: string
  veriler: TumVeriler
}

// Yedekleme özelliği veritabanının 4. sürümüyle geldi; daha eski yedek yoktur.
const ILK_YEDEK_SURUMU = 4

export function yedekOlustur(veriler: TumVeriler, simdi: Date): { ad: string; icerik: string } {
  const yedek: Yedek = {
    uygulama: 'fittingo',
    surum: SURUM,
    tarih: simdi.toISOString(),
    veriler,
  }
  return { ad: `fittingo-yedek-${gunYaz(simdi)}.json`, icerik: JSON.stringify(yedek, null, 1) }
}

type Nesne = Record<string, unknown>

const nesneMi = (x: unknown): x is Nesne => typeof x === 'object' && x !== null && !Array.isArray(x)
const yaziMi = (x: unknown): x is string => typeof x === 'string' && x !== ''
const sayiMi = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0
const artiMi = (x: unknown) => sayiMi(x) && x > 0

function gunMu(x: unknown): boolean {
  if (!yaziMi(x) || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false
  const [yil, ay, gun] = x.split('-').map(Number)
  return gunYaz(new Date(yil!, ay! - 1, gun)) === x
}

const degerlerMi = (x: unknown) =>
  nesneMi(x) && sayiMi(x.kalori) && sayiMi(x.protein) && sayiMi(x.karbonhidrat) && sayiMi(x.yag)

const porsiyonMu = (x: unknown) =>
  x === null || (nesneMi(x) && yaziMi(x.ad) && artiMi(x.miktar))

const besinVerisiMi = (x: unknown): x is Nesne =>
  nesneMi(x) && yaziMi(x.ad) && (x.birim === 'g' || x.birim === 'ml') && porsiyonMu(x.porsiyon)

const besinMi = (x: unknown) =>
  besinVerisiMi(x) &&
  yaziMi(x.id) &&
  typeof x.favori === 'boolean' &&
  (x.kaynakId === null || yaziMi(x.kaynakId)) &&
  (x.kategori === null || yaziMi(x.kategori)) &&
  typeof x.tahmini === 'boolean' &&
  typeof x.duzeltildi === 'boolean' &&
  (x.degerler === null || degerlerMi(x.degerler))

const gelenHazirMi = (x: unknown) => nesneMi(x) && yaziMi(x.kaynakId)

const besinKopyasiMi = (x: unknown): x is Nesne => besinVerisiMi(x) && degerlerMi(x.degerler)

const tarifKopyasiMi = (x: unknown): x is Nesne =>
  nesneMi(x) &&
  yaziMi(x.ad) &&
  degerlerMi(x.porsiyonDegerleri) &&
  (x.porsiyonAgirligi === null || artiMi(x.porsiyonAgirligi))

/** Miktarın türü, besinin veya tarifin izin verdiği ölçülerden olmalı. */
const miktarMi = (x: unknown, birimle: boolean, porsiyonla: boolean) =>
  nesneMi(x) &&
  sayiMi(x.sayi) &&
  ((x.tur === 'birim' && birimle) || (x.tur === 'porsiyon' && porsiyonla))

const malzemeMi = (x: unknown) =>
  nesneMi(x) &&
  yaziMi(x.besinId) &&
  besinKopyasiMi(x.kopya) &&
  miktarMi(x.miktar, true, x.kopya.porsiyon !== null)

const tarifMi = (x: unknown) =>
  nesneMi(x) &&
  yaziMi(x.id) &&
  yaziMi(x.ad) &&
  typeof x.favori === 'boolean' &&
  Array.isArray(x.malzemeler) &&
  x.malzemeler.length > 0 &&
  x.malzemeler.every(malzemeMi) &&
  artiMi(x.porsiyonSayisi) &&
  (x.pismisAgirlik === null || artiMi(x.pismisAgirlik))

function ogunKaydiMi(x: unknown): boolean {
  if (!nesneMi(x)) return false
  const { kopya, miktar } = x
  return (
    yaziMi(x.id) &&
    sayiMi(x.eklenme) &&
    gunMu(x.gun) &&
    ['kahvalti', 'ogle', 'aksam', 'ara'].includes(x.ogun as string) &&
    yaziMi(x.besinId) &&
    ((besinKopyasiMi(kopya) && miktarMi(miktar, true, kopya.porsiyon !== null)) ||
      (tarifKopyasiMi(kopya) && miktarMi(miktar, kopya.porsiyonAgirligi !== null, true))) &&
    degerlerMi(x.toplam)
  )
}

const hedefMi = (x: unknown) => nesneMi(x) && gunMu(x.baslangic) && degerlerMi(x)

const turMu = (x: unknown) => x === 'agirlikli' || x === 'vucut'

const hareketMi = (x: unknown) => nesneMi(x) && yaziMi(x.id) && yaziMi(x.ad) && turMu(x.tur)

const antrenmanTuruMu = (x: unknown) =>
  x === null || (typeof x === 'string' && Object.hasOwn(ANTRENMAN_TURLERI, x))

/** Şablondaki hareketler yedekte bulunmalı ve tekrarlanmamalı. */
function sablonlarMi(sablonlar: unknown, hareketler: unknown): boolean {
  if (!tabloMu(hareketler, hareketMi, 'id')) return false
  const idler = new Set((hareketler as Nesne[]).map((hareket) => hareket.id))
  const sablonMu = (x: unknown) =>
    nesneMi(x) &&
    yaziMi(x.id) &&
    yaziMi(x.ad) &&
    Array.isArray(x.hareketler) &&
    x.hareketler.every((id) => idler.has(id)) &&
    antrenmanTuruMu(x.tur) &&
    typeof x.not === 'string' &&
    nesneMi(x.hedefler) &&
    Object.entries(x.hedefler).every(([id, hedef]) => idler.has(id) && yaziMi(hedef)) &&
    new Set(x.hareketler).size === x.hareketler.length
  return tabloMu(sablonlar, sablonMu, 'id')
}

const setMi = (x: unknown, tur: unknown) =>
  nesneMi(x) &&
  artiMi(x.tekrar) &&
  Number.isInteger(x.tekrar) &&
  sayiMi(x.zaman) &&
  (tur === 'vucut' ? x.agirlik === null : artiMi(x.agirlik))

const antrenmanHareketiMi = (x: unknown) =>
  nesneMi(x) &&
  yaziMi(x.hareketId) &&
  yaziMi(x.ad) &&
  turMu(x.tur) &&
  typeof x.hedef === 'string' &&
  Array.isArray(x.setler) &&
  x.setler.every((set) => setMi(set, x.tur))

const antrenmanMi = (x: unknown) =>
  nesneMi(x) &&
  yaziMi(x.id) &&
  yaziMi(x.ad) &&
  antrenmanTuruMu(x.tur) &&
  typeof x.not === 'string' &&
  gunMu(x.gun) &&
  sayiMi(x.baslangic) &&
  (x.bitis === null || (sayiMi(x.bitis) && x.bitis >= x.baslangic)) &&
  tabloMu(x.hareketler, antrenmanHareketiMi, 'hareketId')

/** Aynı anda en çok bir antrenman sürebilir. */
const antrenmanlarMi = (x: unknown) =>
  tabloMu(x, antrenmanMi, 'id') &&
  (x as Nesne[]).filter((antrenman) => antrenman.bitis === null).length <= 1

const tamSayiMi = (x: unknown) => sayiMi(x) && Number.isInteger(x)

/** Skorlu sporda skor bulunmalı, öbürlerinde süre; yalnızca o sporun ölçüleri olabilir. */
function sporVerisiMi(x: Nesne): boolean {
  if (typeof x.tur !== 'string' || !sporMu(x.tur) || !nesneMi(x.olculer)) return false
  const { skor, yazilan, sayilan } = SPORLAR[x.tur]
  const { olculer } = x
  const skorlar: Olcu[] = skor ? ['biz', 'onlar'] : []
  const izinli: string[] = [...skorlar, ...yazilan, ...sayilan]
  return (
    (x.cesit === null || yaziMi(x.cesit)) &&
    (artiMi(x.sure) || (!!skor && x.sure === null)) &&
    skorlar.every((olcu) => olcu in olculer) &&
    Object.entries(olculer).every(
      ([olcu, sayi]) => izinli.includes(olcu) && (olcu === 'km' ? artiMi(sayi) : tamSayiMi(sayi)),
    )
  )
}

function aktiviteMi(x: unknown): boolean {
  if (!nesneMi(x)) return false
  if (!yaziMi(x.id) || !gunMu(x.gun) || !sayiMi(x.eklenme) || typeof x.not !== 'string') return false
  switch (x.tur) {
    case 'kosu':
      return artiMi(x.sure) && artiMi(x.mesafe)
    case 'saha':
      return [x.biz, x.onlar, x.gol, x.asist].every(tamSayiMi) && (x.sure === null || artiMi(x.sure))
    case 'yuruyus':
      return artiMi(x.sure) && (x.mesafe === null || artiMi(x.mesafe))
    case 'dinlenme':
      return true
    case 'ozel':
      return yaziMi(x.ad) && artiMi(x.sure)
    default:
      return sporVerisiMi(x)
  }
}

const bosVeyaArtiMi = (x: unknown) => x === null || artiMi(x)

const vucutOlcusuMu = (x: unknown) =>
  nesneMi(x) && gunMu(x.gun) && artiMi(x.kilo) && bosVeyaArtiMi(x.bel)

const vucutBilgisiMi = (x: unknown) =>
  nesneMi(x) && x.kimlik === 'ben' && bosVeyaArtiMi(x.boy) && bosVeyaArtiMi(x.hedefKilo)

const suKaydiMi = (x: unknown) =>
  nesneMi(x) && yaziMi(x.id) && gunMu(x.gun) && artiMi(x.ml) && sayiMi(x.eklenme)

const suHedefiMi = (x: unknown) => nesneMi(x) && gunMu(x.baslangic) && artiMi(x.ml)

const adimHedefiMi = (x: unknown) => nesneMi(x) && gunMu(x.baslangic) && artiMi(x.adim)

const gunHedefiMi = (x: unknown) =>
  nesneMi(x) &&
  gunMu(x.gun) &&
  typeof x.adimYapildi === 'boolean' &&
  typeof x.metin === 'string' &&
  typeof x.yapildi === 'boolean' &&
  typeof x.kaloriAcigi === 'boolean' &&
  typeof x.ogunlerTamam === 'boolean' &&
  (x.kaloriAcigi ? x.metin !== '' && !x.yapildi : !x.ogunlerTamam) &&
  (x.metin !== '' || !x.yapildi)

const haftaHedefiMi = (x: unknown) =>
  nesneMi(x) &&
  yaziMi(x.id) &&
  gunMu(x.hafta) &&
  haftaGunuSirasi(x.hafta as string) === 0 &&
  yaziMi(x.ad) &&
  artiMi(x.kez) &&
  Array.isArray(x.isaretler) &&
  x.isaretler.every(gunMu) &&
  sayiMi(x.eklenme)

/** Tablodaki her kayıt geçerli ve anahtarları birbirinden farklı olmalı. */
function tabloMu(tablo: unknown, kayitMi: (x: unknown) => boolean, anahtar: string): boolean {
  return (
    Array.isArray(tablo) &&
    tablo.every(kayitMi) &&
    new Set(tablo.map((kayit: Nesne) => kayit[anahtar])).size === tablo.length
  )
}

/** Eski sürümde alınmış yedeği bugünkü yapıya çevirir; veritabanındaki geçişlerin karşılığıdır. */
function bugunkuYapiyaCevir(veriler: unknown, surum: unknown): unknown {
  if (!nesneMi(veriler) || typeof surum !== 'number') return veriler
  let { besinler, gelenHazirBesinler, tarifler, hareketler, sablonlar, antrenmanlar, aktiviteler } =
    veriler
  if (surum < 5 && Array.isArray(besinler)) {
    besinler = besinler.map((besin) => (nesneMi(besin) ? { ...besin, favori: false } : besin))
  }
  if (surum < 6) tarifler = []
  if (surum < 7) {
    hareketler = []
    sablonlar = []
  }
  if (surum < 8) antrenmanlar = []
  if (surum < 9) {
    gelenHazirBesinler = []
    if (Array.isArray(besinler)) {
      besinler = besinler.map((x) => (nesneMi(x) ? { ...x, ...KENDI_BESINI } : x))
    }
  }
  if (surum < 10) aktiviteler = []
  if (surum < 12) {
    if (Array.isArray(sablonlar)) {
      sablonlar = sablonlar.map((x) => (nesneMi(x) ? sablonuTamamla(x) : x))
    }
    if (Array.isArray(antrenmanlar)) {
      antrenmanlar = antrenmanlar.map((x) =>
        nesneMi(x) && Array.isArray(x.hareketler) && x.hareketler.every(nesneMi)
          ? antrenmaniTamamla(x as { hareketler: Nesne[] })
          : x,
      )
    }
  }
  if (surum < 17 && Array.isArray(antrenmanlar)) {
    antrenmanlar = antrenmanlar.map((x) =>
      nesneMi(x) && sayiMi(x.baslangic) ? antrenmanaGunEkle(x as { baslangic: number }) : x,
    )
  }
  const vucut = surum < 13 ? { vucutOlculeri: [], vucutBilgileri: [] } : {}
  const su = surum < 14 ? { suKayitlari: [], suHedefleri: [] } : {}
  const gunluk =
    surum < 15
      ? { adimHedefleri: [], gunHedefleri: [] }
      : surum < 18 && Array.isArray(veriler.gunHedefleri)
        ? {
            gunHedefleri: veriler.gunHedefleri.map((x) => (nesneMi(x) ? gunHedefiniTamamla(x) : x)),
          }
        : {}
  const haftalik = surum < 16 ? { haftaHedefleri: [] } : {}
  return {
    ...veriler,
    ...vucut,
    ...su,
    ...gunluk,
    ...haftalik,
    besinler,
    gelenHazirBesinler,
    tarifler,
    hareketler,
    sablonlar,
    antrenmanlar,
    aktiviteler,
  }
}

/** Dosyayı veritabanına dokunmadan denetler. */
export function yedegiOku(icerik: string): { yedek: Yedek } | { hata: string } {
  let x: unknown
  try {
    // Bazı programlar dosyanın başına görünmez bir işaret ekler.
    x = JSON.parse(icerik.replace(/^\uFEFF/, ''))
  } catch {
    return { hata: 'Dosya okunamadı. Bozuk veya yarım kalmış olabilir.' }
  }
  if (!nesneMi(x) || x.uygulama !== 'fittingo') {
    return { hata: 'Bu dosya bir Fittingo yedeği değil.' }
  }
  if (typeof x.surum === 'number' && x.surum > SURUM) {
    return {
      hata: 'Bu yedek, uygulamanın daha yeni bir sürümüyle alınmış. Önce uygulamayı güncelle: internet açıkken kapatıp yeniden aç.',
    }
  }
  const veriler = bugunkuYapiyaCevir(x.veriler, x.surum)
  const gecerli =
    Number.isInteger(x.surum) &&
    (x.surum as number) >= ILK_YEDEK_SURUMU &&
    yaziMi(x.tarih) &&
    !Number.isNaN(Date.parse(x.tarih)) &&
    nesneMi(veriler) &&
    tabloMu(veriler.besinler, besinMi, 'id') &&
    tabloMu(veriler.gelenHazirBesinler, gelenHazirMi, 'kaynakId') &&
    tabloMu(veriler.tarifler, tarifMi, 'id') &&
    tabloMu(veriler.ogunKayitlari, ogunKaydiMi, 'id') &&
    sablonlarMi(veriler.sablonlar, veriler.hareketler) &&
    antrenmanlarMi(veriler.antrenmanlar) &&
    tabloMu(veriler.aktiviteler, aktiviteMi, 'id') &&
    tabloMu(veriler.hedefler, hedefMi, 'baslangic') &&
    tabloMu(veriler.vucutOlculeri, vucutOlcusuMu, 'gun') &&
    tabloMu(veriler.vucutBilgileri, vucutBilgisiMi, 'kimlik') &&
    tabloMu(veriler.suKayitlari, suKaydiMi, 'id') &&
    tabloMu(veriler.suHedefleri, suHedefiMi, 'baslangic') &&
    tabloMu(veriler.adimHedefleri, adimHedefiMi, 'baslangic') &&
    tabloMu(veriler.gunHedefleri, gunHedefiMi, 'gun') &&
    tabloMu(veriler.haftaHedefleri, haftaHedefiMi, 'id')
  if (!gecerli) return { hata: 'Yedekte eksik veya hatalı kayıt var, bu yüzden yüklenmedi.' }
  return { yedek: { ...x, veriler } as unknown as Yedek }
}

export function veriOzeti(veriler: TumVeriler): string {
  return [
    `${veriler.besinler.length} besin`,
    `${veriler.tarifler.length} tarif`,
    `${veriler.ogunKayitlari.length} öğün kaydı`,
    `${veriler.hedefler.length} hedef`,
    `${veriler.hareketler.length} hareket`,
    `${veriler.sablonlar.length} şablon`,
    `${veriler.antrenmanlar.length} antrenman`,
    `${veriler.aktiviteler.length} aktivite`,
    `${veriler.vucutOlculeri.length} vücut ölçüsü`,
    `${veriler.suKayitlari.length} su kaydı`,
  ].join(', ')
}
