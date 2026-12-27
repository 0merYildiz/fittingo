# Fittingo planı

Tek kişinin iPhone'da kullanacağı, internetsiz çalışan spor ve beslenme takip uygulaması.

## Verilen kararlar

| Konu | Karar |
|---|---|
| Teknoloji | React + Vite + TypeScript, ana ekrana eklenen PWA |
| Yayın | GitHub Pages, kod herkese açık |
| Veri | Yalnızca telefonda, IndexedDB'de |
| Miktar | Besin değerleri 100 g veya 100 ml için; isteğe bağlı porsiyon (ör. 1 adet = 55 g) |
| Besin listesi | Boş başladı; 3. adımda yaklaşık 1000 hazır besin eklenecek |
| Hedef | Elle girilir, her gün aynı; değişiklik geçmiş günleri etkilemez |
| Öğünler | Kahvaltı, öğle, akşam, ara öğün |
| Tarifler | Porsiyonla; pişmiş ağırlık girilmişse gramla da |
| Antrenman | Şablonla başlar, o gün hareket eklenip çıkarılabilir |
| Hareketler | Ağırlıklı ve vücut ağırlığıyla; set ve tekrarla kaydedilir |
| Aktiviteler | Ağırlık (push, pull, bacak), halı saha, koşu, yürüyüş, dinlenme ve özel tür; aynı güne birden çok |
| Aktivite ayrıntısı | Koşu: süre, km, tempo. Halı saha: skor, gol, asist. Ağırlık: bugünkü antrenman kaydı (set, ağırlık, tekrar, süre) |
| Antrenman programı | Haftanın günlerine bağlı değil, sabit bir düzeni yok |
| Vücut hedefi | Kilo, tarihsiz |
| Günlük hedefler | 3 hedef; her gün aynı olmak zorunda değil, kimi sabit kalır (adım gibi). Antrenmansız günde spor hedefi olmaz. 3'ün ikisi sabittir (adım ve su), biri güne göre değişir |
| Sabit hedefler | Adım ve su her gün sabittir; miktarları uygulamada girilir |
| Değişen hedefler | Her hafta yeniden seçilir, plan kendiliğinden tekrarlanmaz; her günün hedefi bir önceki akşam 22.00'den sonra gözden geçirilip kesinleştirilir. Kesinleşen hedef sorularak değiştirilebilir. Kesinlik bilgisi telefonda ayrı durur, yedeğe girmez |
| Su | Bardak bardak eklenir; dolu bardak büyük sürahiye dökülür, toplam litre sürahide birikir. Bardak 200 ml'dir; miktar elle de yazılabilir |
| Haftalık hedef | "Haftada 3 antrenman" gibi güne bağlı olmayan hedef. Her hafta yeniden seçilir, seriyi etkilemez |
| Antrenman ve kalori hedefi | Kullanıcı kendisi girer ve işaretler, kayıttan kendiliğinden işaretlenmez. G3 ile tek istisna gelir: "Kalori açığı", kullanıcı öğünlerinin bittiğini söyleyince değerlendirilir |
| Seri | 3 hedefin 2'si yapılınca sürer, 3'ü yapılınca ateş işareti çıkar; 1 veya 0 seriyi bozar |
| Görünüm | "Dolan gün" tasarımı, koyu ve açık tema; kuralları `DESIGN.md`'de |
| Grafik | Yalnızca vücut ölçülerinde; süresi 1 haftadan tüm zamanlara kadar seçilir |
| Geri yükleme | Yedek, mevcut verinin yerine geçer |
| Deneme | `deneme` dalından yayınlanır, "çalıştı" denince `main` dalına geçer |

**Şimdilik yok:** barkod, yapay zekâ, bildirim.

**Kişisel veri:** Öğün, antrenman, ölçü ve hedefler yalnızca telefonda durur. Koda, testlere, taslaklara ve `DESIGN.md`'ye yalnızca uydurma örnek değerler yazılır. Hazır besin listesi kişisel veri değildir, depoda durabilir. Kullanıcı kendi antrenman programını da (Full Body 1 ve 2) kişisel saymadı; hazır şablon olarak `src/hazirProgram.ts` dosyasındadır.

## Varsayımlar

Bunlar sorulmadı; yanlış olan varsa ilgili adımdan önce değiştirilir.

- Ağırlık birimi kg'dir. Ondalık sayı hem virgülle hem noktayla yazılabilir.
- Kalori etiketten veya kaynaktan alınır, makrolardan hesaplanmaz. 4P+4K+9Y yalnızca hata yakalamak için karşılaştırılır.
- Hesaplar yuvarlanmadan yapılır, yalnızca ekranda yuvarlanır.
- Gün, telefonun saatine göre 04.00'te başlar; 00.00-03.59 arasındaki kayıt önceki güne yazılır (`src/gun.ts`). Kaydın gerçek saati aynen saklanır. Yedek dosyasının adı takvim tarihini taşır.
- Günde tek kilo kaydı tutulur; ikincisi öncekinin yerine geçer.
- Dambılda tek dambılın ağırlığı yazılır.
- "Geçen sefer", o hareketin bulunduğu son bitmiş antrenmandır.
- Açık veya koyu tema Diğer sekmesinden seçilir, başlangıçta telefonun ayarını izler. Seçim telefona özeldir, yedeğe girmez.

## Ekranlar

Altta, başparmakla erişilen dört sekme:

1. **Bugün:** kalori ve makro toplamı, hedefe kalan, dört öğün, önceki günlere geçiş. Öğüne ekleme buradan yapılır; favoriler üstte çıkar.
2. **Besinler:** besinler ve tarifler; arama, ekleme, düzenleme, favori işareti.
3. **Antrenman:** şablonlar, hareketler, süren antrenman, geçmiş.
4. **Diğer:** tema, hedef, yedekleme ve geri yükleme.

Sonradan: 4. adımda Antrenman sekmesi **Spor** olur ve takvimi alır, 5. adımda **Vücut** sekmesi eklenir. Günlük hedefler Bugün'de durur.

## Veri modeli

Her satır IndexedDB'de bir tablodur. Her kaydın bir `id`'si vardır. Günler `2026-01-31` biçiminde saklanır.

| Tablo | İçerik |
|---|---|
| `besinler` | ad, birim (g/ml), 100 birimdeki kalori, protein, karbonhidrat, yağ; porsiyon adı ve miktarı (isteğe bağlı); favori |
| `tarifler` | ad, malzemeler (besin, miktar ve o anki besin değerleri), porsiyon sayısı, pişmiş ağırlık (isteğe bağlı); favori |
| `ogunKayitlari` | gün, öğün, kaynak besin veya tarif, girilen miktar, **besin değerlerinin kopyası** |
| `hedefler` | başlangıç günü, kalori, protein, karbonhidrat, yağ |
| `hareketler` | ad, tür (ağırlıklı / vücut ağırlığı) |
| `sablonlar` | ad, sıralı hareketler |
| `antrenmanlar` | ait olduğu gün, başlangıç, bitiş, hareketler (adın kopyası) ve setler (tekrar, ağırlık) |
| `aktiviteler` | gün, tür, not ve türün alanları: koşu (süre, km), halı saha (skor, gol, asist, isteğe bağlı süre), yürüyüş (süre, isteğe bağlı km), dinlenme, özel (ad, süre); öbür sporlar (süre, `olculer`, çeşit). Hangi sporda ne girildiği `src/sporlar.ts`'te yazar. Süre saniyedir; tempo ve hız saklanmaz, hesaplanır |

Henüz olmayan, ilgili parçada kesinleşecek alanlar:

| Tablo | Düşünülen içerik | Parça |
|---|---|---|
| `besinler` (ek alanlar) | kategori, kaynak, kaynak ID'si, tahmini mi, kullanıcı düzeltti mi | 3.4 |
| `olculer` | gün, kilo, bel | 5.1 |
| disiplin hedefleri ve işaretleri | günlük ve haftalık hedefler, yapıldı işareti | 6.1 |

**Kopya kuralı:** Öğün kaydı adı, birim değerlerini ve hesaplanan toplamı kendi içinde saklar. Besin veya tarif sonradan değişse de silinse de eski kayıt değişmez.

**Hesaplar:**
- Besin: `100 birimdeki değer × miktar ÷ 100`
- Tarif, porsiyonla: `malzeme toplamı ÷ porsiyon sayısı × yenen porsiyon`
- Tarif, gramla: `malzeme toplamı ÷ pişmiş ağırlık × yenen gram`

**Yedek dosyası:** Bütün tabloları ve biçim sürümünü içeren tek bir JSON dosyası. Şifresizdir; proje klasörüne konmaz.

## Tamamlananlar

Hepsi iPhone'da denendi ve `main` dalında:

- Ana ekrandan açılan, internetsiz çalışan uygulama
- Besinler, öğün kaydı, günlük hedef, favoriler, tarifler
- **Yedekleme ve geri yükleme**
- Hareketler, şablonlar, antrenman kaydı ve geçmişi

## Adımlar

Her satır ayrı bir parçadır: planı anlatılır, onay beklenir, bilgisayarda denenir, onayla yayınlanır, iPhone'da "çalıştı" denince `main`'e geçer. Taslak ve karar parçalarında yayın yoktur.

Ortak ölçüt: testler ve derleme geçer, özellik iPhone'da uçak modunda çalışır, önceki kayıtlar durur. **(V)** işaretli parçalar kayıtlı verilerin yapısını değiştirir; yayından önce iPhone'da yedek alınır. Yeni her tablo ve alan aynı parçada yedeğe de eklenir, eski yedeklerin yüklendiği test edilir.

**Önce taslak:** 2.4 öbür ekranlara yalnızca ortak renkleri ve kartları verdi. Besinler (3.4), Spor (4.2 ve 4.3), Vücut (5.1 ve 5.3) ve günlük hedefler (6.1) kendi parçalarında özgün tasarımını alır: önce uydurma değerlerle 2-3 taslak gösterilir, kullanıcı seçer, işlev o tasarımla yazılır.

### 1. Yedekleme ve geri yükleme: tamamlandı

### 2. Tasarım

| Parça | İş | Bitti sayılması için |
|---|---|---|
| 2.1 (tamam) | Bugün ekranı için 3 farklı taslak, her biri koyu ve açık temada. Uygulama kodu değişmez | Kullanıcı birini seçer |
| 2.2 (tamam) | Seçilenin renk, yazı ve ikon kurallarını `DESIGN.md`'ye yazma | Kurallar iki temayı da kapsar, kullanıcı onaylar |
| 2.3 (tamam) | Renkler, yazı tipi, ikonlar ve Bugün ekranı | İki temada okunur; hedefin altında, aşılmış, hedefsiz ve boş gün doğru görünür; bardak hesabı testli; yazı tipi uçak modunda da gelir |
| 2.4 (tamam) | Öbür ekranları ve formları geçirme | Bütün ekranlar `DESIGN.md`'ye uyar |

### 3. Besin listesi

| Parça | İş | Bitti sayılması için |
|---|---|---|
| 3.1 (tamam) | Kaynakları ve kategorileri belirleme; USDA'nın kullanım koşullarını doğrulama | Açık sorular yanıtlanır |
| 3.2 (tamam) | USDA FoodData Central'dan alan script ve denetim raporu | Script yeniden çalışınca aynı sonucu verir; her besinde kaynak ID'si var |
| 3.3 (tamam) | **30 besinlik örnek:** temel gıdalar ve birkaç Türk yemeği | **Kullanıcı onaylar; onaysız 3.4'e geçilmez** |
| 3.4 (V, tamam) | 30 besini uygulamaya aktarma, yeni alanlar, liste sayfasında kategori ve "tahmini" işareti | Tekrar aktarma kopya oluşturmaz; kullanıcının eklediği, düzelttiği ve sildiği besinlere dokunmaz |
| 3.5 (tamam) | Temel gıdaları kategori kategori tamamlama: 540 temel gıda | Büyük sapmalar listelenir, kullanıcı karar verir |
| 3.6 (tamam) | Türk yemeklerini tamamlama: 144 yemek. Liste 684 besin oldu; 1000'e uydurmayla tamamlanmadı | Her yemeğin malzeme gramları, pişmiş ağırlığı ve bunların kaynağı kayıtlı |

Kaynaklar:

| Ne için | Kaynak | Not |
|---|---|---|
| Temel gıdaların ve malzemelerin değerleri | [USDA FoodData Central](https://fdc.nal.usda.gov/) | Kamu malı (CC0 1.0), izin gerekmez; kaynak gösterilir |
| Türk yemeklerinin malzeme gramları | [Pansiyonlu Okullar İçin Beslenme Hizmetleri Rehberi](https://sagliklibesleniyorum.meb.gov.tr/wp-content/uploads/2022/12/Pansiyonlu-Okullar-Icin-Beslenme-Rehberi-28.12.2016_1.pdf), MEB, Sağlık Bakanlığı ve Gazi Üniversitesi, 2016 | 1 porsiyon için asgari gramlar, et çiğ. Yeniden kullanım koşulu yazmıyor: tablo kopyalanmaz, gramlar hesapta kullanılır, kaynak yazılır |
| Pişmiş ağırlık | [Bognár 2002, pişme verimi tabloları](https://publikationen.bibliothek.kit.edu/9642002/1928) | Pişmiş ağırlığın çiğ ağırlığa oranı. Almanya'da yayımlandı, her Türk yemeğinin karşılığı yok |

TürKomp kullanılmaz: sitesi açılmadı, koşulları doğrulanamadı.

Kategoriler: Süt, yoğurt, peynir; Yumurta; Et ve tavuk; Balık ve deniz ürünleri; Baklagiller; Ekmek, tahıl, makarna; Sebzeler; Meyveler; Kuruyemiş ve tohumlar; Yağlar ve soslar; Tatlı ve atıştırmalıklar; İçecekler; Türk yemekleri.

Kurallar:
- Her besinde Türkçe ad, kategori, 100 g için kalori, protein, karbonhidrat, yağ, yaygın porsiyon ve kaynak bulunur. Çiğ/pişmiş ayrımı adda yazar.
- **Hiçbir değer ezberden yazılmaz.** Bu, Türk yemeklerinin malzeme gramları, pişmiş ağırlıkları ve porsiyonları için de geçerlidir. Kaynağı bulunamayan besin listeye girmez; sayı 1000'e tamamlanmak için uydurulmaz.
- Domuz eti ve alkollü içecek alınmaz. USDA'da karşılığı olmayan Türkiye ürünü (sucuk, kaşar, simit, ayran gibi) eklenmez; yakın bir karşılık kullanıldıysa adında yazar ("lor benzeri").
- Türk yemekleri malzemelerden hesaplanır ve "tahmini" işaretlenir.
- Kalori, 4P+4K+9Y ile karşılaştırılır; fark hem %15'ten hem 20 kcal'den fazlaysa besin listelenir, kendiliğinden düzeltilmez. Lif ve alkol gerçek sapma nedeni olabilir.
- Pişme oranı, yemeğin türüne ve pişirme yöntemine uyan satırdan alınır; hangi satır olduğu yazılır. Oranların kimi suyu saymaz, kimi sayar: hesap aynı tanımla yapılır. Birebir satır yoksa en yakın yemeğinki kullanılır ve not düşülür.
- Yemeklerde kesinlik aranmaz (kullanıcı kararı): rehberin gramlarına güvenilir, küçük farklar kovalanmaz, varsayımlar `rapor.md`'ye yazılır.
- Rehberdeki yemek, bir malzemesinin gramı belirsizse veya karşılığı yoksa alınmaz (tarhana, mantı, künefe, güllaç gibi). Yakın karşılık kullanılan malzeme (kaşar yerine provolone, yufka yerine phyllo) rapora yazılır.
- Parçaları ayrı pişen yemekte (makarna ve sosu) her parça kendi oranını alır; yemeğin oranı bunların ağırlıklı ortalamasıdır.
- Hazır besinler güncellemeyle kendiliğinden gelir. Seçilen tasarım: Çarşı + Bardakta besin (`DESIGN.md`).
- Eşleştirme ada göre değil, kaynak ID'sine göre yapılır. Gelmiş kaynak ID'leri `gelenHazirBesinler` tablosunda durur; silinen besin bu sayede geri gelmez.
- Listede sonradan düzeltilen değer, yalnızca kullanıcının değiştirmediği hazır besine yansır.
- Arama Türkçe karakterden bağımsızdır. Bu şimdiden çalışıyor; 1000 besinle hızı da denenir.

### 4. Spor

| Parça | İş | Bitti sayılması için |
|---|---|---|
| 4.1 (tamam) | Geçen seferki ağırlık (eski planın 10. adımı) | Doğru antrenmanın setleri görünür; ilk seferde "Kayıt yok" yazar |
| 4.2 (V, tamam) | Spor ekranı (Saha tasarımı); aktivite ekleme, düzenleme, silme; hazır türler ve özel tür | Aynı güne birden çok aktivite girilir |
| 4.2d (V, tamam) | 10 yeni spor: yüzme, bisiklet, basketbol, voleybol, tenis, doğa yürüyüşü, ip atlama, boks, yoga, kürek | Her sporun kendi alanları, hesabı ve çizimi var; eski aktiviteler aynen durur |
| 4.3 (tamam) | Haftalık takvim (Şerit tasarımı), ikonlar, güne dokununca ayrıntı, hedefe göre kalori farkı | Ay ve yıl sınırındaki haftalar doğru; öğün girilmeyen günde kalori farkı yazmaz |
| 4.4 (tamam) | Aylık takvim: tarih yazısına dokununca haftanın yerine ay açılır | Günler ve ikonlar haftalıkla aynı |
| 4.5 (V, tamam) | Antrenman programını bağlama: şablona tür (itiş, çekiş, bacak, full body 1 ve 2), hareketlere hedef, ısınma notu; yazılı programı yapıştırarak ekleme; Full Body 1 (Ev) ve Full Body 2 (Ev) hazır gelir | Biten antrenman takvimde türünün ikonuyla bir kez görünür, eskiler de görünür; silinen hazır şablon geri gelmez |

### 5. Vücut

| Parça | İş | Bitti sayılması için |
|---|---|---|
| 5.1 (V, tamam) | Boy, kilo, bel ve hedef kaydı; Terazi ekranı | Günde tek ölçü; düzeltilir, silinir; aynı güne ikincisinde sorar |
| 5.2 (tamam) | 7 günlük ortalama | Eksik günler testli; olmayan gün sıfır sayılmaz |
| 5.3 (tamam) | "Değişimi gör": Basamak ekranı; 1 hafta, 1, 3 ve 6 ay, 1 yıl, tümü; kilo ve bel | Ölçüler 100 günden uzun süreye yayılıyorsa basamak haftanın, 800 günden uzunsa ayın ortalamasıdır; iki temada okunur; tek ölçüyle ve boşken de düzgün görünür |

### 6. Disiplin

| Parça | İş | Bitti sayılması için |
|---|---|---|
| 6.1a (tamam) | Su: bardakla veya yazarak ekleme, sürahi, litre hedefi | Toplam doğru, geçmiş günün hedefi değişmez |
| 6.1b (tamam) | Günde 3 hedef: adım, su, haftalık plandan gelen değişen hedef; işaretleme | Geçmiş günün hedefi sonradan değişmez |
| 6.1c (tamam) | 22.00'den sonra yarının hedefini kesinleştirme kartı | Kesinleştirilmeyen günde haftalık planda seçilen hedef geçerli |
| 6.2 (V, tamam) | Haftalık hedef: haftada en çok 3, ad ve kaç kez; elle işaretlenir | Hafta sınırları testli; biten haftaya yeni hedef eklenmez |
| 6.3a (tamam) | Seri ve alev: Bugün'de gün sayısı, Seri penceresi | 2-3 hedef sürdürür, 1-0 bozar; bugün bitmeden bozulmaz; mevcut kayıtlardan hesaplanır, ayrıca saklanmaz. Ayrı dinlenme veya hafif gün yok: hedefe "Dinlenme" yazılır |
| 6.3b | Spor takviminde üç hedefli günlere alev | Haftalık ve aylık görünümde doğru günlerde çıkar |
| 6.4 | Haftalık özet | Sayılar kayıtlarla tutar |

### G. Geliştirmeler

Sırası: önce G0-G6, sonra 6.3b, 6.4 ve 7. Her parça ayrı anlatılır, onaylanır ve iPhone'da denenir; büyük olan kendi içinde küçük parçalara bölünür.

**Dokunulmayacaklar:** Seri kuralları, besin araması ve adım girişi olduğu gibi kalır. Geçmiş güne yeni hedef girme de eklenmez.

| Parça | İş | Bitti sayılması için |
|---|---|---|
| G0 (tamam) | 22.00 kartı, haftalık hedefler, seri ve yedekten geri yüklemenin iPhone'da denenmesi | Kullanıcı sonucu yazar; sonuç gelmeden G1'e geçilmez |
| G1 (V, tamam) | Gün 04.00'te başlar. 00.00-03.59 arasındaki kayıt önceki güne yazılır; öğün, su, adım, spor, hedefler, seri ve takvim tek gün hesabını kullanır. 22.00 kartı 04.00'e kadar görünür, "yarın" bu hesaba göredir | 23.59, 00.30, 03.59, 04.00, ay ve yıl sonu testli; elle seçilen geçmiş gün değişmez; eski kayıtların tarihi değişmez |
| G2a (tamam) | Besin eklerken üstte son yenen 8 farklı besin veya tarif; hangi yoldan seçilirse seçilsin son kullanılan miktarla açılır | Güncel besin değerleri kullanılır; silinen besin çıkmaz; arama yazınca bölüm gizlenir |
| G2b (tamam) | Bir öğünü başka günden kopyalama; eklemeden önce besin çıkarma ve miktar değiştirme; geri al | Kopya, eski kayıttaki besin değerlerini kullanır; hepsi birlikte eklenir; geri al yalnızca kopyayla eklenenleri siler |
| G3 (V, tamam) | Değişen hedef seçeneklerine "Kalori açığı". "Bugünkü öğünlerim tamam" düğmesine basınca değerlendirilir: toplam, kalori hedefinin %85-105'i arasındaysa tamam. Günde yine üç hedef olur | Sınırlar testli; kayıtsız gün tamam sayılmaz; hedef açığı zaten içerir, yakılan kalori eklenmez; az yemek ödüllendirilmez, dil suçlamaz; seri hesabı değişmez |
| G4 | Antrenman: kişisel rekor işareti, harekete ve antrenmana kısa not, geçen seferki not. Yarım antrenmana devam etme zaten var, yalnızca yeniden denenir | Rekor en yüksek ağırlık veya aynı ağırlıkta en çok tekrardır, ilk kayıt rekor değildir |
| Simge (yayında, iPhone denemesi bekliyor) | Yeni uygulama simgesi: "Denge", gece zemininde dört taş; yazısız | iPhone ve manifest boyutları tam; yayından önce yedek beklenir; eski uygulama silinmeden yenisinde yedek geri yüklenip kontrol edilir |
| G5 | "Kalanıma ne sığar?": Bugün'de kalan kalori ve proteine göre favori, son yenen ve tariflerden en çok 5 öneri; tek dokunuşla ekleme | Alışılan porsiyonla hesaplanır, eklenince ne kalacağı yazar; kalan kalori yoksa öneri yerine sakin bir cümle çıkar |
| G6 | Günün sözü: ilk açılışta tam ekran fotoğraf ve söz, sonra Bugün'de küçük kart; ayardan kapatılır. Söz ekleme, düzenleme, silme, favori; türler antrenman, dinlenme, ara sonrası dönüş, genel | Fotoğraf galeriden eklenir, küçültülür, yalnızca telefonda durur, yedeğe girer; söz günün durumuna göre seçilir. Başlangıçtaki 60 kısa, özgün, isimsiz söz önce kullanıcı onayına sunulur; gerçek kişiye doğrulanmamış söz yazılmaz |

Bir parçanın kayıt yapısını değiştirip değiştirmeyeceği **(V)** kendi planında kesinleşir. Değiştiriyorsa yayından önce yedek hatırlatılır ve beklenir.

Kodda bulunan durum:
- **Yarım antrenman:** her set anında kaydedilir, "Devam et" düğmesi vardır.
- **Notlar:** şablondan gelen "Isınma ve notlar" vardır; antrenmanda elle not yazılamaz. Geçen seferki setler görünür.
- **Antrenmanın günü** eskiden saklanmazdı, başlangıç saatinden bulunurdu. G1 ile kayda yazılır; eski antrenmanlara o ana dek göründükleri takvim günü yazılır.

**Sonraya not, şimdi yapılmaz:**
- Set arası sayaç. Kullanıcı durdurdu: uygulama spor sırasında yönlendirmek için değil, genel hayatı takip etmek için.
- Huawei Watch GT 4 adımlarını Apple Sağlık ve Kestirmeler üzerinden alma denemesi.
- Kültür bölümü (Diğer sekmesinde): kitap ve film kaydı; durum, puan, kısa not, kitapta kalınan sayfa. Bitirilen ve okunan günler takvimde ikonla görünür. "Kitap oku" değişen günlük hedef seçeneği olabilir.

### 7. Son kontrol

Bir gün gerçek kullanım; bütün veriler yedekten eksiksiz döner.

## Açık sorular

Tahmin edilmeyecek; ilgili parçadan önce sorulacak.

| Parça | Soru |
|---|---|
| G4 | Vücut ağırlığı hareketinde rekor en çok tekrar mı olsun? |
| G6 | Tek fotoğraf mı, birden çok mu? Çok fotoğraf yedek dosyasını büyütür |

Yukarıdaki kararlar ilk düşüncedir; kullanıcı ilgili parçada değiştirebilir.

## Bilinen riskler

- Uygulamayı ana ekrandan silmek verileri de siler. Düzenli yedek alınır ve simge silinmez.
- Veriler yayın adresine bağlıdır. GitHub kullanıcı adı veya depo adı değişirse uygulama boş açılır; önce yedek alınır.
- Deneme ve asıl sürüm aynı adresi, dolayısıyla aynı verileri kullanır. Her denemeden önce yedek alınır.
- Hazır besin listesi uygulamanın indirme boyutunu artırır; internetsiz açılışı 3.4'te ve 3.6'da yeniden denenir.
