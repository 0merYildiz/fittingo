import { useEffect, useRef, useState, type FormEvent } from 'react'
import { sablonunHareketleri } from './antrenman'
import {
  antrenmaniBitir,
  gecenSefer,
  hareketiCikar,
  hareketleriEkle,
  setDuzelt,
  setEkle,
  setiDenetle,
  setlerYazisi,
  setSayisi,
  setSil,
  setTaslagiOlustur,
  setYazisi,
  sureYazisi,
  type SetTaslagi,
} from './antrenmanKaydi'
import { AntrenmanNotu } from './AntrenmanNotu'
import { AntrenmanTuruSecimi } from './AntrenmanTuruSecimi'
import { FormAlti, useFormIslemi } from './FormAlti'
import { BosListe } from './BosListe'
import { gunTarihi, gunYaz, tarihVeSaat } from './gun'
import { HareketSecimi } from './HareketSecimi'
import { Pencere, Soru } from './Pencere'
import {
  antrenmanDegistir,
  antrenmanSil,
  type Antrenman,
  type AntrenmanHareketi,
  type Hareket,
  type HareketTuru,
  type SetKaydi,
} from './veritabani'

type SetSayilari = Pick<SetKaydi, 'agirlik' | 'tekrar'>

interface Ozellikler {
  antrenman: Antrenman
  /** Geçen seferi bulmak için bütün antrenmanlar */
  antrenmanlar: Antrenman[]
  hareketler: Hareket[]
  hareketEklendi: () => Promise<void>
  /** Her değişiklik anında kaydedildiği için kapatmak hiçbir şeyi kaybettirmez. */
  kapat: () => void
}

type AcikSoru = { tur: 'bitir' } | { tur: 'sil' } | { tur: 'cikar'; hareket: AntrenmanHareketi }

/** Süren antrenmanda set girilir; bitmiş antrenmanın setleri de burada düzeltilir. */
export function AntrenmanPenceresi({
  antrenman: ilk,
  antrenmanlar,
  hareketler,
  hareketEklendi,
  kapat,
}: Ozellikler) {
  const [antrenman, setAntrenman] = useState(ilk)
  const [soru, setSoru] = useState<AcikSoru>()
  const [seciliSet, setSeciliSet] = useState<{ hareket: AntrenmanHareketi; sira: number }>()
  // undefined: seçim kapalı
  const [eklenecekler, setEklenecekler] = useState<string[]>()
  const [hata, setHata] = useState('')
  const [mesgul, setMesgul] = useState(false)
  const baslik = useRef<HTMLHeadingElement>(null)
  const suruyor = antrenman.bitis === null

  // Açılınca klavye çıkmasın diye ilk kutu yerine başlık seçilir.
  useEffect(() => baslik.current?.focus(), [])

  async function calistir(islem: () => Promise<void>): Promise<boolean> {
    if (mesgul) return false
    setMesgul(true)
    setHata('')
    try {
      await islem()
      return true
    } catch {
      setHata('Kaydedilemedi. Yeniden dene.')
      return false
    } finally {
      setMesgul(false)
      setSoru(undefined)
    }
  }

  const degistir = async (degisim: (onceki: Antrenman) => Antrenman) =>
    setAntrenman(await antrenmanDegistir(antrenman.id, degisim))

  const sil = async () => {
    await antrenmanSil(antrenman.id)
    kapat()
  }

  const setler = setSayisi(antrenman)

  return (
    <>
      <Pencere baslikKimligi="antrenman-basligi" vazgec={kapat}>
        <div className="pencere-ici">
          <header className="ust">
            <h1 id="antrenman-basligi" ref={baslik} tabIndex={-1}>
              {antrenman.ad}
            </h1>
            <p className="soluk antrenman-zamani">
              {tarihVeSaat(antrenman.baslangic, gunYaz(new Date()))}
              {antrenman.bitis !== null && `, ${sureYazisi(antrenman.bitis - antrenman.baslangic)}`}
            </p>
          </header>

          <div className="kaydirilan">
            <AntrenmanNotu not={antrenman.not} />
            {antrenman.hareketler.length === 0 && (
              <BosListe ikon="antrenman" yazi="Henüz hareket yok. İlkini aşağıdan ekle." />
            )}
            {antrenman.hareketler.map((hareket) => (
              <HareketKarti
                key={hareket.hareketId}
                hareket={hareket}
                gecen={gecenSefer(hareket.hareketId, antrenman, antrenmanlar)}
                mesgul={mesgul}
                setSec={(sira) => setSeciliSet({ hareket, sira })}
                cikar={
                  suruyor
                    ? () => {
                        if (hareket.setler.length > 0) setSoru({ tur: 'cikar', hareket })
                        else {
                          void calistir(() =>
                            degistir((onceki) => hareketiCikar(onceki, hareket.hareketId)),
                          )
                        }
                      }
                    : undefined
                }
                ekle={(sayilar) =>
                  calistir(() =>
                    degistir((onceki) =>
                      setEkle(onceki, hareket.hareketId, { ...sayilar, zaman: Date.now() }),
                    ),
                  )
                }
              />
            ))}
            {suruyor && (
              <button
                type="button"
                className="ikincil hareket-ekle"
                onClick={() => setEklenecekler([])}
              >
                Hareket ekle
              </button>
            )}
            <AntrenmanTuruSecimi
              secili={antrenman.tur}
              sec={(tur) => void calistir(() => degistir((onceki) => ({ ...onceki, tur })))}
            />
            <button type="button" className="sil-dugmesi" onClick={() => setSoru({ tur: 'sil' })}>
              Antrenmanı sil
            </button>
          </div>

          <div className="alt-islem alt-kenar">
            {hata && (
              <p className="hata" role="alert">
                {hata}
              </p>
            )}
            {soru?.tur === 'cikar' ? (
              <Soru
                yazi={`"${soru.hareket.ad}" ve ${soru.hareket.setler.length} seti bu antrenmandan silinsin mi?`}
                onayYazisi="Sil"
                mesgul={mesgul}
                geriDon={() => setSoru(undefined)}
                onayla={() =>
                  void calistir(() =>
                    degistir((onceki) => hareketiCikar(onceki, soru.hareket.hareketId)),
                  )
                }
              />
            ) : soru?.tur === 'sil' || (soru?.tur === 'bitir' && setler === 0) ? (
              <Soru
                yazi={
                  soru.tur === 'bitir'
                    ? 'Hiç set girmedin. Antrenman silinsin mi?'
                    : 'Bu antrenman ve bütün setleri silinsin mi? Geri alınamaz.'
                }
                onayYazisi="Sil"
                mesgul={mesgul}
                geriDon={() => setSoru(undefined)}
                onayla={() => void calistir(sil)}
              />
            ) : soru?.tur === 'bitir' ? (
              <div role="alertdialog" aria-label="Antrenman bitsin mi?">
                <p>
                  Antrenman {setler} setle bitsin mi?
                  {antrenman.hareketler.some((hareket) => hareket.setler.length === 0) &&
                    ' Set girmediğin hareketler kayda girmez.'}
                </p>
                <div className="ikili">
                  <button type="button" className="ikincil" onClick={() => setSoru(undefined)}>
                    Geri dön
                  </button>
                  <button
                    type="button"
                    className="ana-dugme"
                    disabled={mesgul}
                    onClick={() =>
                      void calistir(async () => {
                        await antrenmanDegistir(antrenman.id, (onceki) =>
                          antrenmaniBitir(onceki, Date.now()),
                        )
                        kapat()
                      })
                    }
                  >
                    Bitir
                  </button>
                </div>
              </div>
            ) : suruyor ? (
              <div className="ikili sagi-genis">
                <button type="button" className="ikincil" onClick={kapat}>
                  Ara ver
                </button>
                <button
                  type="button"
                  className="ana-dugme"
                  onClick={() => setSoru({ tur: 'bitir' })}
                >
                  Antrenmanı bitir
                </button>
              </div>
            ) : (
              <button type="button" className="ikincil" onClick={kapat}>
                Kapat
              </button>
            )}
          </div>
        </div>
      </Pencere>

      {seciliSet && (
        <SetFormu
          hareket={seciliSet.hareket}
          sira={seciliSet.sira}
          silinemez={!suruyor && setler === 1}
          kapat={() => setSeciliSet(undefined)}
          duzelt={async (sayilar) => {
            await degistir((onceki) =>
              setDuzelt(onceki, seciliSet.hareket.hareketId, seciliSet.sira, sayilar),
            )
            setSeciliSet(undefined)
          }}
          sil={async () => {
            await degistir((onceki) =>
              setSil(onceki, seciliSet.hareket.hareketId, seciliSet.sira),
            )
            setSeciliSet(undefined)
          }}
        />
      )}
      {eklenecekler && (
        <HareketSecimi
          hareketler={hareketler}
          gizliler={antrenman.hareketler.map(({ hareketId }) => hareketId)}
          secililer={eklenecekler}
          degistir={(id) =>
            setEklenecekler((onceki = []) =>
              onceki.includes(id) ? onceki.filter((diger) => diger !== id) : [...onceki, id],
            )
          }
          hareketEklendi={hareketEklendi}
          kapat={() => {
            const yeniler = sablonunHareketleri(eklenecekler, hareketler)
            setEklenecekler(undefined)
            if (yeniler.length > 0) {
              void calistir(() => degistir((onceki) => hareketleriEkle(onceki, yeniler)))
            }
          }}
        />
      )}
    </>
  )
}

interface KartOzellikleri {
  hareket: AntrenmanHareketi
  /** undefined: hareket ilk kez yapılıyor */
  gecen: ReturnType<typeof gecenSefer>
  mesgul: boolean
  setSec: (sira: number) => void
  cikar?: () => void
  ekle: (sayilar: SetSayilari) => Promise<boolean>
}

/** Hareketin girilen setleri ve yeni setin kutuları. */
function HareketKarti({ hareket, gecen, mesgul, setSec, cikar, ekle }: KartOzellikleri) {
  const { hareketId, ad, tur, hedef, setler } = hareket
  // Yeni set, bu antrenmandaki son setin sayılarıyla dolu gelir; ilk set geçen seferin ilk setiyle.
  const [taslak, setTaslak] = useState(() => setTaslagiOlustur(setler.at(-1) ?? gecen?.setler[0]))
  const [hata, setHata] = useState<{ alan: keyof SetTaslagi; hata: string }>()

  function gonder(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = setiDenetle(taslak, tur)
    if ('hata' in sonuc) setHata(sonuc)
    else void ekle(sonuc.set)
  }

  return (
    <section className="hareket-karti" aria-label={ad}>
      <div className="ogun-basligi">
        <h2>{ad}</h2>
        {cikar && (
          <button type="button" aria-label={`${ad}, antrenmandan çıkar`} onClick={cikar}>
            Çıkar
          </button>
        )}
      </div>
      {hedef && <p className="hareket-hedefi">{hedef}</p>}
      <p className="gecen-sefer">
        {gecen ? (
          <>
            <span className="soluk">
              Geçen sefer, {gunTarihi(gunYaz(new Date(gecen.baslangic)), gunYaz(new Date()))}
            </span>
            <span>{setlerYazisi(gecen.setler)}</span>
          </>
        ) : (
          <span className="soluk">Geçen sefer: Kayıt yok</span>
        )}
      </p>
      <ol className="setler">
        {setler.map((set, sira) => (
          <li key={sira}>
            <button type="button" className="ogun-kaydi" onClick={() => setSec(sira)}>
              <span className="soluk">{sira + 1}. set</span>
              <span>{setYazisi(set)}</span>
            </button>
          </li>
        ))}
      </ol>
      <form className="set-girisi" onSubmit={gonder} noValidate>
        <SetKutulari
          kimlik={hareketId}
          tur={tur}
          taslak={taslak}
          hataliAlan={hata?.alan}
          degistir={(yeni) => {
            setTaslak(yeni)
            setHata(undefined)
          }}
        />
        <button type="submit" className="ana-dugme" disabled={mesgul}>
          Set ekle
        </button>
      </form>
      {hata && (
        <p className="hata" role="alert">
          {hata.hata}
        </p>
      )}
    </section>
  )
}

interface KutuOzellikleri {
  kimlik: string
  tur: HareketTuru
  taslak: SetTaslagi
  hataliAlan: keyof SetTaslagi | undefined
  degistir: (taslak: SetTaslagi) => void
}

function SetKutulari({ kimlik, tur, taslak, hataliAlan, degistir }: KutuOzellikleri) {
  const kutu = (alan: keyof SetTaslagi, etiket: string) => (
    <div>
      <label htmlFor={`${alan}-${kimlik}`}>{etiket}</label>
      <input
        id={`${alan}-${kimlik}`}
        value={taslak[alan]}
        onChange={(olay) => degistir({ ...taslak, [alan]: olay.target.value })}
        onFocus={(olay) => olay.target.select()}
        inputMode={alan === 'agirlik' ? 'decimal' : 'numeric'}
        maxLength={7}
        autoComplete="off"
        aria-invalid={hataliAlan === alan ? true : undefined}
      />
    </div>
  )
  return (
    <>
      {tur === 'agirlikli' && kutu('agirlik', 'Ağırlık (kg)')}
      {kutu('tekrar', 'Tekrar')}
    </>
  )
}

interface SetFormuOzellikleri {
  hareket: AntrenmanHareketi
  sira: number
  /** Bitmiş antrenmanın tek seti silinemez; onun yerine antrenman silinir. */
  silinemez: boolean
  kapat: () => void
  duzelt: (sayilar: SetSayilari) => Promise<void>
  sil: () => Promise<void>
}

function SetFormu({ hareket, sira, silinemez, kapat, duzelt, sil }: SetFormuOzellikleri) {
  const [ilkTaslak] = useState(() => setTaslagiOlustur(hareket.setler[sira]))
  const [taslak, setTaslak] = useState(ilkTaslak)
  const [hata, setHata] = useState<{ alan: keyof SetTaslagi; hata: string }>()
  const islem = useFormIslemi()

  function vazgec() {
    const degismis = taslak.agirlik !== ilkTaslak.agirlik || taslak.tekrar !== ilkTaslak.tekrar
    if (degismis) islem.setSoru('vazgec')
    else kapat()
  }

  function kaydet(olay: FormEvent) {
    olay.preventDefault()
    const sonuc = setiDenetle(taslak, hareket.tur)
    if ('hata' in sonuc) setHata(sonuc)
    else void islem.calistir(() => duzelt(sonuc.set), 'Kaydedilemedi. Yeniden dene.')
  }

  return (
    <Pencere baslikKimligi="set-basligi" vazgec={vazgec}>
      <form onSubmit={kaydet} noValidate>
        <header className="ust">
          <h1 id="set-basligi">{sira + 1}. seti düzelt</h1>
        </header>
        <div className="kaydirilan">
          <h2 className="secilen-besin">{hareket.ad}</h2>
          <div className="set-girisi">
            <SetKutulari
              kimlik="duzelt"
              tur={hareket.tur}
              taslak={taslak}
              hataliAlan={hata?.alan}
              degistir={(yeni) => {
                setTaslak(yeni)
                setHata(undefined)
              }}
            />
          </div>
          {hata && (
            <p className="hata" role="alert">
              {hata.hata}
            </p>
          )}
          {silinemez ? (
            <p className="soluk">Bu, antrenmanın tek seti. İstersen antrenmanı silebilirsin.</p>
          ) : (
            <button type="button" className="sil-dugmesi" onClick={() => islem.setSoru('sil')}>
              Seti sil
            </button>
          )}
        </div>
        <FormAlti
          islem={islem}
          vazgec={vazgec}
          kapat={kapat}
          silSorusu={`${hareket.ad}, ${sira + 1}. set silinsin mi?`}
          sil={sil}
        />
      </form>
    </Pencere>
  )
}
