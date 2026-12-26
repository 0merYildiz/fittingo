import { Ikon, type IkonAdi } from './Ikon'

/** Henüz kayıt olmayan listenin yerinde görünür. */
export function BosListe({ ikon, yazi }: { ikon: IkonAdi; yazi: string }) {
  return (
    <div className="bos-liste">
      <Ikon ad={ikon} boyut={36} />
      <p>{yazi}</p>
    </div>
  )
}
