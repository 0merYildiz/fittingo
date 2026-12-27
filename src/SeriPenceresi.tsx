import { Alev } from './AlevCizimi'
import { gunOku } from './gun'
import { haftaninGunleri } from './hafta'
import { Pencere } from './Pencere'
import { seriYazisi, type Seri } from './seri'

interface Ozellikler {
  bugun: string
  seri: Seri
  seviyeler: Map<string, number>
  kapat: () => void
}

/** Bugün'deki aleve dokununca açılan pencere */
export function SeriPenceresi({ bugun, seri, seviyeler, kapat }: Ozellikler) {
  const seviye = (gun: string) => seviyeler.get(gun) ?? 0
  const yazi = seriYazisi(seviye(bugun), seri.uzunluk)
  const gunAdi = (gun: string, weekday: 'short' | 'long') =>
    gunOku(gun).toLocaleDateString('tr-TR', { weekday })
  return (
    <Pencere baslikKimligi="seri-basligi" vazgec={kapat}>
      <div className="pencere-ici">
        <header className="ust">
          <h1 id="seri-basligi">Seri</h1>
        </header>
        <div className="kaydirilan seri-ici">
          <Alev seviye={seviye(bugun)} gunSayisi={seri.uzunluk} />
          <p className="gizli-yazi">Seri {seri.uzunluk} gün</p>
          <p className="seri-durumu">{yazi.durum}</p>
          <p className="soluk">{yazi.ek}</p>
          <ul className="seri-haftasi" aria-label="Bu hafta">
            {haftaninGunleri(bugun).map((gun) => (
              <li key={gun} className={gun === bugun ? 'bugunku' : gun > bugun ? 'gelecek' : undefined}>
                <Alev seviye={seviye(gun)} />
                <span aria-hidden="true">{gunAdi(gun, 'short')}</span>
                <span className="gizli-yazi">
                  {gunAdi(gun, 'long')}
                  {gun <= bugun && `, ${seviye(gun)} hedef tamam`}
                </span>
              </li>
            ))}
          </ul>
          <dl className="seri-kutulari">
            <div>
              <dd>{seri.enUzun} gün</dd>
              <dt>En uzun serin</dt>
            </div>
            <div>
              <dd>{seri.buAyTam} gün</dd>
              <dt>Bu ay üç hedef</dt>
            </div>
          </dl>
        </div>
        <div className="alt-islem alt-kenar">
          <button type="button" className="ikincil" onClick={kapat}>
            Kapat
          </button>
        </div>
      </div>
    </Pencere>
  )
}
