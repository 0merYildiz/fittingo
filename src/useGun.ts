import { useEffect, useState } from 'react'
import { gununuBul } from './gun'
import { aksamMi } from './kesin'

/** Bugünün tarihi ve görünen gün. Uygulama gece açık kalırsa yeni güne geçer; `aksam` 22.00'den 04.00'e kadar açıktır. */
export function useGun() {
  const [durum, setDurum] = useState(() => {
    const an = new Date()
    const bugun = gununuBul(an)
    return { bugun, gun: bugun, aksam: aksamMi(an) }
  })

  useEffect(() => {
    function denetle() {
      const an = new Date()
      const bugun = gununuBul(an)
      const aksam = aksamMi(an)
      setDurum((onceki) =>
        onceki.bugun === bugun && onceki.aksam === aksam
          ? onceki
          : { bugun, gun: onceki.gun === onceki.bugun ? bugun : onceki.gun, aksam },
      )
    }
    const sayac = setInterval(denetle, 30_000)
    document.addEventListener('visibilitychange', denetle)
    return () => {
      clearInterval(sayac)
      document.removeEventListener('visibilitychange', denetle)
    }
  }, [])

  return { ...durum, gunSec: (gun: string) => setDurum((onceki) => ({ ...onceki, gun })) }
}
