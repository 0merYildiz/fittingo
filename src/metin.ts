/** "3,5" veya "3.5" yazısını sayıya çevirir. Eksi, boş veya bozuk yazıda null verir. */
export function sayiOku(yazi: string): number | null {
  const temiz = yazi.trim()
  return /^\d+([.,]\d+)?$/.test(temiz) ? Number(temiz.replace(',', '.')) : null
}

/** Sayıyı düzenleme kutusuna yuvarlamadan, virgülle yazar. */
export function sayiYaz(sayi: number): string {
  return String(sayi).replace('.', ',')
}

const bicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })

/** Sayıyı ekranda göstermek için en çok bir ondalıkla yazar. */
export function sayiGoster(sayi: number): string {
  return bicim.format(sayi)
}

const tamSayiBicimi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 })

/** Yenen kaloriyi ve toplamları tam sayıyla yazar. */
export function kaloriGoster(kalori: number): string {
  return tamSayiBicimi.format(kalori)
}

/** Büyük-küçük harf ve Türkçe harf farkını kaldırır: "Çilek" ile "cilek" eşleşir. */
export function sadelestir(yazi: string): string {
  return yazi
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ı', 'i')
}

/** Aranan her kelime metnin içinde geçiyorsa true verir. */
export function aramayaUyar(metin: string, arama: string): boolean {
  const sadeMetin = sadelestir(metin)
  return sadelestir(arama)
    .split(/\s+/)
    .every((kelime) => sadeMetin.includes(kelime))
}
