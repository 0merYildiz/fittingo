import { programiOku, type ProgramSablonu } from './program'
import { hazirSablonlariAktar } from './veritabani'

/** Uygulamayla gelen antrenman programı. Yazılışı program.ts'te anlatılır. */
const METIN = `
# Full Body 1 (Ev)
Tür: Full Body 1
Isınma (8 dk): Tempolu yürüyüş/diz çekme 2 dk, kedi-inek 10, boş çubukla omuz çevirme 10, vücut ağırlığı squat 12, glute bridge 12.
- Goblet squat | 4 × 10-12. Topuklar yerde, tempo 3-1-1
- Dumbbell floor press | 4 × 10-12. Dirsek ~45°, kol yere değince 1 sn dur
- Tek kol dumbbell row | 4 × 10-12 (her kol). Boştaki el koltukta, sırt yere paralel
- Ayakta dumbbell omuz press | 4 × 10-12. Karnı sık, belini kavisleme
- Dumbbell lateral raise | 3 × 15. Omuz hizasında dur, sallanma
- Plaka front raise | 3 × 12. 5 veya 10 kg plaka iki elle, göz hizasına kadar
- Yerde dumbbell pullover | 3 × 12. Kollar hafif bükük
- Halter Romanian deadlift | 4 × 10. Dize kadar in, bel düz
- Reverse lunge | 3 × 10 (her bacak). Dumbbell elde
- Z bar curl | Süperset 1a: 3 × 10-12. Dirsekler sabit
- Tek dumbbell overhead triceps extension | Süperset 1b: 3 × 12. Dirsekler içe kaçmasın
- Hammer curl | Süperset 2a: 3 × 12. Avuç içleri birbirine bakar, ön kolu da çalıştırır
- Dumbbell close-grip floor press | Süperset 2b: 3 × 12. Yerde yat, dumbbell'lar birbirine yakın, dirsekler gövdeye yakın (triceps)
- Dead bug | Karın, 3 tur: 10 (her taraf) | vücut
- Plank | Karın, 3 tur: 40-60 sn. Tekrara saniyeyi yaz | vücut
- Ters crunch | Karın, 3 tur: 15 | vücut
- Side plank | Karın, 3 tur: 30 sn (her taraf). Tekrara saniyeyi yaz | vücut
Karın turları arası 45 sn.
Finisher (10 dk, 40 sn çalış / 20 sn dinlen, 3 tur): Dumbbell thruster, mountain climber, zıplamasız burpee, farmer's walk, yüksek diz çekme.
Soğuma (5 dk): Kalça fleksörü, hamstring, göğüs ve omuz germe.

# Full Body 2 (Ev)
Tür: Full Body 2
Isınma (8 dk): Tempolu yürüyüş/diz çekme 2 dk, kedi-inek 10, boş çubukla omuz çevirme 10, vücut ağırlığı squat 12, glute bridge 12, boş çubukla row.
- Statik split squat | 3 × 10 (her bacak). Dumbbell elde, ön diz ayağı çok geçmesin
- Glute bridge floor press | 4 × 10-12. Kalça havada, iki dumbbell ile press
- Dumbbell floor fly | 3 × 12. Hafif yük, kontrollü aç ve kapat
- Halter bent-over row | 4 × 10. Bel düz, zorlarsa Z bar veya dumbbell
- Ayakta halter omuz press | 3 × 8-10. Bırakabileceğin yükle çalış
- Bent-over reverse fly | 3 × 15. Arka omuz, hafif yük
- Dumbbell lateral raise | 3 × 15. Omuz hizasında dur
- Dumbbell shrug | 3 × 15. Omuzları kulaklara çek, 1 sn bekle (trapez)
- Halter glute bridge | 4 × 12. Çubuğun altına havlu, zirvede 1 sn sık
- Havlu hamstring curl | 3 × 10-12. Mat üstünde, ayaklar havluda, kalçayı kaldır ve bacakları kaydırarak aç-kapat | vücut
- Tek bacak calf raise | 3 × 15. Plaka üstünde veya düz zeminde, dumbbell elde
- Halter curl | Süperset 1a: 3 × 10. Bel kavislenmeden
- Z bar yerde skull crusher | Süperset 1b: 3 × 10-12. Dirsek yere değince dur
- Z bar reverse curl | Süperset 2a: 3 × 12. Avuç aşağı, ön kol ve brachialis, hafif yük
- Z bar close-grip floor press | Süperset 2b: 3 × 10. Dar tutuş, yerde, triceps
- Plank shoulder tap | Karın, 3 tur: 20 | vücut
- Bicycle crunch | Karın, 3 tur: 20 | vücut
- Russian twist | Karın, 3 tur: 20. Plaka elde
- Lying leg raise | Karın, 3 tur: 12 | vücut
İstersen kol bloğunun sonuna wrist curl (dumbbell ile bilek bükme) 2 × 15 ekle.
Karın turları arası 45 sn.
Finisher (10 dk, 3 tur): Dumbbell squat to press, dumbbell RDL + row (hafif), şınav, yüksek diz çekme, yan adım + kol kaldırma.
Soğuma (5 dk): Germe.
`

export function hazirProgram(): ProgramSablonu[] {
  const sonuc = programiOku(METIN, [], [])
  if ('hata' in sonuc) throw new Error(sonuc.hata)
  return sonuc.program
}

/** Şablonların ilk yayınlandığı adlar; telefondakiler yeni adını alır. */
const ESKI_ADLAR = {
  'Full Body 1 (Ev)': 'Full Body 1',
  'Full Body 2 (Ev)': 'Full Body 2',
}

export const hazirSablonlariEkle = async () => hazirSablonlariAktar(hazirProgram(), ESKI_ADLAR)
