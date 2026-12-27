import { useState } from 'react'
import { BesinSecimi } from './BesinSecimi'
import { miktarinDegerleri, ogunKaydiOlustur } from './hesap'
import { MiktarFormu } from './MiktarFormu'
import { OgunKopyala } from './OgunKopyala'
import {
  ogunKaydiEkle,
  ogunKaydiGuncelle,
  ogunKaydiSil,
  type OgunKaydi,
  type OgunTuru,
} from './veritabani'

interface EklemeOzellikleri {
  gun: string
  ogun: OgunTuru
  ogunAdi: string
  bugun: string
  /** Kopyayla eklenen kayıtların id'leri */
  kopyalandi: (idler: string[]) => void
  kapat: () => void
  degisti: () => void
}

/** Öğüne besin veya tarif ekleme. */
export function OgunEkle({ gun, ogun, ogunAdi, bugun, kopyalandi, kapat, degisti }: EklemeOzellikleri) {
  const [kopyalaniyor, setKopyalaniyor] = useState(false)
  if (kopyalaniyor) {
    return (
      <OgunKopyala
        hedef={{ gun, ogun }}
        ogunAdi={ogunAdi}
        bugun={bugun}
        geri={() => setKopyalaniyor(false)}
        eklendi={kopyalandi}
      />
    )
  }
  return (
    <BesinSecimi
      yer={ogunAdi}
      ogune
      kopyala={() => setKopyalaniyor(true)}
      kapat={kapat}
      kaydet={(kaynakId, kopya, miktar) =>
        ogunKaydiEkle(ogunKaydiOlustur(gun, ogun, kaynakId, kopya, miktar))
      }
      bitti={degisti}
    />
  )
}

interface DuzenlemeOzellikleri {
  kayit: OgunKaydi
  kapat: () => void
  degisti: () => void
}

/** Kayıtlı öğünün miktarı, kayıttaki eski besin değerleriyle düzeltilir. */
export function OgunDuzenle({ kayit, kapat, degisti }: DuzenlemeOzellikleri) {
  return (
    <MiktarFormu
      baslik="Kaydı düzenle"
      kopya={kayit.kopya}
      ilkMiktar={kayit.miktar}
      vazgecYazisi="Vazgeç"
      vazgec={kapat}
      kaydet={(miktar) =>
        ogunKaydiGuncelle({ ...kayit, miktar, toplam: miktarinDegerleri(kayit.kopya, miktar) })
      }
      silme={{
        dugme: 'Kaydı sil',
        soru: `"${kayit.kopya.ad}" bu öğünden silinsin mi?`,
        onay: 'Sil',
        sil: () => ogunKaydiSil(kayit.id),
      }}
      degisti={degisti}
    />
  )
}
