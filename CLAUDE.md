# Fittingo

Tek kullanıcılı, Türkçe, internetsiz çalışan iPhone PWA'sı (React + Vite + TypeScript, IndexedDB). Kararlar, veri modeli ve adımlar: `PLAN.md`.

## Çalışma şekli
- Her seferinde `PLAN.md`'deki tek bir küçük adımı yap. Önce planı anlat, onay bekle.
- Emin olmadığın yerde tahmin etme, sor.
- Yeni kütüphane eklemeden önce nedenini söyle ve sor.
- Kullanıcı temel programlama biliyor, hiç uygulama geliştirmedi. Yeni terimleri ve hangi dosyanın ne yaptığını sade Türkçeyle açıkla.
- Adım bitince iPhone'da neyi nasıl deneyeceğini yaz.

## Git
- Denenecek kod `deneme` dalına gider ve oradan yayınlanır.
- `main` dalına yalnızca kullanıcı "çalıştı" deyince geçir.
- Depo herkese açık: kişisel veri, yedek dosyası, gerçek e-posta adresi girmesin. Commit'lerde GitHub'ın noreply adresini kullan.

## Kayıtlı veriler
- Kayıtlı verilerin yapısını değiştiren bir sürümü `deneme` dalından yayınlamadan önce dur, kullanıcıya iPhone'da yedek almasını hatırlat ve aldığını söylemesini bekle. Yedekleme özelliği (adım 5) gelene kadar bunun yerine yalnızca deneme verisi girmesini hatırlat.
- Güncellemeler mevcut verileri silmemeli. Yapı değişince eski kayıtları yeni yapıya taşı; tabloyu silip baştan kurma. Eski yapıdaki kayıtların korunduğunu testle göster.

## Kod
- Sunucu, kullanıcı girişi, analitik ve dışarıya veri gönderimi yok.
- Öğün kaydı, besin değerlerinin o anki kopyasını saklar; sonraki değişiklikler eski kaydı etkilemez.
- Kalori ve makro hesaplarını arayüzden ayrı tut, test yaz, testleri çalıştırıp sonucu göster.
- Yeni tablo yedeğe de eklenmeli.
- Arayüz Türkçe, iPhone ekranına ve tek elle kullanıma uygun.
- Şimdilik yapma: barkod, grafik, yapay zekâ, bildirim.
