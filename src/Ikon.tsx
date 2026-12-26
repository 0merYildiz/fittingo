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
