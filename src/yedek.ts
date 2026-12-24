import { gunYaz } from './gun'
import { SURUM, type TumVeriler } from './veritabani'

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

function gunMu(x: unknown): boolean {
  if (!yaziMi(x) || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false
  const [yil, ay, gun] = x.split('-').map(Number)
  return gunYaz(new Date(yil!, ay! - 1, gun)) === x
}

const degerlerMi = (x: unknown) =>
  nesneMi(x) && sayiMi(x.kalori) && sayiMi(x.protein) && sayiMi(x.karbonhidrat) && sayiMi(x.yag)

const porsiyonMu = (x: unknown) =>
  x === null || (nesneMi(x) && yaziMi(x.ad) && sayiMi(x.miktar) && x.miktar > 0)

const besinVerisiMi = (x: unknown): x is Nesne =>
  nesneMi(x) && yaziMi(x.ad) && (x.birim === 'g' || x.birim === 'ml') && porsiyonMu(x.porsiyon)

const besinMi = (x: unknown) =>
  besinVerisiMi(x) &&
  yaziMi(x.id) &&
  typeof x.favori === 'boolean' &&
  (x.degerler === null || degerlerMi(x.degerler))

function ogunKaydiMi(x: unknown): boolean {
  if (!nesneMi(x) || !nesneMi(x.miktar)) return false
  const { kopya, miktar } = x
  return (
    yaziMi(x.id) &&
    sayiMi(x.eklenme) &&
    gunMu(x.gun) &&
    ['kahvalti', 'ogle', 'aksam', 'ara'].includes(x.ogun as string) &&
    yaziMi(x.besinId) &&
    besinVerisiMi(kopya) &&
    degerlerMi(kopya.degerler) &&
    (miktar.tur === 'birim' || (miktar.tur === 'porsiyon' && kopya.porsiyon !== null)) &&
    sayiMi(miktar.sayi) &&
    degerlerMi(x.toplam)
  )
}

const hedefMi = (x: unknown) => nesneMi(x) && gunMu(x.baslangic) && degerlerMi(x)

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
  let { besinler } = veriler
  if (surum < 5 && Array.isArray(besinler)) {
    besinler = besinler.map((besin) => (nesneMi(besin) ? { ...besin, favori: false } : besin))
  }
  return { ...veriler, besinler }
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
    tabloMu(veriler.ogunKayitlari, ogunKaydiMi, 'id') &&
    tabloMu(veriler.hedefler, hedefMi, 'baslangic')
  if (!gecerli) return { hata: 'Yedekte eksik veya hatalı kayıt var, bu yüzden yüklenmedi.' }
  return { yedek: { ...x, veriler } as unknown as Yedek }
}

export function veriOzeti({ besinler, ogunKayitlari, hedefler }: TumVeriler): string {
  return `${besinler.length} besin, ${ogunKayitlari.length} öğün kaydı, ${hedefler.length} hedef`
}
