import { sayiGoster, sayiOku, sayiYaz } from './metin'
import type { VucutBilgisi, VucutOlcusu } from './veritabani'

export type OlcuAlani = 'kilo' | 'bel' | 'gun'
export type OlcuTaslagi = Record<OlcuAlani, string>
export type BilgiAlani = 'boy' | 'hedefKilo'
export type BilgiTaslagi = Record<BilgiAlani, string>

// Yalnızca yanlış yazılmış bir rakamı yakalamak için; sağlık önerisi değildir.
const SINIRLAR = {
  kilo: [20, 400, 'kg'],
  hedefKilo: [20, 400, 'kg'],
  bel: [30, 250, 'cm'],
  boy: [50, 250, 'cm'],
} as const

function oku(alan: keyof typeof SINIRLAR, yazi: string): { sayi: number } | { hata: string } {
  const [enAz, enCok, birim] = SINIRLAR[alan]
  const sayi = sayiOku(yazi)
  if (sayi === null) return { hata: 'Yalnızca sayı yaz. Örneğin 72,5' }
  if (sayi < enAz || sayi > enCok) return { hata: `${enAz} ile ${enCok} ${birim} arasında olmalı.` }
  return { sayi }
}

export function olcuTaslagiOlustur(olcu: VucutOlcusu | null, bugun: string): OlcuTaslagi {
  if (!olcu) return { kilo: '', bel: '', gun: bugun }
  return { kilo: sayiYaz(olcu.kilo), bel: olcu.bel === null ? '' : sayiYaz(olcu.bel), gun: olcu.gun }
}

export function olcuyuDenetle(
  taslak: OlcuTaslagi,
  bugun: string,
): { olcu: VucutOlcusu } | { hatalar: Partial<OlcuTaslagi> } {
  const hatalar: Partial<OlcuTaslagi> = {}
  const kilo = taslak.kilo.trim() ? oku('kilo', taslak.kilo) : { hata: 'Kilonu yaz.' }
  const bel = taslak.bel.trim() ? oku('bel', taslak.bel) : { sayi: null }
  if ('hata' in kilo) hatalar.kilo = kilo.hata
  if ('hata' in bel) hatalar.bel = bel.hata
  if (!taslak.gun) hatalar.gun = 'Günü seç.'
  else if (taslak.gun > bugun) hatalar.gun = 'Gelecek bir gün seçilemez.'
  if ('hata' in kilo || 'hata' in bel || hatalar.gun) return { hatalar }
  return { olcu: { gun: taslak.gun, kilo: kilo.sayi, bel: bel.sayi } }
}

export function bilgiTaslagiOlustur(bilgi: VucutBilgisi | undefined): BilgiTaslagi {
  const yaz = (sayi: number | null | undefined) => (sayi == null ? '' : sayiYaz(sayi))
  return { boy: yaz(bilgi?.boy), hedefKilo: yaz(bilgi?.hedefKilo) }
}

/** İkisi de boş bırakılabilir. */
export function bilgiyiDenetle(
  taslak: BilgiTaslagi,
): { bilgi: Omit<VucutBilgisi, 'kimlik'> } | { hatalar: Partial<BilgiTaslagi> } {
  const boy = taslak.boy.trim() ? oku('boy', taslak.boy) : { sayi: null }
  const hedef = taslak.hedefKilo.trim() ? oku('hedefKilo', taslak.hedefKilo) : { sayi: null }
  if ('hata' in boy || 'hata' in hedef) {
    return {
      hatalar: {
        ...('hata' in boy && { boy: boy.hata }),
        ...('hata' in hedef && { hedefKilo: hedef.hata }),
      },
    }
  }
  return { bilgi: { boy: boy.sayi, hedefKilo: hedef.sayi } }
}

/** Örneğin "82,4 kg, bel 88 cm" */
export function olcuYazisi({ kilo, bel }: VucutOlcusu): string {
  return `${sayiGoster(kilo)} kg${bel === null ? '' : `, bel ${sayiGoster(bel)} cm`}`
}

/** Kadranın altındaki yazı. Fark, ekranda görünen yuvarlanmış sayılarla tutar. */
export function kiloDurumu(kilo: number, hedef: number): string {
  const onda = (sayi: number) => Math.round(sayi * 10)
  const fark = (onda(kilo) - onda(hedef)) / 10
  if (fark > 0) return `${sayiGoster(fark)} kg kaldı, hedef ${sayiGoster(hedef)} kg`
  if (fark < 0) return `Hedefinin ${sayiGoster(-fark)} kg altındasın`
  return `Hedefindesin: ${sayiGoster(hedef)} kg`
}

export interface Kadran {
  /** Açılar derecedir; 0 en üst, artılar sağdadır. */
  cizgiler: { aci: number; yazi: string | null }[]
  /** null: hedef girilmemiş */
  hedefAcisi: number | null
}

/** Kadranda kilonun iki yanında görünen açı */
const EN_COK_ACI = 68

/** [iki yana kaç kg, sayı yazılan aralık, küçük çizgi aralığı (onda bir kg)] */
const OLCEKLER = [
  [4, 1, 2],
  [10, 2, 5],
  [20, 5, 10],
  [50, 10, 20],
  [400, 100, 200],
] as const

/** Terazinin kadranı: kilo tam ortadadır. Hedef uzaksa ölçek, onu da gösterecek kadar genişler. */
export function kadranHesapla(kilo: number, hedef: number | null): Kadran {
  const uzaklik = hedef === null ? 0 : Math.abs(hedef - kilo)
  const [yan, sayiAraligi, cizgiAraligi] =
    OLCEKLER.find(([genislik]) => uzaklik <= genislik * 0.95) ?? OLCEKLER.at(-1)!
  const aci = (deger: number) => ((deger - kilo) / yan) * EN_COK_ACI
  const cizgiler: Kadran['cizgiler'] = []
  const ilk = Math.max(0, Math.ceil(((kilo - yan) * 10) / cizgiAraligi))
  // Onda birlerle sayılır; ondalık toplamada küçük hatalar birikmesin.
  for (let onda = ilk * cizgiAraligi; onda <= (kilo + yan) * 10; onda += cizgiAraligi) {
    const sayili = onda % (sayiAraligi * 10) === 0
    cizgiler.push({ aci: aci(onda / 10), yazi: sayili ? String(onda / 10) : null })
  }
  return { cizgiler, hedefAcisi: hedef === null ? null : aci(hedef) }
}
