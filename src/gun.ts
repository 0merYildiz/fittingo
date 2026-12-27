// Günler "2026-01-31" biçiminde, telefonun yerel saatine göre tutulur.

export function gunYaz(tarih: Date): string {
  const ikiHane = (sayi: number) => String(sayi).padStart(2, '0')
  return `${tarih.getFullYear()}-${ikiHane(tarih.getMonth() + 1)}-${ikiHane(tarih.getDate())}`
}

export function gunOku(gun: string): Date {
  const [yil, ay, gunSayisi] = gun.split('-').map(Number)
  return new Date(yil!, ay! - 1, gunSayisi)
}

/** Pazartesi 0, pazar 6 */
export function haftaGunuSirasi(gun: string): number {
  return (gunOku(gun).getDay() + 6) % 7
}

export function gunEkle(gun: string, fark: number): string {
  const tarih = gunOku(gun)
  tarih.setDate(tarih.getDate() + fark)
  return gunYaz(tarih)
}

/** Örneğin "24 Aralık Perşembe, 18:05" */
export function tarihVeSaat(an: number, bugun: string): string {
  const tarih = new Date(an)
  const saat = tarih.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  return `${gunTarihi(gunYaz(tarih), bugun)}, ${saat}`
}

/** Örneğin "24 Aralık Perşembe"; başka bir yılsa yılı da yazar. */
export function gunTarihi(gun: string, bugun: string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
    year: gun.slice(0, 4) === bugun.slice(0, 4) ? undefined : 'numeric',
  }).format(gunOku(gun))
}
