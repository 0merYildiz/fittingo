import { gunEkle } from './gun'
import { tamamlananlar } from './hedefler'
import type { AdimHedefi, GunHedefi, Hedef, OgunKaydi, SuHedefi, SuKaydi } from './veritabani'

/** Bir günün seriye eklenmesi için tamamlanması gereken hedef sayısı */
const SERI_SINIRI = 2

export interface SeriKayitlari {
  adimHedefleri: AdimHedefi[]
  suHedefleri: SuHedefi[]
  suKayitlari: SuKaydi[]
  gunHedefleri: GunHedefi[]
  /** Günlük kalori hedefleri */
  hedefler: Hedef[]
  /** Öğünleri tamam denen günlerin kayıtları */
  ogunKayitlari: OgunKaydi[]
}

/** O gün geçerli olan hedef: o gün veya öncesinde başlayanların en yenisi */
function gecerliHedef<T extends { baslangic: string }>(hedefler: T[], gun: string): T | null {
  let sonuc: T | null = null
  for (const hedef of hedefler) {
    if (hedef.baslangic <= gun && (!sonuc || hedef.baslangic > sonuc.baslangic)) sonuc = hedef
  }
  return sonuc
}

function gunlereAyir<T extends { gun: string }>(kayitlar: T[]): Map<string, T[]> {
  const gunler = new Map<string, T[]>()
  for (const kayit of kayitlar) {
    const gunun = gunler.get(kayit.gun)
    if (gunun) gunun.push(kayit)
    else gunler.set(kayit.gun, [kayit])
  }
  return gunler
}

/** Her günün kaç hedefinin tamamlandığı. Listede olmayan günde hiçbiri tamam değildir. */
export function gunSeviyeleri(kayitlar: SeriKayitlari): Map<string, number> {
  const su = gunlereAyir(kayitlar.suKayitlari)
  const ogunler = gunlereAyir(kayitlar.ogunKayitlari)
  const gunHedefleri = new Map(kayitlar.gunHedefleri.map((hedef) => [hedef.gun, hedef]))
  const sonuc = new Map<string, number>()
  for (const gun of new Set([...su.keys(), ...gunHedefleri.keys()])) {
    const tamam = tamamlananlar({
      adimHedefi: gecerliHedef(kayitlar.adimHedefleri, gun),
      suHedefi: gecerliHedef(kayitlar.suHedefleri, gun),
      su: su.get(gun) ?? [],
      gunHedefi: gunHedefleri.get(gun) ?? null,
      kayitlar: ogunler.get(gun) ?? [],
      hedef: gecerliHedef(kayitlar.hedefler, gun),
    })
    sonuc.set(gun, Object.values(tamam).filter(Boolean).length)
  }
  return sonuc
}

export interface Seri {
  /** Bugüne kadar aralıksız süren gün sayısı */
  uzunluk: number
  enUzun: number
  /** Bu ay üç hedefin de tamamlandığı gün sayısı */
  buAyTam: number
}

export function seriyiHesapla(seviyeler: Map<string, number>, bugun: string): Seri {
  const sayilir = (gun: string) => gun <= bugun && (seviyeler.get(gun) ?? 0) >= SERI_SINIRI
  const geriSay = (gun: string) => {
    let uzunluk = 0
    for (let g = gun; sayilir(g); g = gunEkle(g, -1)) uzunluk++
    return uzunluk
  }
  // Bugün daha bitmedi: yetmiyorsa seri bozulmaz, dünkü yerinde durur.
  const uzunluk = geriSay(sayilir(bugun) ? bugun : gunEkle(bugun, -1))
  let enUzun = 0
  let buAyTam = 0
  for (const [gun, seviye] of seviyeler) {
    // Yalnızca serinin son gününden geriye sayılır.
    if (sayilir(gun) && !sayilir(gunEkle(gun, 1))) enUzun = Math.max(enUzun, geriSay(gun))
    if (seviye === 3 && gun <= bugun && gun.slice(0, 7) === bugun.slice(0, 7)) buAyTam++
  }
  return { uzunluk, enUzun, buAyTam }
}

const EKLI_SAYI = ['', "1'i", "2'si", "3'ü"]

/** Seri penceresinde alevin altındaki iki satır */
export function seriYazisi(bugunku: number, uzunluk: number): { durum: string; ek: string } {
  const eksik = SERI_SINIRI - bugunku
  return {
    durum: bugunku ? `Bugün 3 hedefin ${EKLI_SAYI[bugunku]} tamam` : 'Bugün henüz tamamlanan hedef yok',
    ek:
      bugunku === 3
        ? 'Alev bütünüyle yanıyor.'
        : bugunku === 2
          ? 'Serin sürüyor. Bir hedef daha, alev tamamlanır.'
          : uzunluk > 0
            ? `Seriyi sürdürmek için ${eksik} hedef daha.`
            : `${eksik} hedef daha tamamla, serin başlasın.`,
  }
}
