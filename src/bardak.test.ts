import { describe, expect, it } from 'vitest'
import { BARDAK_BOYU, bardagiDoldur, TASMA_PAYI } from './bardak'

const bos = { kahvalti: 0, ogle: 0, aksam: 0, ara: 0 }
const enUst = (katmanlar: { ust: number }[]) => Math.min(...katmanlar.map((katman) => katman.ust))

describe('bardagiDoldur', () => {
  it('her öğünü hedefteki payı kadar, sırayla üst üste koyar', () => {
    const katmanlar = bardagiDoldur({ kahvalti: 500, ogle: 1000, aksam: 0, ara: 250 }, 2500)
    expect(katmanlar.map((katman) => katman.tur)).toEqual(['kahvalti', 'ogle', 'aksam', 'ara'])
    const boylar = katmanlar.map((katman) => (katman.alt - katman.ust) / BARDAK_BOYU)
    ;[0.2, 0.4, 0, 0.1].forEach((pay, sira) => expect(boylar[sira]).toBeCloseTo(pay))
    expect(katmanlar[0].alt).toBe(BARDAK_BOYU)
    katmanlar.slice(1).forEach((katman, sira) => expect(katman.alt).toBe(katmanlar[sira].ust))
  })

  it('hedef tam dolunca çizgiye değer', () => {
    expect(enUst(bardagiDoldur({ ...bos, ogle: 1200, aksam: 800 }, 2000))).toBeCloseTo(0)
  })

  it('hedef az aşılınca çizgiyi geçer', () => {
    expect(enUst(bardagiDoldur({ ...bos, ogle: 2040 }, 2000))).toBeCloseTo(-0.02 * BARDAK_BOYU)
  })

  it('hedef çok aşılsa da bardaktan taşmaz ve öğünlerin oranı korunur', () => {
    const katmanlar = bardagiDoldur({ ...bos, kahvalti: 3000, ogle: 6000 }, 2000)
    expect(enUst(katmanlar)).toBeCloseTo(-TASMA_PAYI)
    const [kahvalti, ogle] = katmanlar.map((katman) => katman.alt - katman.ust)
    expect(ogle / kahvalti).toBeCloseTo(2)
  })

  it('hedef yokken yalnızca öğünlerin payını gösterir', () => {
    const az = bardagiDoldur({ ...bos, kahvalti: 100, ogle: 300 }, undefined)
    const cok = bardagiDoldur({ ...bos, kahvalti: 1000, ogle: 3000 }, undefined)
    az.forEach((katman, sira) => expect(katman.ust).toBeCloseTo(cok[sira].ust))
    expect(enUst(az)).toBeGreaterThan(0)
  })

  it.each([undefined, 2000])('boş günde bardak boştur (hedef: %s)', (hedef) => {
    expect(enUst(bardagiDoldur(bos, hedef))).toBe(BARDAK_BOYU)
  })

  it('kalorisiz yiyecekler bardağı bozmaz', () => {
    const katmanlar = bardagiDoldur({ ...bos, ara: 0 }, undefined)
    expect(katmanlar.every((katman) => Number.isFinite(katman.ust))).toBe(true)
  })
})
