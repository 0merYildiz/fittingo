import { gunOku } from './gun'

interface Ozellikler {
  yarin: string
  /** Haftalık planda yarına seçilen hedef; seçilmediyse boş */
  metin: string
  kesin: boolean
  kesinlestir: () => void
  hedefSec: () => void
}

/** 22.00'den sonra Bugün ekranında çıkan, yarının hedefini onaylatan kart */
export function KesinlestirmeKarti({ yarin, metin, kesin, kesinlestir, hedefSec }: Ozellikler) {
  const gunAdi = gunOku(yarin).toLocaleDateString('tr-TR', { weekday: 'long' })
  if (metin && kesin) {
    return (
      <p className="kesin-kart" role="status">
        Yarın kesin: <strong>{metin}</strong>
      </p>
    )
  }
  return (
    <section className="kesin-kart" aria-label="Yarının hedefi">
      <p>
        Yarın {gunAdi}
        <strong>{metin || 'Henüz hedef seçmedin'}</strong>
      </p>
      {metin ? (
        <div className="ikili">
          <button type="button" className="ikincil" onClick={hedefSec}>
            Değiştir
          </button>
          <button type="button" className="ana-dugme" onClick={kesinlestir}>
            Kesinleştir
          </button>
        </div>
      ) : (
        <button type="button" className="ana-dugme" onClick={hedefSec}>
          Hedef seç
        </button>
      )}
    </section>
  )
}
