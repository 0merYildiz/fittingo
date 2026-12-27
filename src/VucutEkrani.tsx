import { useCallback, useEffect, useState } from 'react'
import { BosListe } from './BosListe'
import { gunTarihi } from './gun'
import { sayiGoster } from './metin'
import { useGun } from './useGun'
import { vucutBilgisiniGetir, vucutOlculeriniGetir, type VucutBilgisi, type VucutOlcusu } from './veritabani'
import { VucutBilgisiFormu } from './VucutBilgisiFormu'
import { VucutOlcusuFormu } from './VucutOlcusuFormu'
import { Terazi } from './Terazi'

const ILK_GORUNEN = 10

// olcu null: yeni ölçü
type AcikForm = { tur: 'olcu'; olcu: VucutOlcusu | null } | { tur: 'bilgi' }

/** Son kilo terazinin kadranında, altında bel ve geçmiş ölçüler */
export function VucutEkrani({ acik }: { acik: boolean }) {
  const { bugun } = useGun()
  const [okunan, setOkunan] = useState<{ olculer: VucutOlcusu[]; bilgi: VucutBilgisi | undefined }>()
  const [form, setForm] = useState<AcikForm>()
  const [hepsi, setHepsi] = useState(false)
  const [hata, setHata] = useState('')

  const oku = useCallback(async () => {
    try {
      const [olculer, bilgi] = await Promise.all([vucutOlculeriniGetir(), vucutBilgisiniGetir()])
      setOkunan({ olculer, bilgi })
      setHata('')
    } catch {
      setHata('Ölçüler okunamadı. Uygulamayı kapatıp yeniden aç.')
    }
  }, [])

  useEffect(() => {
    if (acik) void oku()
  }, [acik, oku])

  const kapat = () => setForm(undefined)
  const degisti = () => {
    setForm(undefined)
    void oku()
  }

  const olculer = okunan?.olculer ?? []
  const bilgi = okunan?.bilgi
  const son = olculer[0]
  const belli = olculer.find(({ bel }) => bel !== null)

  return (
    <>
      <div className="kaydirilan vucut">
        <section className="terazi">
          <header>
            <h1>Vücut</h1>
            <button type="button" disabled={!okunan} onClick={() => setForm({ tur: 'bilgi' })}>
              {bilgi?.boy ? `Boy ${sayiGoster(bilgi.boy)} cm` : 'Boy ve hedef'}
            </button>
          </header>
          <Terazi
            kilo={son?.kilo}
            hedef={bilgi?.hedefKilo ?? null}
            hedefGir={() => setForm({ tur: 'bilgi' })}
          />
        </section>

        <div className="vucut-alti">
          {hata && (
            <p className="hata" role="alert">
              {hata}
            </p>
          )}
          {belli && (
            <div className="bel-kutusu">
              <span>
                Bel
                {belli !== son && <small>{gunTarihi(belli.gun, bugun)}</small>}
              </span>
              <strong>{sayiGoster(belli.bel!)} cm</strong>
            </div>
          )}
          {olculer.length > 0 && (
            <>
              <h2>Son ölçüler</h2>
              <div>
                {olculer.slice(0, hepsi ? undefined : ILK_GORUNEN).map((olcu) => (
                  <button
                    key={olcu.gun}
                    type="button"
                    className="olcu"
                    onClick={() => setForm({ tur: 'olcu', olcu })}
                  >
                    <span>{gunTarihi(olcu.gun, bugun)}</span>
                    {olcu.bel !== null && <span className="soluk">{sayiGoster(olcu.bel)} cm</span>}
                    <strong>{sayiGoster(olcu.kilo)} kg</strong>
                  </button>
                ))}
              </div>
              {!hepsi && olculer.length > ILK_GORUNEN && (
                <button type="button" className="ikincil" onClick={() => setHepsi(true)}>
                  Bütün ölçüleri göster
                </button>
              )}
            </>
          )}
          {okunan && olculer.length === 0 && (
            <BosListe ikon="vucut" yazi="Kilonu, istersen belini de aşağıdan ekle." />
          )}
        </div>
      </div>

      <div className="alt-islem">
        <button
          type="button"
          className="ana-dugme"
          disabled={!okunan}
          onClick={() => setForm({ tur: 'olcu', olcu: null })}
        >
          Ölçü ekle
        </button>
      </div>

      {form?.tur === 'olcu' && (
        <VucutOlcusuFormu
          olcu={form.olcu}
          olculer={olculer}
          bugun={bugun}
          kapat={kapat}
          degisti={degisti}
        />
      )}
      {form?.tur === 'bilgi' && <VucutBilgisiFormu bilgi={bilgi} kapat={kapat} degisti={degisti} />}
    </>
  )
}
