# Fittingo tasarımı

Seçilen tasarım: **Dolan gün.** Bugün ekranının üst alanı bir bardaktır; yenen her öğün kendi rengiyle alttan yükselir. Yeni ve değişen her ekran bu kurallara uyar.

## Renkler

Tema Diğer sekmesinden seçilir: Otomatik (telefonun ayarını izler), Açık veya Koyu. Renkler `src/stil.css` içinde değişken olarak bir kez tanımlanır, başka yere renk kodu yazılmaz.

| Değişken | Görevi | Açık | Koyu |
|---|---|---|---|
| `--zemin` | Sayfa ve sekme çubuğu | `#ffffff` | `#0c0d0e` |
| `--alan` | Bugün'ün üst alanı, bardağın boş kısmı | `#ffe3d1` | `#212327` |
| `--kart` | Kartlar | `#fff3ea` | `#191b1e` |
| `--sonuk` | Boş ikon kutusu, çubukların boş kısmı | `#f6dccd` | `#3a3d43` |
| `--kenar` | Yazı kutularının kenarı | `#a88373` | `#757a83` |
| `--yazi` | Yazı, dolu çubuk | `#2b130a` | `#f4f5f6` |
| `--soluk` | İkinci derece yazı | `#75564a` | `#a8adb4` |
| `--vurgu` | Etkin sekme, bağlantı, odak çizgisi | `#b23c06` | `#ff9a63` |
| `--dugme` | Ana düğmenin zemini | `#2b130a` | `#f4f5f6` |
| `--dugme-yazi` | Ana düğmenin yazısı | `#ffffff` | `#141517` |
| `--hata` | Hata ve silme | `#b3261e` | `#ffb4ab` |

**Koyu temada kahverengi kullanılmaz.** Zeminler siyah ve nötr gridir; rengi yalnızca öğünler ve vurgu verir.

### Öğün renkleri

| Öğün | Değişken | Açık | Koyu | İkon |
|---|---|---|---|---|
| Kahvaltı | `--kahvalti` | `#ffc93c` | `#f5c03a` | Gün doğumu |
| Öğle | `--ogle` | `#ff8a4c` | `#f98a52` | Güneş |
| Akşam | `--aksam` | `#8fb8ff` | `#8fb8ff` | Ay |
| Ara öğün | `--ara` | `#ff9ec0` | `#ff9ec0` | Elma |

- Öğün renginin üstündeki yazı ve ikon iki temada da koyudur (`--ogun-yazi`): açıkta `#2b130a`, koyuda `#141517`.
- Bu dört renk yalnızca öğünü anlatır; süs, uyarı veya başka bir anlam için kullanılmaz.
- Öğün hiçbir yerde yalnızca renkle anlatılmaz, yanında ikonu veya adı bulunur.

### Kategori ve makro renkleri

Besinler ekranındaki kutuların rengi `--kat-...` değişkenleridir: açıkta yumuşak, koyuda derin tonlar. Üstlerindeki yazı ve ikon `--yazi` rengindedir. Kategori her zaman adı ve ikonuyla birlikte gösterilir.

| Makro | Değişken | Açık | Koyu |
|---|---|---|---|
| Yağ | `--yag` | `#1f5f78` | `#a5dcea` |
| Protein | `--protein` | `#3f9c74` | `#52b98a` |
| Karbonhidrat | `--karbonhidrat` | `#c3b1f0` | `#7a66b8` |

Makro renkleri yalnızca besin bardağında kullanılır; gramları yanında yazar, anlamları listenin üstünde açıklanır.

### Okunurluk

Yazı ile zemini arasındaki kontrast en az 4,5:1, kutu kenarı ve anlamlı ikonlarda en az 3:1 olur. Kapalı düğmeler bunun dışındadır. Tablodaki renkler ölçüldü; bir renk değişirse yeniden ölçülür.

## Yazı

**Nunito**; yüklenemezse iPhone'un kendi yazı tipi. İnternetsiz çalışması için dosyası uygulamanın içinde durur, dışarıdan yüklenmez.

| Kullanım | Boyut | Kalınlık |
|---|---|---|
| Bugün'ün büyük sayısı | 62 px | 800 |
| Ekran başlığı | 28 px (Bugün'de 22 px) | 800 |
| Kart ve bölüm başlığı | 17 px | 800 |
| Gövde, düğme, yazı kutusu | 16–17 px | 600; ana düğmede 800 |
| İkinci derece yazı | 14–15 px | 500–600 |
| Sekme adı ve en küçük yazı | 13 px | 500; etkin sekmede 700 |

- 13 px'ten küçük yazı yoktur. Yazı kutuları en az 16 px'tir; yoksa iPhone sayfayı kendiliğinden yakınlaştırır.
- Rakamlar eşit genişliktedir (`tabular-nums`), değişince yerinden oynamaz.
- Başlıklar cümle düzenindedir: "Ara öğün". Bütünü büyük harf yazılmaz.
- Sayılar Türkçe yazılır: 1.340 ve 62,5.

## İkonlar

- Kendi çizgi ikonlarımız: 24×24 alan, 2–2,4 px çizgi, yuvarlak uç, içi boş. Rengini yazıdan alır.
- Emoji ve ikon kütüphanesi kullanılmaz.
- Sekmede 23 px, öğün kutusunda 24 px, düğmede 22 px.
- Yalnızca ikon olan düğmenin ekran okuyucu için adı olur: "Kahvaltı için ekle".

## Uygulama simgesi

"Denge": lacivert gece zemininde üst üste dengede duran dört taş (mavi, mercan, krem, sarı). Yazı içermez. 3B görüntüyü `araclar/simge/ciz.mjs` üretir; boyutları `public/denge-...png` dosyalarıdır. Simge değişirse dosya adı da değişir, yoksa telefon eskisini göstermeye devam edebilir.

## Ölçüler ve parçalar

- Sayfanın yan boşluğu 16–20 px, kartların arası 9 px.
- Dokunulan her şey en az 44×44 px'tir.
- Köşeler: üst alanın altı 36 px, kart 20 px, ikon kutusu 14 px, yazı kutusu 12 px; düğmeler tam yuvarlak.
- Gölge ve renk geçişi yoktur; parçaları renk alanları ayırır.
- **Kart:** solda renkli ikon kutusu, ortada ad ve ayrıntı, sağda yuvarlak **+** düğmesi. Ayrıntı sığmazsa üç noktayla kesilir.
- **Ana düğme** dolu, ikinci derece düğme 2 px çerçevelidir. Ekranda tek ana düğme bulunur; kartlardaki **+** ve **Set ekle** düğmeleri ayrıdır.
- **Liste kartı:** Köşesi 16 px, içi alçak: ad kalın, ayrıntı altında ve soluk. Besinin solunda öğün rengi değil, küçük bardağı durur.
- **Boş liste:** 36 px ikon ve ne yapılacağını söyleyen tek cümle.
- Formlarda düğmeler altta, başparmağın yanında durur.

## Bardak

- Boş üst alan hedefi, kesikli çizgi hedef çizgisini gösterir. Her öğünün yüksekliği `öğünün kalorisi ÷ hedef` kadardır.
- Alttan yukarı sıra sabittir: kahvaltı, öğle, akşam, ara öğün. Boş öğün katman oluşturmaz.
- Katmanların üstü hafif dalgalıdır. İkon katmana sığmıyorsa çizilmez.

| Durum | Büyük sayı | Bardak |
|---|---|---|
| Hedefin altında | "1.060 kcal kaldı" | Çizginin altında |
| Hedef aşıldı | "120 kcal fazla" | Çizgiyi aşar, ekranın üstünden taşmaz |
| Hedef yok | "1.340 kcal yendi" | Çizgi yok; katmanlar yalnızca öğünlerin payını gösterir, altta "Günlük hedef gir" düğmesi |
| Hiç kayıt yok | Hedefin tamamı | Boş |

- Çizginin altında, sağda hedef ve yenen toplam yazar. Kendi zemini vardır, dalga gelince de okunur.
- Aşma bir uyarı veya hata değildir; kırmızı kullanılmaz.
- Dalga büyük sayının arkasına yükseldiğinde, sayının dalga üstünde kalan kısmı `--ogun-yazi` rengine döner. Koyu temada bu şarttır.
- Yemek eklenince dalga kısa ve yumuşak biçimde yükselir. iPhone'da "Hareketi Azalt" açıksa doğrudan yeni yerinde görünür.

## Besinler

- İlk görünüm: arama, favoriler ve iki sütun renkli kategori kutusu. Boş kategori gösterilmez. Kategorisiz besinler "Eklediklerim" kutusundadır.
- Arama her zaman bütün besinlerde çalışır; yazınca kutuların yerine sonuçlar gelir.
- Kutuya dokununca kategorinin sayfası açılır: üstte kategori renginde, altı 36 px yuvarlak alan ve geri düğmesi.
- **Küçük bardak** besinin 100 gramıdır (veya 100 ml'si). Alttan yukarı karbonhidrat, protein, yağ; boş kalan kısım su, lif ve benzeridir.
- Malzemelerinden hesaplanan yemekte "tahmini" etiketi bulunur. Kullanıcı değerini değiştirince etiket kalkar.

## Spor

Seçilen tasarım: **Saha.** Üstte iki bölüm bulunur: Spor (günün aktiviteleri) ve Antrenman (şablonlar, hareketler, geçmiş).

- Her aktivite, kendi renginde ve kendi çizimiyle bir karttır: halı sahada saha, koşuda pist, yüzmede kulvar ve kulaç, bisiklette tekerlekler, ağırlıkta halter. Yeni sporun da kendi rengi, ikonu ve çizimi olur; çizgiler yazının tam üstünden geçmez. Çizim yazının arkasında, %32 görünürlüktedir. Köşe 24 px.
- Renkler `--akt-...` değişkenleridir; üstlerindeki yazı `--yazi` rengindedir. Tür her zaman ikonu ve adıyla birlikte gösterilir.
- **Hafta şeridi** (seçilen taslak: Şerit): pazartesiden pazara yedi sütun. Her günde en çok iki ikon bulunur, fazlası "+2" gibi yazılır. Seçili gün `--dugme` zeminli, bugün `--vurgu` çerçevelidir; gelecek gün kesikli dairedir ve seçilemez.
- Günün altında yenen ile hedefin farkı yazar: "−200" veya "+200". Renkle iyi veya kötü denmez. Kartların altındaki dipnot da yalnızca seçili günün farkıdır. Öğün ya da hedef yoksa ikisi de yazmaz.
- **Ay takvimi** hafta yazısına dokununca şeridin yerine açılır. Aynı renk ve ikonlar kullanılır; hücrede tek ikon, birden çok kayıtta köşede sayı bulunur. Kalori farkı hücreye yazılmaz, seçili günün dipnotunda durur.
- Kartta en önemli değer büyüktür: skor 60 px, mesafe veya süre 46 px.
- Ağırlık antrenmanının her türünün kendi ikonu vardır, rengi hep `--akt-antrenman` kalır. Türü olmayan eski ikonu kullanır.
- Biten ağırlık antrenmanı kart olarak kendiliğinden görünür, ikinci kez girilmez.
- Formun üstü aktivitenin rengindedir. Skor, sahanın üstündeki artı ve eksiyle girilir; sayıya dokununca yazılabilir. Tempo ve hız yazarken görünür.
- Tür seçimi üç sütun renkli kutudur; bütün türler kaydırmadan görünür.

## Vücut

Seçilen tasarım: açılışta **Terazi**, "Değişimi gör" ile **Basamak**.

- Terazide ibre sabittir, kadran son kiloya döner. Son kilo ortada 64 px yazar.
- Hedef, kadranda `--vurgu` renginde kalın çizgidir. Hedef uzaksa ölçek genişler, çizgi hep görünür.
- Hedefin altına inmek veya üstünde olmak renkle iyi ya da kötü diye gösterilmez.
- Kilo `--olcu-kilo`, bel `--olcu-bel` rengindedir; kutularda ve basamaklarda aynıdır.
- **Basamak:** büyük sayı seçilen süredeki değişimdir ("−1,8 kg"); artış ve düşüş aynı renktedir. Basamağa dokunarak veya alttaki oklarla değeri okunur.
- Dikeyde en az 2 kg veya cm gösterilir, küçük oynama büyütülmez. Hedef kesikli çizgidir; ölçeği çok genişletecekse çizilmez, altında yazar.

## Üç hedef ve su

Seçilen tasarım: **Şerit**. Bugün'de makroların altında yan yana üç hedef durur.

- Adım (`--kat-ekmek`) ve günün hedefi (`--kat-yag`) dokununca işaretlenir ve renklenir.
- Su kutusu `--su` rengiyle alttan dolar; dokununca sürahi açılır, + düğmesi bardak ekler. Hedefe ulaşınca kendiliğinden tamam olur.
- 22.00'den 04.00'e kadar şeridin altında `--kat-yag` renginde, yarının hedefini onaylatan kart çıkar; onaylanınca tek satıra iner.
- Haftalık hedefler şeridin altında tek satırdır; her dokunuş bir bölme doldurur, tamamlanan satır `--kat-bakla` rengini alır. Hedef yoksa bölüm görünmez.
- Seri, "Hedefler" başlığının yanında alevle görünür: üç kat, her hedef bir katı yakar (`--kahvalti`, `--ogle`). Yanmayan kat `--kenar` renginde çizgidir. Dokununca Seri penceresi açılır.
- Geçmiş günün işareti değişir, hedefi değişmez. Yapılmayan hedef uyarı rengiyle gösterilmez.

- Sürahi 3 litredir, hedef `--vurgu` renginde kesikli çizgidir. Hedefi aşmak uyarı değildir.
- Eklenince bardak 1,5 saniyede dökülür; seviye ve sayı birlikte yükselir. "Hareketi Azalt" açıksa su doğrudan yeni yerindedir.
- Silinen su dökülmeden iner.

## Sekmeler

Altta beş sekme: Bugün, Besinler, Spor, Vücut, Diğer. Etkin sekme vurgu rengi ve kalın yazıyla gösterilir.
