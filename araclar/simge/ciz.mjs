// Uygulama simgesini çizer: dengede duran dört taş, gece zemininde.
// Kitaplık kullanmaz; ışığı ve gölgeyi her nokta için kendisi hesaplar, PNG'yi kendisi yazar.
// Çalıştırma: node araclar/simge/ciz.mjs <boyut> <dosya.png> [maske]
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const [boyutYazisi, dosya, maske] = process.argv.slice(2)
const BOYUT = Number(boyutYazisi)
/** Kenarlar yumuşak olsun diye her nokta bu sayının karesi kadar kez hesaplanır. */
const ORNEK = BOYUT >= 512 ? 3 : 5
/** Android simgeyi daire kesebilir; maskeli hâlde taşlar ortada, daha küçük durur. */
const KADRAJ = maske ? 0.36 : 0.262
const ORTA = maske ? 0.06 : 0.04

const ZEMIN = [0.075, 0.12, 0.2]
const ZEMIN_Y = -1.47
const KAMERA = [0, 0.35, 7.2]
// Merkez, yarıçaplar, eğim ve renk; alttan yukarı
const TASLAR = [
  { c: [0, -0.96, 0], r: [1.32, 0.52, 1.0], egim: 0.03, renk: [0.24, 0.46, 0.62] },
  { c: [0.1, -0.1, 0], r: [0.98, 0.42, 0.8], egim: -0.09, renk: [0.88, 0.4, 0.29] },
  { c: [-0.07, 0.61, 0], r: [0.68, 0.34, 0.6], egim: 0.1, renk: [0.93, 0.87, 0.77] },
  { c: [0.05, 1.29, 0], r: [0.38, 0.37, 0.38], egim: 0, renk: [0.95, 0.64, 0.17] },
].map((tas) => ({ ...tas, sin: Math.sin(tas.egim), cos: Math.cos(tas.egim) }))

const birim = (v) => v.map((x) => x / Math.hypot(...v))
const carp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const ilerle = (p, d, t) => [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]
const ISIK = birim([-0.55, 0.9, 0.62])

/** Noktaya en yakın yüzeyin uzaklığı; `enYakin` hangi taş olduğunu tutar, -1 zemindir. */
let enYakin = -1
function uzaklik([x, y, z]) {
  let d = y - ZEMIN_Y
  enYakin = -1
  for (let i = 0; i < TASLAR.length; i++) {
    const { c, r, sin, cos } = TASLAR[i]
    const px = x - c[0]
    const py = y - c[1]
    const a = (px * cos + py * sin) / r[0]
    const b = (py * cos - px * sin) / r[1]
    const g = z / r[2]
    const k0 = Math.hypot(a, b, g)
    const k1 = Math.hypot(a / r[0], b / r[1], g / r[2])
    const e = k1 < 1e-6 ? -r[1] : (k0 * (k0 - 1)) / k1
    if (e < d) {
      d = e
      enYakin = i
    }
  }
  return d
}

function golge(p, n) {
  let isik = 1
  for (let s = 0.03, i = 0; i < 60 && s < 6; i++) {
    const h = uzaklik(ilerle(ilerle(p, n, 0.01), ISIK, s))
    isik = Math.min(isik, (3.2 * h) / s)
    if (isik < 0.002) return 0
    s += Math.min(0.16, Math.max(0.03, h * 0.7))
  }
  return isik
}

function renkBul(u, v) {
  const d = birim([u * KADRAJ, v * KADRAJ + (ORTA - 0.37) / 7.2, -1])
  let t = 4
  for (let i = 0; i < 160; i++) {
    const h = uzaklik(ilerle(KAMERA, d, t))
    if (h < 0.0006 * t) break
    t += h * 0.9
    if (t > 16) return ZEMIN
  }
  const p = ilerle(KAMERA, d, t)
  uzaklik(p)
  const tas = TASLAR[enYakin]
  const e = 0.001
  const n = birim([
    uzaklik([p[0] + e, p[1], p[2]]) - uzaklik([p[0] - e, p[1], p[2]]),
    uzaklik([p[0], p[1] + e, p[2]]) - uzaklik([p[0], p[1] - e, p[2]]),
    uzaklik([p[0], p[1], p[2] + e]) - uzaklik([p[0], p[1], p[2] - e]),
  ])
  const g = golge(p, n)
  // Taşların birbirine değdiği yerler koyulaşır.
  let temas = 0
  for (let i = 1; i < 6; i++) temas += (i * 0.07 - uzaklik(ilerle(p, n, i * 0.07))) * 0.62 ** i
  temas = Math.max(0, 1 - 2.1 * temas)
  if (!tas) {
    const s = (0.58 + 0.42 * g) * (0.55 + 0.45 * temas)
    const uzak = Math.min(1, Math.max(0, (t - 7) / 5))
    return ZEMIN.map((x) => x * (s + (1 - s) * uzak))
  }
  const dik = Math.max(0, carp(n, ISIK)) * g
  const ust = 0.5 + 0.5 * n[1]
  const kenar = (1 + carp(n, d)) ** 3
  const parilti = Math.max(0, carp(n, birim(ISIK.map((x, i) => x - d[i])))) ** 38 * g * 0.16
  return tas.renk.map(
    (x, i) =>
      x * (dik * 0.66 + (0.42 + 0.24 * ust) * temas) +
      (1 - ust) * 0.2 * ZEMIN[i] * temas +
      kenar * 0.1 +
      parilti,
  )
}

const satir = BOYUT * 3 + 1
const ham = Buffer.alloc(BOYUT * satir)
for (let y = 0; y < BOYUT; y++) {
  for (let x = 0; x < BOYUT; x++) {
    const toplam = [0, 0, 0]
    for (let a = 0; a < ORNEK * ORNEK; a++) {
      const u = (x + ((a % ORNEK) + 0.5) / ORNEK) / BOYUT
      const v = (y + (Math.floor(a / ORNEK) + 0.5) / ORNEK) / BOYUT
      renkBul(u * 2 - 1, 1 - v * 2).forEach((deger, i) => (toplam[i] += Math.min(1, deger)))
    }
    toplam.forEach((t, i) => (ham[y * satir + 1 + x * 3 + i] = Math.round((t / ORNEK ** 2) * 255)))
  }
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
const sayi = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n >>> 0)
  return b
}
function parca(ad, veri) {
  const govde = Buffer.concat([Buffer.from(ad), veri])
  let crc = 0xffffffff
  for (const b of govde) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8)
  return Buffer.concat([sayi(veri.length), govde, sayi(~crc)])
}
writeFileSync(
  dosya,
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    parca('IHDR', Buffer.concat([sayi(BOYUT), sayi(BOYUT), Buffer.from([8, 2, 0, 0, 0])])),
    parca('IDAT', deflateSync(ham, { level: 9 })),
    parca('IEND', Buffer.alloc(0)),
  ]),
)
