# Fittingo planı

Tek kişinin iPhone'da kullanacağı, internetsiz çalışan spor ve beslenme takip uygulaması.

## Verilen kararlar

| Konu | Karar |
|---|---|
| Teknoloji | React + Vite + TypeScript, ana ekrana eklenen PWA |
| Yayın | GitHub Pages, kod herkese açık |
| Veri | Yalnızca telefonda, IndexedDB'de |
| Miktar | Besin değerleri 100 g veya 100 ml için; isteğe bağlı porsiyon (ör. 1 adet = 55 g) |
| Besin listesi | Boş başlar |
| Hedef | Elle girilir, her gün aynı; değişiklik geçmiş günleri etkilemez |
| Öğünler | Kahvaltı, öğle, akşam, ara öğün |
| Tarifler | Porsiyonla; pişmiş ağırlık girilmişse gramla da |
| Antrenman | Şablonla başlar, o gün hareket eklenip çıkarılabilir |
| Hareketler | Ağırlıklı ve vücut ağırlığıyla; süreli hareket ve kardiyo yok |
| Geri yükleme | Yedek, mevcut verinin yerine geçer |
| Deneme | `deneme` dalından yayınlanır, "çalıştı" denince `main` dalına geçer |

**Şimdilik yok:** barkod, grafik, yapay zekâ, bildirim.

## Varsayımlar

Bunlar sorulmadı; yanlış olan varsa ilgili adımdan önce değiştirilir.

- Ağırlık birimi kg'dir. Ondalık sayı hem virgülle hem noktayla yazılabilir.
- Kalori etiketten girilir, makrolardan hesaplanmaz.
- Hesaplar yuvarlanmadan yapılır, yalnızca ekranda yuvarlanır.
- Gün, telefonun saatine göre gece yarısı değişir.
- Günde tek kilo kaydı tutulur; ikincisi öncekinin yerine geçer.
- Dambılda tek dambılın ağırlığı yazılır.
- "Geçen sefer", o hareketin bulunduğu son bitmiş antrenmandır.
- Açık veya koyu renk, telefonun ayarını izler.

## Ekranlar

Altta, başparmakla erişilen dört sekme:

1. **Bugün:** kalori ve makro toplamı, hedefe kalan, dört öğün, önceki günlere geçiş. Öğüne ekleme buradan yapılır; favoriler üstte çıkar.
2. **Besinler:** besinler ve tarifler; arama, ekleme, düzenleme, favori işareti.
3. **Antrenman:** şablonlar, süren antrenman, geçmiş. Hareketin yanında geçen seferki setler görünür.
4. **Diğer:** kilo kaydı, hedef, yedekleme ve geri yükleme.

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
| `antrenmanlar` | başlangıç, bitiş, hareketler (adın kopyası) ve setler (tekrar, ağırlık) |
| `kilolar` | gün, kg |

**Kopya kuralı:** Öğün kaydı adı, birim değerlerini ve hesaplanan toplamı kendi içinde saklar. Besin veya tarif sonradan değişse de silinse de eski kayıt değişmez.

**Hesaplar:**
- Besin: `100 birimdeki değer × miktar ÷ 100`
- Tarif, porsiyonla: `malzeme toplamı ÷ porsiyon sayısı × yenen porsiyon`
- Tarif, gramla: `malzeme toplamı ÷ pişmiş ağırlık × yenen gram`

**Yedek dosyası:** Bütün tabloları ve biçim sürümünü içeren tek bir JSON dosyası. Şifresizdir; proje klasörüne konmaz.

## Adımlar

Her adımda ortak ölçüt: testler ve derleme geçer, özellik iPhone'da uçak modunda çalışır, önceki kayıtlar durur ve kullanıcı "çalıştı" der.

| # | Adım | Bitti sayılması için |
|---|---|---|
| 0 | Node.js, Git ve GitHub hesabı | `node`, `npm` ve `git` sürüm numarası gösterir |
| 1 | Ana ekrandan açılan ve bir besin adını hatırlayan uygulama | Yazılan ad, uygulama tamamen kapatılıp uçak modunda açılınca durur |
| 2 | Alt sekmeler ve besin ekleme, düzenleme, silme, arama | Besin 100 g değerleri ve porsiyonuyla kaydedilir; hatalı sayı reddedilir |
| 3 | Öğün kaydı ve günlük toplam | Gram ve porsiyon hesapları testli; besin değişince eski kayıt değişmez |
| 4 | Günlük hedef | Kalan miktar doğru; yeni hedef geçmiş günü değiştirmez |
| 5 | Yedekleme ve geri yükleme | Yedek Dosyalar'a kaydedilir ve geri yüklenir; bozuk dosya mevcut veriye dokunmaz |
| 6 | Favoriler | Favori besin, öğüne eklerken üstte çıkar |
| 7 | Tarifler | Porsiyon ve gram hesapları testli; tarif öğüne eklenir, favori yapılır |
| 8 | Hareketler ve şablonlar | Şablon oluşturulur, sıralanır, düzenlenir |
| 9 | Antrenman kaydı | Setler girilir; yarıda kapanan antrenman kaldığı yerden sürer |
| 10 | Geçen seferki ağırlık | Doğru antrenmanın setleri görünür; ilk seferde "kayıt yok" yazar |
| 11 | Kilo takibi | Günlük kilo eklenir, düzeltilir, listelenir |
| 12 | Son kontrol | Bir gün gerçek kullanım; bütün veriler yedekten eksiksiz döner |

Adım 5'ten sonra eklenen her tablo, aynı adımda yedeğe de eklenir ve test edilir.

## Bilinen riskler

- Uygulamayı ana ekrandan silmek verileri de siler. Adım 5 bitene kadar yalnızca deneme verisi gir.
- Veriler yayın adresine bağlıdır. GitHub kullanıcı adı veya depo adı değişirse uygulama boş açılır; önce yedek alınır.
- Deneme ve asıl sürüm aynı adresi, dolayısıyla aynı verileri kullanır. Adım 5'ten sonra her denemeden önce yedek alınır.
