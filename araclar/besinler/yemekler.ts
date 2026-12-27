import type { Malzeme, Yemek } from './besinler'

// Türk yemekleri. Malzeme gramları 1 porsiyon içindir ve MEB rehberinden (2016),
// pişme oranları Bognár'ın tablolarından (2002) alınır; besin değerleri USDA'dan okunur.
// Birebir karşılığı olmayan yerde en yakını kullanılır ve notlara yazılır.

const m = (usdaId: number, usdaAdi: string, ad: string, gram: number): Malzeme => ({
  usdaId,
  usdaAdi,
  ad,
  gram,
})
const kiyma = (gram: number) =>
  m(
    171796,
    "Beef, ground, 85% lean meat / 15% fat, raw (Includes foods for USDA's Food Distribution Program)",
    'Dana kıyma (%15 yağlı)',
    gram,
  )
const sogan = (gram: number) => m(170000, 'Onions, raw', 'Kuru soğan', gram)
const maydanoz = (gram: number) => m(170416, 'Parsley, fresh', 'Maydanoz', gram)
const biber = (gram: number) => m(170427, 'Peppers, sweet, green, raw', 'Yeşil biber', gram)
const domates = (gram: number) =>
  m(170457, 'Tomatoes, red, ripe, raw, year round average', 'Domates', gram)
const salca = (gram: number, ad = 'Domates salçası') =>
  m(
    170459,
    "Tomato products, canned, paste, without salt added (Includes foods for USDA's Food Distribution Program)",
    ad,
    gram,
  )
const yag = (gram: number) =>
  m(171025, 'Oil, sunflower, linoleic, (approx. 65%)', 'Ayçiçek yağı', gram)
const karabiber = m(170931, 'Spices, pepper, black', 'Karabiber', 0.4)
const tuz = m(173468, 'Salt, table', 'Tuz', 1)

const ILK_YEMEKLER: Yemek[] = [
  {
    id: 'kirmizi-mercimek-corbasi',
    ad: 'Kırmızı mercimek çorbası',
    rehberSayfasi: 153,
    malzemeler: [
      m(174284, 'Lentils, pink or red, raw', 'Kırmızı mercimek (çiğ)', 30),
      m(169761, 'Wheat flour, white, all-purpose, unenriched', 'Un', 10),
      m(167747, 'Lemon juice, raw', 'Limon suyu', 12),
      yag(5),
      salca(5),
      karabiber,
      tuz,
    ],
    oran: { deger: 2.81, satir: 'Tablo 20, Lentils, stew' },
    notlar: ['Rehber 1/4 limon yazıyor; USDA\'da 1 limonun suyu 48 g, çeyreği 12 g.'],
  },
  {
    id: 'etli-kuru-fasulye',
    ad: 'Etli kuru fasulye',
    rehberSayfasi: 150,
    malzemeler: [
      m(
        168694,
        'Beef, round, full cut, separable lean and fat, trimmed to 1/8" fat, choice, raw',
        'Dana eti',
        50,
      ),
      m(175202, 'Beans, white, mature seeds, raw', 'Kuru fasulye (çiğ)', 60),
      domates(10),
      sogan(10),
      biber(10),
      yag(2.5),
      salca(10),
      salca(2, 'Biber salçası'),
      karabiber,
      tuz,
    ],
    oran: { deger: 2.03, satir: 'Tablo 16, Bean stew (white or red beans)' },
    notlar: [
      'Rehber eti kemikli yazıyor; 50 gramın tamamı et sayıldı.',
      "Biber salçası USDA'da yok, domates salçası sayıldı.",
    ],
  },
  {
    id: 'pirinc-pilavi',
    ad: 'Pirinç pilavı',
    rehberSayfasi: 156,
    malzemeler: [
      m(
        169756,
        'Rice, white, long-grain, regular, raw, unenriched',
        'Pirinç (çiğ)',
        60,
      ),
      { ...yag(10), pisirmeYagi: true },
      tuz,
    ],
    oran: { deger: 2.97, satir: 'Tablo 29, Rice, long corn, polished, stew' },
    notlar: [],
  },
  {
    id: 'izgara-kofte',
    ad: 'Izgara köfte',
    rehberSayfasi: 142,
    malzemeler: [
      kiyma(100),
      sogan(10),
      maydanoz(5),
      m(171287, 'Egg, whole, raw, fresh', 'Yumurta', 5),
      m(
        174924,
        'Bread, white, commercially prepared (includes soft bread crumbs)',
        'Ekmek içi',
        15,
      ),
      { ...yag(5), pisirmeYagi: true },
      karabiber,
      tuz,
    ],
    oran: { deger: 0.81, satir: 'Tablo 7, Rissole, burger, pan fried' },
    notlar: [
      "Rehber 1/10 yumurta yazıyor; USDA'da büyük yumurta 50 g, onda biri 5 g.",
      'Izgara oranı yok, tavada kızartılan köfteninki kullanıldı. Akan yağ düşülmedi.',
    ],
  },
  {
    id: 'karniyarik',
    ad: 'Karnıyarık',
    rehberSayfasi: 147,
    malzemeler: [
      kiyma(40),
      m(169228, 'Eggplant, raw', 'Patlıcan (soyulmuş)', 167),
      sogan(20),
      maydanoz(5),
      biber(20),
      domates(30),
      { ...yag(21), pisirmeYagi: true },
      salca(10),
      karabiber,
      tuz,
    ],
    oran: { deger: 0.79, satir: 'Tablo 22, Paprika, filled' },
    notlar: [
      "Rehber 200 g soyulmamış patlıcan yazıyor; USDA'da 548 g patlıcan soyulunca 458 g, yani 167 g.",
      'Rehber kızartmaya 40 g yağ ayırıyor ama kızaran besinin %10-15\'i kadar yağ çektiğini yazıyor; %12,5 ile 21 g sayıldı.',
      'Patlıcan için oran yok, biber dolmasınınki kullanıldı.',
    ],
  },
]

// Ortak malzemeler
const dana = (gram: number) => m(168694, 'Beef, round, full cut, separable lean and fat, trimmed to 1/8" fat, choice, raw', 'Dana eti', gram)
const tavuk = (gram: number) => m(172378, 'Chicken, broilers or fryers, leg, meat and skin, raw', 'Tavuk but (derili)', gram)
const tavukGogus = (gram: number) => m(171077, 'Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw', 'Tavuk göğsü', gram)
const alabalik = (gram: number) => m(173717, 'Fish, trout, rainbow, farmed, raw', 'Alabalık', gram)
const hamsi = (gram: number) => m(174182, 'Fish, anchovy, european, raw', 'Hamsi', gram)
const yumurta = (gram: number) => m(171287, 'Egg, whole, raw, fresh', 'Yumurta', gram)
const ekmek = (gram: number) => m(174924, 'Bread, white, commercially prepared (includes soft bread crumbs)', 'Ekmek içi', gram)
const un = (gram: number) => m(169761, 'Wheat flour, white, all-purpose, unenriched', 'Un', gram)
const misirUnu = (gram: number) => m(169697, 'Cornmeal, whole-grain, yellow', 'Mısır unu', gram)
const nisasta = (gram: number) => m(169698, 'Cornstarch', 'Nişasta', gram)
const irmik = (gram: number) => m(168933, 'Semolina, unenriched', 'İrmik', gram)
const pirinc = (gram: number) => m(169756, 'Rice, white, long-grain, regular, raw, unenriched', 'Pirinç (çiğ)', gram)
const bulgur = (gram: number) => m(170688, 'Bulgur, dry', 'Bulgur (çiğ)', gram)
const yarma = (gram: number) => m(169721, 'Wheat, durum', 'Yarma (buğday)', gram)
const makarna = (gram: number) => m(168927, 'Pasta, dry, unenriched', 'Makarna (çiğ)', gram)
const eriste = (gram: number) => m(169755, 'Noodles, egg, dry, unenriched', 'Erişte (çiğ)', gram)
const kuskus = (gram: number) => m(169699, 'Couscous, dry', 'Kuskus (çiğ)', gram)
const yufka = (gram: number) => m(172791, 'Phyllo dough', 'Yufka', gram)
const milfoy = (gram: number) => m(172790, 'Puff pastry, frozen, ready-to-bake', 'Milföy hamuru', gram)
const sut = (gram: number) => m(171265, 'Milk, whole, 3.25% milkfat, with added vitamin D', 'Süt', gram)
const yogurt = (gram: number) => m(171284, 'Yogurt, plain, whole milk', 'Yoğurt', gram)
const suzme = (gram: number) => m(171304, 'Yogurt, Greek, plain, whole milk', 'Süzme yoğurt', gram)
const peynir = (gram: number) => m(173420, 'Cheese, feta', 'Beyaz peynir', gram)
const kasar = (gram: number) => m(170850, 'Cheese, provolone', 'Kaşar peyniri', gram)
const tereyagi = (gram: number) => m(173430, 'Butter, without salt', 'Tereyağı', gram)
const margarin = (gram: number) => m(173585, 'Margarine, regular, 80% fat, composite, stick, without salt', 'Margarin', gram)
const zeytinyagi = (gram: number) => m(171413, 'Oil, olive, salad or cooking', 'Zeytinyağı', gram)
const patates = (gram: number) => m(170026, 'Potatoes, flesh and skin, raw', 'Patates', gram)
const havuc = (gram: number) => m(170393, 'Carrots, raw', 'Havuç', gram)
const bezelye = (gram: number) => m(170016, "Peas, green, frozen, unprepared (Includes foods for USDA's Food Distribution Program)", 'Bezelye', gram)
const tazeFasulye = (gram: number) => m(169962, "Beans, snap, green, frozen, all styles, unprepared (Includes foods for USDA's Food Distribution Program)", 'Taze fasulye', gram)
const bakla = (gram: number) => m(168574, 'Beans, fava, in pod, raw', 'Taze bakla', gram)
const bamya = (gram: number) => m(169262, 'Okra, frozen, unprepared', 'Bamya', gram)
const kabak = (gram: number) => m(169291, 'Squash, summer, zucchini, includes skin, raw', 'Kabak', gram)
const pirasa = (gram: number) => m(169246, 'Leeks, (bulb and lower leaf-portion), raw', 'Pırasa', gram)
const lahana = (gram: number) => m(169975, 'Cabbage, raw', 'Beyaz lahana', gram)
const morLahana = (gram: number) => m(169977, 'Cabbage, red, raw', 'Mor lahana', gram)
const karnabahar = (gram: number) => m(169986, 'Cauliflower, raw', 'Karnabahar', gram)
const semizotu = (gram: number) => m(169274, 'Purslane, raw', 'Semizotu', gram)
const ispanak = (gram: number) => m(169287, "Spinach, frozen, chopped or leaf, unprepared (Includes foods for USDA's Food Distribution Program)", 'Ispanak', gram)
const kereviz = (gram: number) => m(170400, 'Celeriac, raw', 'Kereviz', gram)
const mantar = (gram: number) => m(169251, 'Mushrooms, white, raw', 'Mantar', gram)
const misir = (gram: number) => m(168398, "Corn, sweet, yellow, frozen, kernels cut off cob, unprepared (Includes foods for USDA's Food Distribution Program)", 'Mısır', gram)
const balKabagi = (gram: number) => m(170489, 'Squash, winter, all varieties, raw', 'Bal kabağı', gram)
const marul = (gram: number) => m(169248, 'Lettuce, iceberg (includes crisphead types), raw', 'Aysberg marul', gram)
const salatalik = (gram: number) => m(168409, 'Cucumber, with peel, raw', 'Salatalık', gram)
const yesilSogan = (gram: number) => m(170005, 'Onions, spring or scallions (includes tops and bulb), raw', 'Yeşil soğan', gram)
const dereotu = (gram: number) => m(172233, 'Dill weed, fresh', 'Dereotu', gram)
const nane = (gram: number) => m(173475, 'Spearmint, fresh', 'Taze nane', gram)
const limonSuyu = (gram: number) => m(167747, 'Lemon juice, raw', 'Limon suyu', gram)
const siyahZeytin = (gram: number) => m(169094, 'Olives, ripe, canned (small-extra large)', 'Siyah zeytin', gram)
const kuruFasulye = (gram: number) => m(175202, 'Beans, white, mature seeds, raw', 'Kuru fasulye (çiğ)', gram)
const barbunya = (gram: number) => m(175189, 'Beans, cranberry (roman), mature seeds, raw', 'Barbunya (çiğ)', gram)
const nohut = (gram: number) => m(173756, 'Chickpeas (garbanzo beans, bengal gram), mature seeds, raw', 'Nohut (çiğ)', gram)
const mercimek = (gram: number) => m(172420, 'Lentils, raw', 'Yeşil mercimek (çiğ)', gram)
const kirmiziMercimek = (gram: number) => m(174284, 'Lentils, pink or red, raw', 'Kırmızı mercimek (çiğ)', gram)
const seker = (gram: number) => m(169655, 'Sugars, granulated', 'Şeker', gram)
const pudraSekeri = (gram: number) => m(169656, 'Sugars, powdered', 'Pudra şekeri', gram)
const ceviz = (gram: number) => m(170187, 'Nuts, walnuts, english', 'Ceviz içi', gram)
const findik = (gram: number) => m(170581, 'Nuts, hazelnuts or filberts', 'Fındık', gram)
const camFistigi = (gram: number) => m(170591, 'Nuts, pine nuts, dried', 'Çam fıstığı', gram)
const antepFistigi = (gram: number) => m(170184, 'Nuts, pistachio nuts, raw', 'Antep fıstığı', gram)
const hindistanCevizi = (gram: number) => m(170170, 'Nuts, coconut meat, dried (desiccated), not sweetened', 'Hindistan cevizi', gram)
const kusUzumu = (gram: number) => m(171724, 'Currants, zante, dried', 'Kuş üzümü', gram)
const uzum = (gram: number) => m(168165, "Raisins, dark, seedless (Includes foods for USDA's Food Distribution Program)", 'Kuru üzüm', gram)
const incir = (gram: number) => m(174665, 'Figs, dried, uncooked', 'Kuru incir', gram)
const kayisi = (gram: number) => m(173941, 'Apricots, dried, sulfured, uncooked', 'Kuru kayısı', gram)
const armut = (gram: number) => m(169118, 'Pears, raw', 'Armut', gram)
const ayva = (gram: number) => m(168163, 'Quinces, raw', 'Ayva', gram)
const elma = (gram: number) => m(171688, "Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)", 'Elma', gram)
const muz = (gram: number) => m(173944, 'Bananas, raw', 'Muz', gram)
const kakao = (gram: number) => m(169593, 'Cocoa, dry powder, unsweetened', 'Kakao', gram)
const cikolata = (gram: number) => m(170271, 'Chocolate, dark, 45- 59% cacao solids', 'Bitter çikolata', gram)
const pralin = (gram: number) => m(168791, 'Candies, praline, prepared-from-recipe', 'Pralin', gram)
const santi = (gram: number) => m(170865, 'Dessert topping, powdered', 'Toz şanti', gram)
const patlican = (brut: number) => m(169228, 'Eggplant, raw', 'Patlıcan (soyulmuş)', Math.round((brut * 458) / 548))
const kemikli = (gram: number) => ({ ...dana(gram), ad: 'Dana eti (kemikli)' })
const biberSalcasi = salca(2, 'Biber salçası')
const limon = limonSuyu(12)
/** Kızaran besinin çektiği yağ. */
const kizartma = (gram: number): Malzeme => ({
  ...yag(Math.round(gram * 0.125)),
  ad: 'Kızartma yağı',
  pisirmeYagi: true,
})
const orana = (malzeme: Malzeme): Malzeme => ({ ...malzeme, pisirmeYagi: true })

// Pişme oranları: [oran, tablo ve satır]
type Oran = [deger: number, satir: string]
const RULO_ET: Oran = [1.01, 'Tablo 4, Pot roast beef, with juice, well done']
const ETLI_CORBA: Oran = [1.32, 'Tablo 14, Beef, shoulder, brisket, with soup']
const GULAS: Oran = [0.73, 'Tablo 5, Beef, goulash']
const ETLI_SEBZE: Oran = [0.87, 'Tablo 16, Vegetable stew with beef']
const ETLI_PILAV: Oran = [1.46, 'Tablo 29, Rice, long corn, polished, with pork, stew']
const TAVA_KOFTE: Oran = [0.81, 'Tablo 7, Rissole, burger, pan fried']
const KIZARMIS_KOFTE: Oran = [0.78, 'Tablo 7, Rissole, burger, deep fried']
const RULO_KOFTE: Oran = [0.87, 'Tablo 7, Roast meat loaf, with juice']
const SULU_KOFTE: Oran = [1.5, 'Tablo 7, Meat balls containing salt herring and capers, with sauce']
const PURE: Oran = [0.98, 'Tablo 21, Potato puree, stewed']
const BALIK_TAVA: Oran = [0.78, 'Tablo 13, Fish fillet, breaded, pan fried']
const BALIK_BUGULAMA: Oran = [0.8, 'Tablo 13, Fish fillet, steamed']
const FIRIN_TAVUK: Oran = [0.75, 'Tablo 9, Roast chicken, whole or half']
const HASLAMA_TAVUK: Oran = [0.9, 'Tablo 9, Fricassee of chicken, with sauce']
const TAVUK_IZGARA: Oran = [0.8, 'Tablo 9, Escallop of chicken, pan fried']
const ETLI_FASULYE: Oran = [1.06, 'Tablo 16, Green bean stew with meat']
const PATATES_YEMEGI: Oran = [1.3, 'Tablo 16, Potato stew']
const BAKLIYAT: Oran = [2.03, 'Tablo 16, Bean stew (white or red beans)']
const MERCIMEK: Oran = [2.81, 'Tablo 16, Lentil stew with bacon']
const CORBA: Oran = [2.81, 'Tablo 20, Lentils, stew']
const BEZELYE: Oran = [1.03, 'Tablo 20, Green peas, stew']
const TAZE_FASULYE: Oran = [1.01, 'Tablo 20, Green beans, stew']
const PIRASA: Oran = [0.89, 'Tablo 17, Leek, stew']
const KOK_SEBZE: Oran = [0.97, 'Tablo 17, Root and tuber vegetables, stew']
const LAHANA: Oran = [1.03, 'Tablo 18, White cabbage, stew']
const ISPANAK: Oran = [0.95, 'Tablo 18, Spinach, stew']
const YAPRAKLI: Oran = [0.98, 'Tablo 18, Leafy vegetables, stew']
const KARNABAHAR: Oran = [1.02, 'Tablo 19, Flower vegetables, stew']
const KABAK: Oran = [0.73, 'Tablo 19, Zucchini, stew']
const PATLICAN: Oran = [0.8, 'Tablo 19, Egg-plants, stew']
const MEYVE_SEBZE: Oran = [0.76, 'Tablo 19, Fruit vegetables, stew']
const DOLMA: Oran = [1, 'Tablo 22, Paprika, filled, with tomato sauce']
const SARMA: Oran = [0.96, 'Tablo 22, Stuffed cabbage leaf, with sauce']
const SAHANDA: Oran = [0.9, 'Tablo 2, Scrambled eggs with ham']
const PATATES_KIZARTMA: Oran = [0.54, 'Tablo 21, French fries']
const HAMURLU_KIZARTMA: Oran = [0.74, 'Tablo 21, Potato pancake, deep fried']
const PILAV: Oran = [2.97, 'Tablo 29, Rice, long corn, polished, stew']
const KARISIK_PILAV: Oran = [2.83, 'Tablo 29, Risotto (rice, long corn, polished)']
const KUSKUS: Oran = [3.05, "USDA 169700: 173 g kuru kuskus pişince 528 g"]
const MAKARNA: Oran = [2.1, 'Tablo 30, Noodles, hard wheat (egg-free pasta), boiled']
const ERISTE: Oran = [2.6, 'Tablo 30, Noodles, wheat flour with egg, boiled']
const BOLONEZ: Oran = [1.17, 'Tablo 15, Minced meat sauce "Bolognese style"']
const PEYNIRLI: Oran = [0.95, 'Tablo 30, Small pasta with egg and cheese']
const BOREK: Oran = [0.86, 'Tablo 31, Pizza Margherita']
const BAKLAVA: Oran = [0.72, 'Tablo 31, Biscuits (flaky paste)']
const MILFOY: Oran = [0.85, 'USDA 172790 ve 172738: 47 g çiğ milföy pişince 40 g']
const KURABIYE: Oran = [0.8, 'Tablo 31, Biscuits (short crust paste)']
const KEK: Oran = [0.91, 'Tablo 31, Lemon cake']
const MUHALLEBI: Oran = [0.95, 'Tablo 1, Vanilla blancmange']
const SUTLAC: Oran = [0.91, 'Tablo 29, Rice round corn, polished, pudding']
const IRMIK_TATLISI: Oran = [0.88, 'Tablo 30, Semolina pudding']
const MEYVE_TATLISI: Oran = [1.52, 'Tablo 25, Pome fruits, stewed']
const KABAK_TATLISI: Oran = [0.92, 'Tablo 19, Pumpkin (squash), boiled']
const SERBET: Oran = [1.49, "şerbet: USDA 169661, 100 g akçaağaç şurubunda 67 g şeker"]
const PISMEDEN: Oran = [1, 'pişmeden eklenir']

type Parca = [oran: Oran, ...malzemeler: Malzeme[]]

/** Malzemenin adından anlaşılan, birçok yemekte ortak olan varsayımlar. */
const ORTAK_NOTLAR: [malzeme: string, not: string][] = [
  ['Dana eti (kemikli)', 'Rehber eti kemikli yazıyor; gramın tamamı et sayıldı.'],
  ['Biber salçası', "Biber salçası USDA'da yok, domates salçası sayıldı."],
  ['Kaşar peyniri', "Kaşar USDA'da yok, provolone sayıldı."],
  ['Yufka', "Yufka USDA'da yok, phyllo hamuru sayıldı."],
  ['Beyaz peynir', "Beyaz peynir USDA'da yok, feta sayıldı."],
  ['Süzme yoğurt', "Süzme yoğurt USDA'da yok, tam yağlı Yunan yoğurdu sayıldı."],
  ['Bulgur (çiğ)', 'Bulgur için oran yok, pirincinki kullanıldı.'],
  ['Patlıcan (soyulmuş)', "Rehber patlıcanı soyulmamış yazıyor; USDA'da 548 g patlıcan soyulunca 458 g."],
  ['Limon suyu', "Rehber limonu tane olarak yazıyor; USDA'da 1 limonun suyu 48 g."],
  ['Yumurta', "Rehber yumurtayı tane olarak yazıyor; USDA'da büyük yumurta 50 g."],
  ['Aysberg marul', "Rehber marulu tane olarak yazıyor; USDA'da orta boy aysberg 539 g."],
  ['Kızartma yağı', "Rehber, kızaran besinin %10-15'i kadar yağ çektiğini yazıyor; %12,5 sayıldı."],
]

/** Her parça kendi oranıyla pişer; yemeğin oranı bunların ağırlıklı ortalamasıdır. */
function yemek(id: string, ad: string, rehberSayfasi: number, parcalar: Parca[], ...notlar: string[]): Yemek {
  const malzemeler = parcalar.flatMap(([, ...liste]) => liste)
  const cig = (liste: Malzeme[]) => liste.reduce((t, { gram, pisirmeYagi }) => t + (pisirmeYagi ? 0 : gram), 0)
  const pismis = parcalar.reduce((t, [[deger], ...liste]) => t + deger * cig(liste), 0)
  return {
    id,
    ad,
    rehberSayfasi,
    malzemeler,
    oran: {
      deger: Math.round((pismis / cig(malzemeler)) * 1000) / 1000,
      satir:
        parcalar.length === 1
          ? parcalar[0][0][1]
          : parcalar
              .map(([[deger, satir], ilk]) => `${ilk.ad} ve sonrası ${String(deger).replace('.', ',')}: ${satir}`)
              .join('; '),
    },
    notlar: [
      ...ORTAK_NOTLAR.filter(([ad]) => malzemeler.some((malzeme) => malzeme.ad === ad)).map(([, not]) => not),
      ...notlar,
    ],
  }
}

const corba = (id: string, ad: string, sayfa: number, malzemeler: Malzeme[], ...notlar: string[]) =>
  yemek(id, ad, sayfa, [[CORBA, ...malzemeler, tuz]], 'Bu çorba için oran yok, mercimek yemeğininki kullanıldı.', ...notlar)
const pure: Parca = [PURE, patates(100), sut(40), margarin(5)]
const DEMET = 'Maydanoz veya dereotu 1/50 demet yazıyor, ağırlığı yok; sayılmadı.'
const VANILYA = 'Vanilya ve kabartıcı sayılmadı.'
const HAMUR = 'Hamura giren su rehberde yazmıyor. Yağda kızaran çöreğin oranı bu yüzden uymuyor, kekinki kullanıldı.'
const BENZER = 'Birebir oran yok, en yakın yemeğinki kullanıldı.'

const TARIFLER: Yemek[] = [
  // Büyük ve küçük parça et
  yemek('ankara-tava', 'Ankara tava', 137, [
    [ETLI_PILAV, dana(150), pirinc(60), domates(10), biber(10), dereotu(2), yag(2.5), salca(5), karabiber, tuz],
  ]),
  yemek('elbasan-tava', 'Elbasan tava', 137, [
    [RULO_ET, dana(150), biber(10), domates(10), sogan(20), kasar(20), sut(30), un(20), yumurta(10), yag(2.5), salca(5), tereyagi(2.5), tuz],
  ], BENZER),
  yemek('et-haslama', 'Et haşlama', 137, [
    [ETLI_CORBA, dana(150), patates(120), havuc(40), limon, un(10), yogurt(20), yag(2.5), karabiber, tuz],
  ], '1/90 yumurta sayılmadı.'),
  yemek('islim-kebabi', 'İslim kebabı', 137, [
    [ETLI_SEBZE, dana(150), patlican(150), domates(10), biber(10), sogan(10), un(2), salca(10), karabiber, tuz, kizartma(125)],
  ]),
  yemek('rosto', 'Rosto', 138, [[RULO_ET, dana(150), un(2), yag(2.5), salca(10), karabiber, tuz]]),
  yemek('bahcivan-kebabi-kis', 'Bahçıvan kebabı (kış)', 138, [
    [ETLI_SEBZE, dana(120), havuc(40), patlican(40), patates(40), biber(10), sogan(20), domates(20), salca(10), un(2), tuz, kizartma(113)],
  ]),
  yemek('bahcivan-kebabi-yaz', 'Bahçıvan kebabı (yaz)', 138, [
    [ETLI_SEBZE, dana(120), tazeFasulye(40), kabak(30), patates(40), biber(10), sogan(20), domates(20), salca(10), un(2), tuz, kizartma(70)],
  ]),
  yemek('ciftlik-kebabi', 'Çiftlik kebabı', 138, [
    [ETLI_SEBZE, dana(120), bezelye(20), patates(50), havuc(40), biber(20), domates(30), salca(10), karabiber, tuz, kizartma(90)],
  ]),
  yemek('coban-kavurma', 'Çoban kavurma', 138, [
    [ETLI_SEBZE, dana(120), patates(40), domates(10), biber(20), sogan(20), un(2), karabiber, tuz, kizartma(60)],
  ]),
  yemek('begendi-kebabi', 'Hünkârbeğendi', 139, [
    [ETLI_SEBZE, dana(120), domates(30), biber(10), sogan(20), karabiber, tuz, kizartma(120)],
    [PATLICAN, patlican(150), kasar(20), un(10), sut(30), tereyagi(2.5)],
  ], 'Rehberdeki adı "Beğendi Kebap". Kızartma yağı et için hesaplandı.'),
  yemek('et-sote', 'Et sote', 139, [[GULAS, dana(120), biber(10), domates(10), sogan(30), un(2), yag(2.5), salca(10), karabiber, tuz]]),
  yemek('macar-gulasi', 'Macar gulaşı', 139, [
    [GULAS, dana(120), biber(10), havuc(20), patates(80), sogan(20), un(2), yag(2.5), salca(10), tuz],
  ]),
  yemek('mantarli-et-sote', 'Mantarlı et sote', 139, [
    [GULAS, dana(120), mantar(60), domates(10), biber(20), sogan(30), un(2), yag(2.5), salca(10), karabiber, tuz],
  ]),
  yemek('orman-kebabi', 'Orman kebabı', 140, [
    [ETLI_SEBZE, dana(120), bezelye(20), havuc(20), patates(80), biber(10), domates(20), sogan(20), un(2), yag(2.5), tuz],
  ]),
  yemek('patlican-kebabi', 'Patlıcan kebabı', 140, [
    [ETLI_SEBZE, dana(120), patlican(200), biber(10), domates(10), un(5), salca(10), biberSalcasi, karabiber, tuz, kizartma(167)],
  ]),
  yemek('tas-kebabi', 'Tas kebabı', 140, [
    [ETLI_SEBZE, dana(120), patates(100), biber(10), domates(20), sogan(20), un(2), salca(10), karabiber, tuz, kizartma(100)],
  ]),
  yemek('sehriyeli-guvec', 'Şehriyeli güveç', 140, [
    [GULAS, dana(120), biber(10), domates(10), sogan(10), yag(5), salca(10), karabiber, tuz],
    [MAKARNA, { ...makarna(40), ad: 'Arpa şehriye (çiğ)' }],
  ]),

  // Köfteler
  yemek('ciftlik-koftesi', 'Çiftlik köftesi', 141, [
    [KIZARMIS_KOFTE, kiyma(100), maydanoz(5), un(5), yumurta(5), ekmek(15), sogan(10), kizartma(240)],
    [ETLI_SEBZE, patates(60), bezelye(20), havuc(20), salca(10), karabiber, tuz],
  ]),
  yemek('dalyan-kofte', 'Dalyan köfte (püreli)', 141, [
    [RULO_KOFTE, kiyma(100), patates(30), bezelye(10), havuc(10), ekmek(15), un(5), yumurta(10), sogan(10), maydanoz(5), salca(10), karabiber, tuz],
    pure,
  ]),
  yemek('firin-kofte', 'Fırın köfte', 141, [
    [KIZARMIS_KOFTE, kiyma(100), maydanoz(5), sogan(10), un(5), yumurta(5), ekmek(15), kizartma(240)],
    [ETLI_SEBZE, patates(100), biber(10), domates(20), salca(10), karabiber, tuz],
  ]),
  yemek('hasanpasa-kofte', 'Hasanpaşa köfte', 141, [
    [RULO_KOFTE, kiyma(100), maydanoz(5), sogan(10), un(10), yumurta(5), ekmek(15), yag(5), salca(10), karabiber, tuz, kasar(20)],
    pure,
  ]),
  yemek('izmir-kofte', 'İzmir köfte', 142, [
    [KIZARMIS_KOFTE, kiyma(100), maydanoz(5), ekmek(15), yumurta(5), un(5), kizartma(230)],
    [ETLI_SEBZE, patates(100), biber(10), domates(20), salca(10), karabiber, tuz],
  ]),
  yemek('kadinbudu-kofte', 'Kadınbudu köfte', 143, [
    [KIZARMIS_KOFTE, kiyma(100), sogan(10), maydanoz(5), pirinc(10), un(15), yumurta(25), karabiber, tuz, kizartma(165)],
  ]),
  yemek('kasarli-kofte', 'Kaşarlı köfte (püreli)', 143, [
    [TAVA_KOFTE, kiyma(100), sogan(20), maydanoz(5), yumurta(5), biber(20), domates(30), ekmek(15), kasar(20), karabiber, tuz],
    pure,
  ]),
  yemek('eksili-kofte', 'Ekşili köfte', 143, [
    [SULU_KOFTE, kiyma(100), patates(70), pirinc(10), havuc(30), sogan(10), maydanoz(5), un(10), ekmek(15), yumurta(5), limonSuyu(5), yag(5), karabiber, tuz],
  ], 'Rehber pirinç veya bulgur yazıyor, pirinç alındı.'),

  // Balık ve tavuk
  yemek('alabalik-tava', 'Alabalık tava', 144, [
    [BALIK_TAVA, alabalik(145), misirUnu(30), limon, { ...tuz, gram: 2 }, kizartma(175)],
  ], 'Rehber 200 g bütün balık yazıyor. Bognár Tablo 13: bütün alabalığın pişmiş eti 0,58, filetonunki 0,80; buna göre 145 g et sayıldı.'),
  yemek('hamsi-bugulama', 'Hamsi buğulama', 144, [
    [BALIK_BUGULAMA, hamsi(145), misirUnu(30), limon, yag(10), tuz],
  ], 'Rehber 200 g bütün balık yazıyor. Hamsi için et oranı yok, alabalığınki (145 g) kullanıldı.'),
  yemek('firin-tavuk', 'Fırın tavuk (patatesli)', 144, [
    [FIRIN_TAVUK, tavuk(193), patates(100), yag(10), salca(10), karabiber, tuz],
  ], 'Rehber 250 g kemikli but yazıyor. Bognár Tablo 9: kemiksiz 0,58, kemikli 0,75; buna göre 193 g et sayıldı.'),
  yemek('sebzeli-firin-tavuk', 'Sebzeli fırın tavuk', 145, [
    [FIRIN_TAVUK, tavuk(193), patates(40), havuc(30), bezelye(30), yag(20), salca(10), karabiber, tuz],
  ], 'Rehber 250 g kemikli but yazıyor. Bognár Tablo 9: kemiksiz 0,58, kemikli 0,75; buna göre 193 g et sayıldı.'),
  yemek('haslama-tavuk', 'Haşlama tavuk (patatesli)', 145, [
    [HASLAMA_TAVUK, tavuk(193), patates(100), maydanoz(5), un(5), limonSuyu(1.5), sogan(10)],
  ], 'Rehber 250 g kemikli tavuk yazıyor. Bognár Tablo 9: kemiksiz 0,58, kemikli 0,75; buna göre 193 g et sayıldı.'),
  yemek('izgara-tavuk', 'Izgara tavuk', 144, [[TAVUK_IZGARA, tavukGogus(175), karabiber, tuz, orana(yag(10))]], 'Rehber kemiksiz tavuk eti yazıyor, göğüs alındı.', 'Akan yağ düşülmedi.'),

  // Etli sebze
  yemek('etli-bamya', 'Etli bamya', 145, [
    [ETLI_SEBZE, kemikli(50), bamya(150), domates(10), sogan(10), limon, un(5), yag(2.5), salca(10), karabiber, tuz],
  ]),
  yemek('etli-bezelye', 'Etli bezelye', 145, [
    [BEZELYE, kemikli(50), bezelye(125), patates(20), havuc(10), sogan(10), domates(10), un(5), yag(2.5), salca(10), tuz],
  ]),
  yemek('etli-patates', 'Etli patates', 145, [
    [PATATES_YEMEGI, kemikli(50), patates(200), domates(10), sogan(10), maydanoz(5), biber(10), yag(2.5), biberSalcasi, salca(10), karabiber, tuz],
  ]),
  yemek('etli-pirasa', 'Etli pırasa', 145, [
    [PIRASA, kemikli(50), pirasa(200), yag(2.5), salca(10), biberSalcasi, karabiber, tuz],
    [PILAV, pirinc(10)],
  ]),
  yemek('etli-taze-fasulye', 'Etli taze fasulye', 146, [
    [ETLI_FASULYE, kemikli(50), tazeFasulye(175), domates(10), un(5), sogan(10), yag(2.5), salca(10), karabiber, tuz],
  ]),
  yemek('etli-turlu', 'Etli türlü', 146, [
    [ETLI_SEBZE, kemikli(50), tazeFasulye(50), domates(40), havuc(20), kabak(30), patates(50), patlican(45), biber(10), un(5), salca(10), tuz, kizartma(118)],
  ]),
  yemek('kabak-kalye', 'Kabak kalye', 147, [
    [KABAK, kiyma(40), kabak(200), sogan(10), domates(10), dereotu(5), yag(2.5), salca(10), tuz],
    [PILAV, pirinc(10)],
  ]),
  yemek('kabak-musakka', 'Kabak musakka', 147, [
    [KABAK, kiyma(40), kabak(200), dereotu(3), domates(10), sogan(10), un(5), salca(10), karabiber, tuz, kizartma(200)],
  ]),
  yemek('kiymali-ispanak', 'Kıymalı ıspanak', 147, [
    [ISPANAK, kiyma(40), ispanak(175), domates(20), yag(2.5), salca(10), karabiber, tuz],
    [PILAV, pirinc(10)],
  ]),
  yemek('kiymali-kapuska', 'Kıymalı kapuska', 147, [
    [LAHANA, kiyma(40), lahana(200), domates(10), biber(10), sogan(10), un(2), yag(2.5), salca(10), karabiber, tuz],
    [PILAV, bulgur(10)],
  ]),
  yemek('kiymali-karnabahar', 'Kıymalı karnabahar', 147, [
    [KARNABAHAR, kiyma(40), karnabahar(175), sogan(10), domates(10), un(5), yag(2.5), biberSalcasi, salca(10), karabiber, tuz],
  ]),
  yemek('kiymali-semizotu', 'Kıymalı semizotu', 148, [
    [YAPRAKLI, kiyma(40), semizotu(200), domates(10), yag(2.5), salca(10), biberSalcasi, karabiber, tuz],
    [PILAV, pirinc(10)],
  ]),
  yemek('patates-oturtma', 'Patates oturtma', 148, [
    [ETLI_SEBZE, kiyma(40), patates(200), sogan(10), un(5), biber(10), domates(10), salca(10), karabiber, tuz, kizartma(200)],
  ], DEMET),

  // Dolma ve sarma
  yemek('etli-biber-dolmasi', 'Etli biber dolması', 149, [
    [DOLMA, kiyma(40), biber(150), sogan(20), pirinc(25), un(5), maydanoz(5), dereotu(5), domates(20), yag(2.5), salca(10), karabiber, tuz],
  ]),
  yemek('etli-kabak-dolmasi', 'Etli kabak dolması', 149, [
    [DOLMA, kiyma(40), kabak(200), sogan(10), pirinc(10), un(5), dereotu(3), domates(10), yag(2.5), salca(10), karabiber, tuz],
  ], BENZER),
  yemek('etli-karisik-dolma', 'Etli karışık dolma', 149, [
    [DOLMA, kiyma(40), kabak(100), patlican(100), sogan(10), maydanoz(5), domates(20), un(5), yag(2.5), salca(10), karabiber, tuz],
  ], BENZER),
  yemek('etli-lahana-sarmasi', 'Etli lahana sarması', 149, [
    [SARMA, kiyma(40), lahana(150), pirinc(10), sogan(20), domates(10), un(5), yag(2.5), salca(10), karabiber, tuz],
  ]),
  yemek('etli-patlican-dolmasi', 'Etli patlıcan dolması', 150, [
    [DOLMA, kiyma(40), patlican(200), salca(10), un(5), biberSalcasi, domates(10), sogan(20), maydanoz(5), yag(2.5), karabiber, tuz],
  ], BENZER),

  // Baklagil ve yumurta
  yemek('etli-nohut', 'Etli nohut', 150, [
    [BAKLIYAT, kemikli(50), nohut(60), sogan(20), un(5), domates(10), yag(2.5), salca(10), biberSalcasi, karabiber, tuz],
  ], 'Nohut yemeği için oran yok, kuru fasulyeninki kullanıldı.'),
  yemek('kiymali-yesil-mercimek', 'Kıymalı yeşil mercimek', 151, [
    [MERCIMEK, kiyma(40), mercimek(60), un(5), domates(10), yag(2.5), biberSalcasi, salca(10), karabiber, tuz],
  ]),
  yemek('kiymali-yumurta', 'Kıymalı yumurta', 151, [
    [SAHANDA, kiyma(50), yumurta(50), biber(10), sogan(20), domates(10), yag(2.5), salca(10), biberSalcasi, karabiber, tuz],
  ]),
  yemek('menemen', 'Menemen', 151, [
    [SAHANDA, yumurta(50), yag(5)],
    [MEYVE_SEBZE, biber(20), domates(100), sogan(30), salca(5), karabiber, tuz],
  ]),
  yemek('yumurtali-ispanak', 'Yumurtalı ıspanak', 152, [
    [ISPANAK, ispanak(150), domates(10), sogan(20), yag(2.5), salca(10), karabiber, tuz],
    [SAHANDA, yumurta(50)],
  ]),

  // Çorbalar
  corba('bezelye-corbasi', 'Bezelye çorbası', 152, [bezelye(30), dereotu(3), sut(40), un(15), yag(5), karabiber]),
  corba('domates-corbasi', 'Domates çorbası (kaşarlı)', 152, [domates(5), biberSalcasi, salca(20), kasar(20), sut(20), un(15), yag(5)]),
  corba('dugun-corbasi', 'Düğün çorbası', 152, [dana(20), limon, un(15), yumurta(2), yag(5)]),
  corba('ezogelin-corbasi', 'Ezogelin çorbası', 152, [kirmiziMercimek(20), bulgur(3), pirinc(3), limon, un(10), yag(5), salca(10), karabiber], 'Kuru nane sayılmadı.'),
  corba('koylu-corbasi', 'Köylü çorbası', 153, [mercimek(15), eriste(10), un(5), yag(5), biberSalcasi, salca(5)], 'Kuru nane sayılmadı.'),
  corba('mantar-corbasi', 'Mantar çorbası (sütlü)', 153, [mantar(30), sut(40), un(15), yag(7.5), karabiber], DEMET),
  corba('misir-corbasi', 'Mısır çorbası', 153, [misir(30), sut(40), un(15), dereotu(3), yag(7.5), karabiber]),
  corba('patates-corbasi', 'Patates çorbası', 154, [patates(30), sut(40), un(10), yag(5), karabiber]),
  corba('pirinc-corbasi', 'Pirinç çorbası', 154, [pirinc(15), domates(10), limon, maydanoz(5), salca(10), un(10), yag(5)]),
  corba('romen-corbasi', 'Romen çorbası', 154, [kiyma(20), limon, un(10), yogurt(30), yumurta(2), yag(5)]),
  corba('sebze-corbasi', 'Sebze çorbası (sütlü)', 154, [patates(10), havuc(10), kabak(10), sut(40), un(10), yag(5)], DEMET),
  corba('sehriye-corbasi', 'Şehriye çorbası', 154, [{ ...makarna(10), ad: 'Şehriye (çiğ)' }, un(10), limon, maydanoz(5), yag(5), salca(10), karabiber]),
  corba('toyga-corbasi', 'Toyga çorbası', 155, [nohut(5), yarma(15), yogurt(50), yumurta(2), un(10), yag(5)], 'Kuru nane sayılmadı.'),
  corba('yayla-corbasi', 'Yayla çorbası', 155, [yogurt(50), pirinc(10), un(10), yumurta(2), yag(5)], 'Kuru nane sayılmadı.'),
  corba('yarmali-yogurt-corbasi', 'Yarmalı yoğurt çorbası', 155, [yarma(10), yogurt(25), suzme(25), yumurta(2), un(10), yag(5)], 'Kuru nane sayılmadı.'),

  // Pilavlar
  yemek('bulgur-pilavi', 'Bulgur pilavı', 155, [[KARISIK_PILAV, bulgur(50), biber(10), salca(2), tuz, orana(yag(10))]]),
  yemek('ic-pilav', 'İç pilav', 155, [
    [KARISIK_PILAV, pirinc(60), sogan(5), tuz, orana(yag(10))],
    [PISMEDEN, camFistigi(3), kusUzumu(2.5), karabiber],
  ], 'Yenibahar ve tarçın sayılmadı.'),
  yemek('kuskus-pilavi', 'Kuskus pilavı', 156, [[KUSKUS, kuskus(50), karabiber, tuz, orana(yag(10))]]),
  yemek('mercimekli-bulgur-pilavi', 'Mercimekli bulgur pilavı', 156, [
    [KARISIK_PILAV, bulgur(50), mercimek(15), biber(10), domates(10), sogan(10), karabiber, tuz, orana(yag(10))],
  ]),
  yemek('meyhane-pilavi', 'Meyhane pilavı', 156, [
    [KARISIK_PILAV, bulgur(50), biber(10), domates(10), sogan(10), salca(10), karabiber, tuz, orana(yag(10))],
  ], 'Kuru nane sayılmadı.'),
  yemek('nohutlu-pirinc-pilavi', 'Nohutlu pirinç pilavı', 156, [[KARISIK_PILAV, pirinc(60), nohut(20), tuz, orana(yag(10))]]),
  yemek('sebzeli-pirinc-pilavi', 'Sebzeli pirinç pilavı', 157, [
    [PILAV, pirinc(60), tuz, orana(yag(10))],
    [KOK_SEBZE, bezelye(20), havuc(10)],
  ], DEMET),
  yemek('sehriyeli-pirinc-pilavi', 'Şehriyeli pirinç pilavı', 157, [
    [PILAV, pirinc(60), { ...makarna(10), ad: 'Şehriye (çiğ)' }, tuz, orana(yag(10))],
  ]),

  // Makarnalar
  yemek('cevizli-eriste', 'Cevizli erişte', 157, [
    [ERISTE, eriste(50), tuz, orana(yag(5)), orana(tereyagi(5))],
    [PISMEDEN, ceviz(5), karabiber],
  ]),
  yemek('firin-makarna', 'Fırın makarna', 157, [
    [MAKARNA, makarna(60), tuz, orana(yag(10))],
    [PEYNIRLI, peynir(20), kasar(20), sut(20), yumurta(8.3), un(20), maydanoz(5)],
  ]),
  yemek('kiymali-makarna', 'Kıymalı makarna', 157, [
    [MAKARNA, makarna(60), tuz, orana(yag(10))],
    [BOLONEZ, kiyma(20), domates(20), biber(10), sogan(20), salca(10), karabiber],
  ]),
  yemek('peynirli-makarna', 'Peynirli makarna', 157, [
    [MAKARNA, makarna(60), tuz, orana(yag(10))],
    [PISMEDEN, peynir(20), karabiber],
  ], DEMET),
  yemek('peynirli-eriste', 'Peynirli erişte', 158, [
    [ERISTE, eriste(50), tuz, orana(yag(10))],
    [PISMEDEN, peynir(20)],
  ]),
  yemek('sade-makarna', 'Sade makarna (yağlı)', 158, [[MAKARNA, makarna(60), tuz, orana(yag(10))]]),
  yemek('salcali-makarna', 'Salçalı makarna', 158, [
    [MAKARNA, makarna(60), tuz, orana(yag(10))],
    [PISMEDEN, salca(10), biberSalcasi, karabiber],
  ]),
  yemek('spagetti-napoliten', 'Spagetti napoliten', 158, [
    [MAKARNA, { ...makarna(60), ad: 'Spagetti (çiğ)' }, tuz, orana(yag(10))],
    [MEYVE_SEBZE, biber(10), domates(30), salca(10), biberSalcasi, karabiber],
  ], DEMET),
  yemek('spagetti-bolonez', 'Spagetti bolonez', 159, [
    [MAKARNA, { ...makarna(60), ad: 'Spagetti (çiğ)' }, tuz, orana(yag(10))],
    [BOLONEZ, kiyma(20), havuc(5), domates(20), sogan(20), biber(10), biberSalcasi, salca(10), karabiber],
  ]),

  // Zeytinyağlılar
  yemek('zeytinyagli-bakla', 'Zeytinyağlı bakla', 159, [
    [TAZE_FASULYE, bakla(200), dereotu(5), sogan(25), limon, un(5), zeytinyagi(10), tuz],
  ], 'Taze bakla için oran yok, taze fasulyeninki kullanıldı.'),
  yemek('zeytinyagli-barbunya', 'Zeytinyağlı barbunya', 159, [
    [BAKLIYAT, barbunya(60), sogan(10), limon, zeytinyagi(10), salca(10), tuz],
    [KOK_SEBZE, havuc(20), patates(20)],
  ], DEMET),
  yemek('zeytinyagli-biber-dolmasi', 'Zeytinyağlı biber dolması', 160, [
    [DOLMA, biber(150), pirinc(40), domates(10), sogan(10), zeytinyagi(10), limon, camFistigi(3), kusUzumu(2), karabiber, tuz],
  ], 'Kuru nane sayılmadı.'),
  yemek('zeytinyagli-kereviz', 'Zeytinyağlı kereviz', 160, [
    [KOK_SEBZE, kereviz(180), bezelye(20), havuc(20), patates(70), limon, sogan(5), un(5), zeytinyagi(10), tuz],
  ], DEMET),
  yemek('zeytinyagli-patlican', 'Zeytinyağlı patlıcan', 160, [
    [PATLICAN, patlican(200), domates(5), sogan(10), biber(5), zeytinyagi(10), salca(5), tuz],
  ]),
  yemek('zeytinyagli-pirasa', 'Zeytinyağlı pırasa', 160, [
    [PIRASA, pirasa(200), havuc(10), limon, zeytinyagi(10), salca(5), tuz],
    [PILAV, pirinc(5)],
  ]),
  yemek('zeytinyagli-taze-fasulye', 'Zeytinyağlı taze fasulye', 161, [
    [TAZE_FASULYE, tazeFasulye(175), domates(10), sogan(10), zeytinyagi(10), salca(5), tuz],
  ]),

  // Kızartmalar
  yemek('havuc-kizartmasi', 'Havuç kızartması', 161, [
    [HAMURLU_KIZARTMA, havuc(200), un(20), yumurta(25), tuz, kizartma(245)],
  ], BENZER),
  yemek('yogurtlu-karisik-kizartma', 'Yoğurtlu karışık kızartma', 161, [
    [PATATES_KIZARTMA, biber(10), patlican(50), kabak(50), patates(100), tuz, kizartma(202)],
    [PISMEDEN, yogurt(100)],
  ], 'Bütün sebzelere patates kızartmasının oranı uygulandı.'),
  yemek('kabak-kizartmasi', 'Kabak kızartması', 161, [[HAMURLU_KIZARTMA, kabak(200), un(20), tuz, kizartma(220)]], BENZER),
  yemek('soslu-kizartma', 'Soslu kızartma', 161, [
    [PATATES_KIZARTMA, patates(50), patlican(100), kabak(50), kizartma(184)],
    [MEYVE_SEBZE, domates(50), salca(10), tuz],
  ], 'Bütün sebzelere patates kızartmasının oranı uygulandı.'),
  yemek('saksuka', 'Şakşuka', 161, [
    [PATATES_KIZARTMA, patates(50), patlican(200), biber(10), kizartma(227)],
    [MEYVE_SEBZE, domates(20), sogan(15), salca(10), tuz],
  ], 'Bütün sebzelere patates kızartmasının oranı uygulandı.'),
  yemek('karnabahar-kizartmasi', 'Karnabahar kızartması', 162, [
    [HAMURLU_KIZARTMA, karnabahar(200), un(20), yumurta(25), tuz, kizartma(245)],
  ], BENZER),

  // Börekler
  yemek('kiymali-kol-boregi', 'Kıymalı kol böreği', 162, [
    [BOREK, yufka(85), kiyma(25), sogan(10), sut(50), yumurta(10), yag(20), tuz],
  ], DEMET, 'Börek için oran yok, pizzanınki kullanıldı.'),
  yemek('kiymali-tepsi-boregi', 'Kıymalı tepsi böreği', 162, [
    [BOREK, yufka(85), kiyma(25), sogan(10), sut(50), yumurta(10), yag(20), tuz],
  ], DEMET, 'Börek için oran yok, pizzanınki kullanıldı.'),
  yemek('sigara-boregi', 'Sigara böreği', 162, [
    [BOREK, yufka(85), peynir(30), maydanoz(5), kizartma(120)],
  ], '1/30 yumurta sayılmadı.', 'Börek için oran yok, pizzanınki kullanıldı.'),
  yemek('peynirli-tepsi-boregi', 'Peynirli tepsi böreği', 162, [
    [BOREK, yufka(85), peynir(30), sut(50), yumurta(10), yag(20)],
  ], DEMET, 'Börek için oran yok, pizzanınki kullanıldı.'),
  yemek('talas-boregi', 'Talaş böreği', 163, [
    [MILFOY, milfoy(100), yumurta(5)],
    [ETLI_SEBZE, dana(30), havuc(10), bezelye(10), sogan(10), karabiber, tuz, orana(yag(20))],
  ]),
  yemek('patatesli-kol-boregi', 'Patatesli kol böreği', 163, [
    [BOREK, yufka(85), patates(50), sogan(10), sut(50), yumurta(10), yag(20), karabiber, tuz],
  ], DEMET, 'Börek için oran yok, pizzanınki kullanıldı.'),
  yemek('puf-boregi', 'Puf böreği (milföy)', 163, [
    [MILFOY, milfoy(100), kiyma(25), yumurta(5), karabiber, tuz],
  ], DEMET),

  // Tatlılar
  yemek('armut-tatlisi', 'Armut tatlısı', 164, [
    [MEYVE_TATLISI, armut(200), seker(50)],
    [PISMEDEN, santi(15), ceviz(5), sut(5)],
  ]),
  yemek('ayva-tatlisi', 'Ayva tatlısı', 164, [
    [MEYVE_TATLISI, ayva(250), elma(50), seker(50)],
    [PISMEDEN, ceviz(10), santi(15)],
  ]),
  yemek('cevizli-baklava', 'Cevizli baklava', 164, [
    [BAKLAVA, ceviz(15), nisasta(20), un(25), yumurta(5), margarin(20)],
    [SERBET, seker(50)],
  ]),
  yemek('cikolatali-puding', 'Çikolatalı puding', 164, [
    [MUHALLEBI, sut(200), kakao(0.8), cikolata(10), nisasta(10), pralin(10), seker(40), yumurta(5)],
  ], VANILYA),
  yemek('asure', 'Aşure', 164, [
    [BAKLIYAT, yarma(15), ceviz(10), findik(10), incir(10), kayisi(10), kuruFasulye(10), uzum(10), nisasta(10), nohut(10), seker(40)],
  ], 'Aşure için oran yok, kuru fasulyeninki kullanıldı.', 'Tarçın sayılmadı.'),
  yemek('dilber-dudagi', 'Dilber dudağı', 165, [
    [KEK, un(25), yumurta(16.7), kizartma(42)],
    [SERBET, seker(50)],
  ], HAMUR),
  yemek('ekler-pasta', 'Ekler pasta', 165, [
    [KURABIYE, un(15), yumurta(50), margarin(25)],
    [MUHALLEBI, sut(60), nisasta(6), seker(15), pralin(15), cikolata(5)],
  ], VANILYA),
  yemek('sekerpare', 'Şekerpare', 165, [
    [KURABIYE, irmik(10), pudraSekeri(10), un(30), yumurta(10), margarin(15)],
    [SERBET, seker(50)],
  ], VANILYA),
  yemek('keskul', 'Keşkül', 165, [[MUHALLEBI, sut(200), nisasta(10), seker(40), yumurta(5)]], VANILYA),
  yemek('firin-sutlac', 'Fırın sütlaç', 165, [[SUTLAC, sut(200), nisasta(10), pirinc(10), seker(40), yumurta(5)]], VANILYA),
  yemek('hurma-tatlisi', 'Hurma tatlısı', 165, [
    [KURABIYE, irmik(10), pudraSekeri(10), un(40), yumurta(5), margarin(10)],
    [SERBET, seker(40)],
  ], '1 g maya sayılmadı.'),
  yemek('irmik-helvasi', 'İrmik helvası', 165, [
    [IRMIK_TATLISI, camFistigi(5), irmik(50), antepFistigi(2.5), sut(30), seker(40), margarin(20)],
  ], 'Rehber yalnızca "fıstık" yazıyor, Antep fıstığı alındı.'),
  yemek('kabak-tatlisi', 'Kabak tatlısı', 166, [
    [KABAK_TATLISI, balKabagi(350), seker(40)],
    [PISMEDEN, ceviz(15)],
  ], 'Rehber kabağı soyulmamış yazıyor olabilir; gramın tamamı sayıldı.'),
  yemek('tulumba-tatlisi', 'Tulumba tatlısı', 166, [
    [KEK, un(25), yumurta(16.7), kizartma(42)],
    [SERBET, seker(50)],
  ], HAMUR),
  yemek('un-helvasi', 'Un helvası', 166, [
    [IRMIK_TATLISI, camFistigi(5), un(50), margarin(20)],
    [SERBET, seker(40)],
  ], 'Un helvası için oran yok, irmik tatlısınınki kullanıldı.'),
  yemek('kalburabasti', 'Kalburabastı', 166, [
    [KURABIYE, un(50), ceviz(10), sut(20), yumurta(5), margarin(25)],
    [SERBET, seker(50)],
  ], '1 g maya ve karbonat sayılmadı.'),
  yemek('kazandibi', 'Kazandibi', 166, [[MUHALLEBI, sut(200), nisasta(10), pudraSekeri(5), seker(40), yumurta(5)]], VANILYA),
  yemek('krem-sokola', 'Krem şokola', 166, [
    [MUHALLEBI, sut(200), cikolata(10), kakao(0.8), nisasta(8), seker(40), yumurta(5), pralin(5)],
  ]),
  yemek('supangle', 'Supangle', 167, [
    [MUHALLEBI, sut(200), kakao(0.8), cikolata(10), nisasta(8), pralin(10), seker(40), yumurta(5)],
  ]),
  yemek('muzlu-rulo-pasta', 'Muzlu rulo pasta', 167, [
    [KEK, un(12), yumurta(75), seker(30), nisasta(10)],
    [PISMEDEN, sut(60), santi(6), muz(30)],
  ], VANILYA),
  yemek('revani', 'Revani', 167, [
    [KEK, irmik(30), un(20), yumurta(50), hindistanCevizi(10)],
    [SERBET, seker(40)],
  ]),
  yemek('vezir-parmagi', 'Vezir parmağı', 167, [
    [KEK, un(25), yumurta(16.7), margarin(10)],
    [SERBET, seker(50)],
  ], HAMUR),
  yemek('irmikli-puding', 'İrmikli puding', 168, [
    [IRMIK_TATLISI, irmik(30), sut(200), seker(40), yumurta(5), pralin(20)],
  ], VANILYA),
  yemek('hanim-gobegi', 'Hanım göbeği', 168, [
    [KEK, un(25), yumurta(16.7), kizartma(42)],
    [SERBET, seker(50)],
  ], HAMUR),

  // Salatalar
  yemek('beyaz-lahana-salatasi', 'Beyaz lahana salatası', 169, [[PISMEDEN, lahana(200), limon, zeytinyagi(5)]], DEMET),
  yemek('coban-salata', 'Çoban salata', 169, [
    [PISMEDEN, biber(20), domates(130), limon, misir(10), salatalik(50), sogan(20), zeytinyagi(5)],
  ], DEMET),
  yemek('domatesli-aysberg-salata', 'Domatesli aysberg salata', 169, [[PISMEDEN, marul(77), domates(50), limon, zeytinyagi(5)]], DEMET),
  yemek('fasulye-piyazi', 'Fasulye piyazı', 169, [
    [[2.5, 'Tablo 20, Beans (white and red), boiled'], kuruFasulye(60)],
    [PISMEDEN, yesilSogan(20), limon, siyahZeytin(20), zeytinyagi(5)],
  ], DEMET, '1/4 yumurta beyazı sayılmadı.', 'Zeytinin rengi yazmıyor, siyah zeytin alındı.'),
  yemek('havuc-salatasi', 'Havuç salatası', 169, [[PISMEDEN, havuc(200), limon, zeytinyagi(5)]], DEMET),
  yemek('mevsim-salata-kis', 'Mevsim salata (kış)', 169, [
    [PISMEDEN, havuc(50), morLahana(50), marul(108), limon, misir(20), zeytinyagi(5)],
  ]),
  yemek('mevsim-salata-yaz', 'Mevsim salata (yaz)', 170, [
    [PISMEDEN, domates(50), salatalik(50), marul(108), limon, zeytinyagi(5)],
  ], DEMET),
  yemek('misirli-aysberg-salata', 'Mısırlı aysberg salata', 170, [[PISMEDEN, marul(108), misir(10), limon, zeytinyagi(5)]], DEMET),
  yemek('patates-salatasi', 'Patates salatası (zeytinyağlı)', 170, [
    [[1, 'Tablo 21, Potato, without peel, boiled'], patates(150)],
    [PISMEDEN, yesilSogan(20), nane(10), biber(10), siyahZeytin(10), zeytinyagi(5), limon],
  ], DEMET),
]

export const YEMEKLER: Yemek[] = [...ILK_YEMEKLER, ...TARIFLER]
