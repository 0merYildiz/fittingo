import { useEffect, useState } from 'react'
import { gunYaz } from './gun'

/** Bugünün tarihi ve görünen gün. Uygulama gece açık kalırsa yeni güne geçer. */
export function useGun() {
  const [durum, setDurum] = useState(() => {
    const bugun = gunYaz(new Date())
    return { bugun, gun: bugun }
  })

  useEffect(() => {
    function denetle() {
      const bugun = gunYaz(new Date())
      setDurum((onceki) =>
        onceki.bugun === bugun
          ? onceki
          : { bugun, gun: onceki.gun === onceki.bugun ? bugun : onceki.gun },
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
