import { gunEkle, gunOku, gunTarihi, gunYaz } from './gun'
import { ayYazisi, haftaninGunleri, haftaYazisi } from './hafta'
import { sayiGoster } from './metin'
import type { VucutOlcusu } from './veritabani'

export const SURELER = {
  hafta: '1 hafta',
  ay1: '1 ay',
  ay3: '3 ay',
  ay6: '6 ay',
  yil: '1 yıl',
  tumu: 'Tümü',
}
export type Sure = keyof typeof SURELER

export const OLCU_TURLERI = { kilo: 'Kilo', bel: 'Bel' }
export type OlcuTuru = keyof typeof OLCU_TURLERI
export const BIRIMLER: Record<OlcuTuru, string> = { kilo: 'kg', bel: 'cm' }

/** Her basamak bir ölçü ya da bir haftanın veya ayın ortalamasıdır. */
export type Aralik = 'gun' | 'hafta' | 'ay'

export interface Basamak {
  /** Basamaktaki ilk ölçünün günü */
  gun: string
  deger: number
  olcuSayisi: number
}

const gunFarki = (ilk: string, son: string) =>
  Math.round((gunOku(son).getTime() - gunOku(ilk).getTime()) / 86_400_000)

/** Önceki ayların aynı günü; o ayda yoksa ayın son günü. */
function ayGeri(gun: string, ay: number): string {
  const tarih = gunOku(gun)
  const aySonu = new Date(tarih.getFullYear(), tarih.getMonth() - ay + 1, 0)
  aySonu.setDate(Math.min(tarih.getDate(), aySonu.getDate()))
  return gunYaz(aySonu)
}

/** Sürenin ilk günü; o gün de dahildir. null: başlangıç yok */
export function sureninBasi(sure: Sure, bugun: string): string | null {
  if (sure === 'tumu') return null
  if (sure === 'hafta') return gunEkle(bugun, -7)
  return ayGeri(bugun, { ay1: 1, ay3: 3, ay6: 6, yil: 12 }[sure])
}

const ortalama = (sayilar: number[]) => sayilar.reduce((a, b) => a + b, 0) / sayilar.length

/** Bugünle birlikte son 7 günün kilo ortalaması. Ölçülmeyen gün sayılmaz; hiç ölçü yoksa null. */
export function yediGunOrtalamasi(
  olculer: VucutOlcusu[],
  bugun: string,
): { kilo: number; olcuSayisi: number } | null {
  const ilk = gunEkle(bugun, -6)
  const kilolar = olculer.filter(({ gun }) => gun >= ilk && gun <= bugun).map(({ kilo }) => kilo)
  return kilolar.length > 0 ? { kilo: ortalama(kilolar), olcuSayisi: kilolar.length } : null
}

/** Bu kadar güne kadar her ölçü, sonrasında haftalar, daha da uzunda aylar basamak olur. */
const EN_COK_GUN = { gun: 100, hafta: 800 }

/**
 * Süredeki basamaklar, eskiden yeniye. Aralığı seçilen süre değil, içindeki ölçülerin
 * yayıldığı gün sayısı belirler; yeni başlayanın birkaç ölçüsü tek basamağa inmesin.
 */
export function basamaklariBul(
  olculer: VucutOlcusu[],
  tur: OlcuTuru,
  sure: Sure,
  bugun: string,
): { aralik: Aralik; basamaklar: Basamak[] } {
  const bas = sureninBasi(sure, bugun) ?? ''
  const noktalar = olculer
    .flatMap((olcu) => (olcu[tur] === null ? [] : [{ gun: olcu.gun, deger: olcu[tur] }]))
    .filter(({ gun }) => gun >= bas && gun <= bugun)
    .sort((a, b) => (a.gun < b.gun ? -1 : 1))
  if (noktalar.length === 0) return { aralik: 'gun', basamaklar: [] }

  const yayilma = gunFarki(noktalar[0]!.gun, noktalar.at(-1)!.gun)
  const aralik: Aralik =
    yayilma <= EN_COK_GUN.gun ? 'gun' : yayilma <= EN_COK_GUN.hafta ? 'hafta' : 'ay'
  const anahtar = {
    gun: (gun: string) => gun,
    hafta: (gun: string) => haftaninGunleri(gun)[0]!,
    ay: (gun: string) => gun.slice(0, 7),
  }[aralik]

  const gruplar = new Map<string, typeof noktalar>()
  for (const nokta of noktalar) {
    const grup = gruplar.get(anahtar(nokta.gun))
    if (grup) grup.push(nokta)
    else gruplar.set(anahtar(nokta.gun), [nokta])
  }
  const basamaklar = [...gruplar.values()].map((grup) => ({
    gun: grup[0]!.gun,
    deger: ortalama(grup.map(({ deger }) => deger)),
    olcuSayisi: grup.length,
  }))
  return { aralik, basamaklar }
}

const onda = (sayi: number) => Math.round(sayi * 10)

/** "−1,8", "+0,4" veya "0". Ekranda görünen yuvarlanmış iki sayının farkıdır. */
export function degisimYazisi(ilk: number, son: number): string {
  const fark = (onda(son) - onda(ilk)) / 10
  const sayi = sayiGoster(Math.abs(fark))
  return fark > 0 ? `+${sayi}` : fark < 0 ? `−${sayi}` : '0'
}

/** Seçili basamağın adı: "24 Aralık Perşembe", "21–27 Aralık ortalaması" */
export function basamakAdi({ gun }: Basamak, aralik: Aralik, bugun: string): string {
  if (aralik === 'gun') return gunTarihi(gun, bugun)
  const donem = aralik === 'hafta' ? haftaYazisi(haftaninGunleri(gun), bugun) : ayYazisi(gun, bugun)
  return `${donem} ortalaması`
}

export interface BasamakCizimi {
  /** 0 sol, 1 sağ kenar */
  basamaklar: { sol: number; sag: number; ust: number }[]
  /** 0 en üst, 1 en alt. null: hedef yok veya gösterilemeyecek kadar uzak */
  hedef: number | null
}

/** Dikeyde en az bu kadar kg veya cm gösterilir; küçük oynamalar uçurum gibi görünmesin. */
const EN_AZ_YUKSEKLIK = 2
/** Hedefi de sığdırmak için ölçek en çok bu kadar katına çıkar. */
const EN_COK_GENISLEME = 2.5

/** Basamakların yeri: genişliği gün sayısıyla, yüksekliği değerle orantılıdır. */
export function basamaklariYerlestir(
  basamaklar: Basamak[],
  hedef: number | null,
  bugun: string,
): BasamakCizimi {
  const ilkGun = basamaklar[0]!.gun
  const toplam = gunFarki(ilkGun, bugun) + 1
  // Bugünkü ölçü uzun sürede de seçilebilsin diye son basamağa en az bu kadar yer kalır.
  const kuyruk = basamaklar.length > 1 ? 0.06 : 0
  const x = (gun: string) => Math.min(gunFarki(ilkGun, gun) / toplam, 1) * (1 - kuyruk)

  const degerler = basamaklar.map(({ deger }) => deger)
  let alt = Math.min(...degerler)
  let ust = Math.max(...degerler)
  const eksik = Math.max(0, EN_AZ_YUKSEKLIK - (ust - alt)) / 2
  alt -= eksik
  ust += eksik
  const hedefSigar =
    hedef !== null &&
    Math.max(ust, hedef) - Math.min(alt, hedef) <= (ust - alt) * EN_COK_GENISLEME
  if (hedefSigar) {
    alt = Math.min(alt, hedef)
    ust = Math.max(ust, hedef)
  }
  const y = (deger: number) => (ust - deger) / (ust - alt)
  return {
    basamaklar: basamaklar.map(({ gun, deger }, sira) => ({
      sol: x(gun),
      sag: sira + 1 < basamaklar.length ? x(basamaklar[sira + 1]!.gun) : 1,
      ust: y(deger),
    })),
    hedef: hedefSigar ? y(hedef) : null,
  }
}
