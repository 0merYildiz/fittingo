/** Kendi çizgi ikonlarımız. Rengini yazıdan alır, ekran okuyucuya görünmez. */
const YOLLAR = {
  kahvalti: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4.5 9.5l2 2M19.5 9.5l-2 2',
  ogle: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4',
  aksam: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  ara: 'M12 8c-2-2-7-1.5-7 4 0 4.5 3 8.5 5 8.5 1 0 1.2-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.5 0-5.5-5-6-7-4zM12 8c0-2 1-4 3-4.5',
  arti: 'M12 5v14M5 12h14',
  sol: 'M15 5l-7 7 7 7',
  sag: 'M9 5l7 7-7 7',
  asagi: 'M6 9l6 6 6-6',
  yukari: 'M6 15l6-6 6 6',
  carpi: 'M6 6l12 12M18 6 6 18',
  onay: 'M5 12.5l4.5 4.5L19 7.5',
  bugun: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M8 3v4M16 3v4',
  besinler: 'M3 11h18a9 9 0 0 1-6 8.5H9A9 9 0 0 1 3 11zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4',
  antrenman: 'M8 12h8M5 7v10M8 6v12M16 6v12M19 7v10M2.5 10v4M21.5 10v4',
  yildiz: 'M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z',
  buyutec: 'M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M16 16l4.5 4.5',
  yemek: 'M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 12h2M19 12h2M4 10h16M12 10V8M9 5c0-1 1-1 1-2M14 5c0-1 1-1 1-2',
  sut: 'M9 3h6M10 3v4l-3 4v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8l-3-4V3M7 14h10',
  yumurta: 'M12 3c3.5 0 6.5 5.5 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.5 8.5 3 12 3z',
  et: 'M13 15.5c-3.5 1-7-2.5-6-6C8 5.5 12 3 16 3.5c3.5.5 5 3.5 4.5 6.5-.5 3.5-3.5 4.8-7.5 5.5zM8.5 15.5l-3 3M5.5 18.5a1.8 1.8 0 1 0-2 1.5 1.8 1.8 0 1 0 2-1.5z',
  balik: 'M3 12c3-5 10-7 15-1l3-3v8l-3-3c-5 6-12 4-15-1zM7.5 11.5h.01',
  bakla: 'M5 6c0 8 5 13 14 13 1-3-.5-5-3-5.5-4-.8-6-3-6.5-6.5C9 4.5 6 4 5 6zM8.5 9.5h.01M11 13h.01M15 16h.01',
  ekmek: 'M6 11a4 4 0 0 1 1-7h10a4 4 0 0 1 1 7v8a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM10 9v3M14 9v3',
  sebze: 'M14 9.5c2 2 .5 4-1.5 5.5L4 20l5-8.5c1.5-2 3-4 5-2zM14.5 9.5 17 4M14.5 9.5 20 7M9.5 12.5l1.5 1.5',
  yemis: 'M5 10h14c0 6-3 10-7 11-4-1-7-5-7-11zM4 10c0-3 3-5 8-5s8 2 8 5zM12 5V3',
  yag: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5',
  tatli: 'M4 12h16v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 15.5c2 2 4 2 5.3 0 1.4 2 4 2 5.4 0 1.3 2 3.3 2 5.3 0M12 12V8M12 5h.01',
  icecek: 'M6 8h12l-1.5 12h-9zM5 8h14M12 8l2-5h3',
  diger: 'M4 7h16M4 12h16M4 17h16',
}

export type IkonAdi = keyof typeof YOLLAR

export function Ikon({ ad, boyut = 24 }: { ad: IkonAdi; boyut?: number }) {
  return (
    <svg className="ikon" aria-hidden="true" width={boyut} height={boyut} viewBox="0 0 24 24">
      <path d={YOLLAR[ad]} />
    </svg>
  )
}
