import { acigiDegerlendir } from './kaloriAcigi'
import { Ikon } from './Ikon'
import { kaloriGoster } from './metin'
import type { Hedef, OgunKaydi } from './veritabani'

export const OGUNLER_TAMAM_KIMLIGI = 'ogunler-tamam'

interface Ozellikler {
  kayitlar: OgunKaydi[]
  hedef: Hedef | null
  tamam: boolean
  bugunMu: boolean
  degistir: (tamam: boolean) => void
}

/** Günün hedefi kalori açığıysa öğünlerin altında çıkar; değerlendirmeyi kullanıcı başlatır. */
export function OgunlerTamam({ kayitlar, hedef, tamam, bugunMu, degistir }: Ozellikler) {
  const sonuc = acigiDegerlendir(kayitlar, hedef)
  if (sonuc.durum === 'hedefsiz' || sonuc.durum === 'kayitsiz') {
    return (
      <p className="ogunler-tamam soluk" id={OGUNLER_TAMAM_KIMLIGI}>
        {sonuc.durum === 'kayitsiz'
          ? 'Kalori açığı: Henüz öğün kaydı yok.'
          : bugunMu
            ? 'Kalori açığı: Önce günlük kalori hedefini gir.'
            : 'Kalori açığı: O gün için kalori hedefi yok.'}
      </p>
    )
  }
  if (!tamam || !('toplam' in sonuc)) {
    return (
      <button
        type="button"
        className="ikincil"
        id={OGUNLER_TAMAM_KIMLIGI}
        onClick={() => degistir(true)}
      >
        {bugunMu ? 'Bugünkü öğünlerim tamam' : 'O günkü öğünlerim tamam'}
      </button>
    )
  }
  return (
    <div className="ogunler-tamam" id={OGUNLER_TAMAM_KIMLIGI}>
      <p role="status">
        {sonuc.durum === 'aralikta' && <strong>Kalori açığı hedefin tamam</strong>}
        <span>
          Toplam {kaloriGoster(sonuc.toplam)} kcal, hedef aralığı {kaloriGoster(sonuc.enAz)}-
          {kaloriGoster(sonuc.enCok)}
        </span>
      </p>
      <button type="button" onClick={() => degistir(false)}>
        <Ikon ad="geri" boyut={20} /> Geri al
      </button>
    </div>
  )
}
