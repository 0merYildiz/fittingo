import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { hazirBesinleriEkle } from './hazirBesinler'
import './stil.css'

// Telefondan, verileri yer açmak için kendiliğinden silmemesini ister.
// Kesin garanti değildir; reddedilse de uygulama çalışır.
navigator.storage?.persist?.().catch(() => {})

// Ekranlardan önce başlar, ilk açılan liste hazır besinleri de görür.
// Başarısız olursa kayıtlar olduğu gibi kalır, sonraki açılışta yeniden denenir.
hazirBesinleriEkle().catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
