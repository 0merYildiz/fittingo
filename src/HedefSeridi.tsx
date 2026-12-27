import type { ReactNode } from 'react'
import { Alev } from './AlevCizimi'
import { tamamlananlar, type GununHedefleri } from './hedefler'
import { Ikon } from './Ikon'
import { sayiGoster } from './metin'
import { BARDAK_ML, dolulukOrani, litreYazisi, suToplami } from './su'

interface Ozellikler {
  hedefler: GununHedefleri
  /** Süren serinin gün sayısı */
  seri: number
  seriyiAc: () => void
  /** Yeni hedef yalnızca bugünden itibaren seçilebilir; geçmişte yalnızca işaret değişir. */
  bugunMu: boolean
  isaretle: (isaret: { adimYapildi: boolean } | { yapildi: boolean }) => void
  bardakEkle: () => void
  surahiyiAc: () => void
  hedefleriAc: () => void
  /** Bugünün değişen hedefini yazdırır. */
  hedefSec: () => void
  /** Kalori açığı elle işaretlenmez; dokununca öğünlerin altındaki düğmeye götürür. */
  acigaGit: () => void
}

/** Bugün ekranında yan yana üç hedef: adım, su ve o güne seçilen hedef */
export function HedefSeridi(ozellikler: Ozellikler) {
  const { hedefler, seri, seriyiAc, bugunMu, isaretle, bardakEkle, surahiyiAc, hedefleriAc, hedefSec, acigaGit } = ozellikler
  const { adimHedefi, suHedefi, su, gunHedefi } = hedefler
  const tamam = tamamlananlar(hedefler)
  const tamamSayisi = Object.values(tamam).filter(Boolean).length
  const ml = suToplami(su)
  return (
    <section className="hedefler" aria-label="Hedefler">
      <header>
        <h2>Hedefler</h2>
        <span role="status">{tamamSayisi} / 3 tamam</span>
        <button type="button" aria-label={`Seri ${seri} gün`} onClick={seriyiAc}>
          <Alev seviye={tamamSayisi} />
          {seri} gün
        </button>
      </header>
      <div className="hedef-seridi">
        <ElleHedef
          tur="adim"
          ikon={<Ikon ad="yuruyus" boyut={24} />}
          ad="Adım"
          yazi={adimHedefi && `${sayiGoster(adimHedefi.adim)} adım`}
          yapildi={tamam.adim}
          bugunMu={bugunMu}
          isaretle={() => isaretle({ adimYapildi: !tamam.adim })}
          gir={hedefleriAc}
        />
        <div className={tamam.su ? 'hedef-kutusu su-hedef tamam' : 'hedef-kutusu su-hedef'}>
          <span
            className="su-dolgusu"
            style={{ transform: `scaleY(${dolulukOrani(ml, suHedefi?.ml)})` }}
            aria-hidden="true"
          />
          <button type="button" className="hedef-dugmesi" onClick={surahiyiAc}>
            <span className="hedef-ikonlari">
              <Ikon ad="surahi" boyut={24} />
              {tamam.su && <Ikon ad="onay" boyut={20} />}
            </span>
            <strong>{litreYazisi(ml)} litre</strong>
            <span>
              {suHedefi ? `hedef ${litreYazisi(suHedefi.ml)}` : bugunMu ? 'Hedef gir' : 'Hedef yok'}
              {tamam.su && <span className="gizli-yazi">, tamam</span>}
            </span>
          </button>
          <button
            type="button"
            className="bardak-dugmesi"
            aria-label={`Bir bardak su ekle, ${BARDAK_ML} ml`}
            onClick={bardakEkle}
          >
            <Ikon ad="arti" boyut={22} />
          </button>
        </div>
        <ElleHedef
          tur="degisen"
          ikon={<Ikon ad="hedef" boyut={24} />}
          ad="Günün hedefi"
          yazi={gunHedefi?.metin || null}
          yapildi={tamam.degisen}
          bugunMu={bugunMu}
          elle={!gunHedefi?.kaloriAcigi}
          isaretle={() =>
            gunHedefi?.kaloriAcigi ? acigaGit() : isaretle({ yapildi: !tamam.degisen })
          }
          gir={hedefSec}
        />
      </div>
      <button type="button" className="hedef-duzenle" onClick={hedefleriAc}>
        Hedefleri düzenle
      </button>
    </section>
  )
}

interface ElleHedefOzellikleri {
  tur: 'adim' | 'degisen'
  ikon: ReactNode
  ad: string
  /** Hedefin kendisi; girilmediyse null */
  yazi: string | null
  yapildi: boolean
  bugunMu: boolean
  /** false: işaret hesaplanır, dokunmakla değişmez. */
  elle?: boolean
  isaretle: () => void
  gir: () => void
}

/** Dokununca işaretlenen hedef. Girilmemişse dokununca hedef yazdırır. */
function ElleHedef({ tur, ikon, ad, yazi, yapildi, bugunMu, elle = true, isaretle, gir }: ElleHedefOzellikleri) {
  return (
    <div className={`hedef-kutusu ${tur}-hedef${yapildi ? ' tamam' : ''}`}>
      <button
        type="button"
        className="hedef-dugmesi"
        aria-pressed={yazi && elle ? yapildi : undefined}
        disabled={!yazi && !bugunMu}
        onClick={yazi ? isaretle : gir}
      >
        <span className="hedef-ikonlari">
          {ikon}
          {yazi && elle && (
            <span className="hedef-isareti">{yapildi && <Ikon ad="onay" boyut={18} />}</span>
          )}
          {!elle && yapildi && <Ikon ad="onay" boyut={20} />}
        </span>
        {/* Değişen hedefte yazının kendisi başlıktır. */}
        {tur === 'degisen' && yazi ? (
          <>
            <strong className="hedef-metni">{yazi}</strong>
            {!elle && yapildi && <span className="gizli-yazi">, tamam</span>}
          </>
        ) : (
          <>
            <strong>{ad}</strong>
            <span>{yazi ?? (bugunMu ? 'Hedef gir' : 'Hedef yok')}</span>
          </>
        )}
      </button>
    </div>
  )
}
