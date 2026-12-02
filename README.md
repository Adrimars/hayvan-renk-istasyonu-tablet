# Hayvan Renk İstasyonu — Tablet Sürümü

Otizmli çocuklar için yazısız, sakin bir **hayvan → renk eşleştirme** etkinliği.
Ekranda bir hayvan görünür; çocuk hayvanın rengindeki karta dokunur.

| Renk | Hayvanlar |
|---|---|
| Yeşil | Kurbağa, Kuş, Kaplumbağa |
| Kırmızı | Kedi, Horoz, Kuş |
| Sarı | Ördek, Arı, Civciv |
| Beyaz | Köpek, Koyun, Tavuk |

Bu sürüm, orijinal Python/Tkinter uygulamasının (`hayvan_renk_istasyonu_v5.py`)
tarayıcıya taşınmış hâlidir. Böylece **iPad, Android tablet ve Windows tablette**
kurulum gerektirmeden çalışır. Ana ekrana eklendiğinde tam ekran ve **internetsiz** açılır.

## Tablete nasıl yüklenir?

Uygulama GitHub Pages'te yayında:

**👉 https://adrimars.github.io/hayvan-renk-istasyonu-tablet/**

**Bir kerelik kurulum (yaklaşık 1 dakika):**
1. Linki tablete gönderin (WhatsApp, e-posta vb.) ve tabletin tarayıcısında açın.
2. Ana ekrana ekleyin:
   - **iPad (Safari):** Paylaş düğmesi → *Ana Ekrana Ekle* → *Ekle*
   - **Android (Chrome):** ⋮ menü → *Ana ekrana ekle* (veya *Uygulamayı yükle*) → *Ekle*
3. İlk açılışta tablet internete bağlı olsun. Sonrasında internetsiz de çalışır.

**Her gün açmak: 2 dokunuş**
1. Ana ekrandaki **Renk İstasyonu** simgesine dokunun.
2. Büyük yeşil **▶** düğmesine dokunun.

▶ düğmesi zorunlu, çünkü tabletler sesi ancak ekrana bir dokunuş yapıldıktan sonra açar.

### Çocuk uygulamadan çıkmasın diye (önerilir)
- **iPad:** Ayarlar → Erişilebilirlik → **Yönlendirmeli Erişim**'i açın. Uygulamadayken yan
  tuşa 3 kez basın. Ekranın bölümlerini de kapatabilirsiniz.
- **Android:** Ayarlar → Güvenlik → **Uygulama sabitleme** (Ekran sabitleme).

## Kullanım

| Kim | Ne yapar |
|---|---|
| Çocuk | Yeşil oynat düğmesine dokunur, sonra hayvanın rengindeki karta dokunur |
| Yetişkin | Sol üst köşedeki küçük **•••** düğmesine **~1 saniye basılı tutar**. Ses −/+, sessiz, sonraki hayvan (➔), tam ekran ve kapat düğmeleri açılır |

Harici klavyeyle: `1`–`4` kartlar, `M` sessiz, `−`/`+` ses, `Boşluk` sonraki hayvan.

## Tablet ve dokunmatik için yapılanlar

- Kartlar parmak değdiği **anda** tepki verir. Tıklama gecikmesi yoktur.
- Sadece ilk parmak sayılır. Avuç içi veya ikinci parmak cevap olarak algılanmaz.
- Yakınlaştırma, çift dokunma, uzun basma menüsü, metin seçme, görsel sürükleme ve ekran kaydırma kapalıdır.
- Yatay ekranda görsel solda, kartlar sağdadır. Dikey ekranda görsel üstte, kartlar alttadır.
  Kartların yeri **hiçbir zaman değişmez**.
- Çentikli ekranlar (güvenli alan), tam ekran ve ekranın kararmaması (Wake Lock) desteklenir.
- Uygulama arka plana geçince ses durur.

## Otizm dostu tasarım ilkeleri (orijinalden korunanlar ve eklenenler)

- **Yazısız arayüz.** Çocuğa okuma yükü yoktur.
- **Düşük doygunluklu, sakin renkler.** Konfeti, yanıp sönme, ani hareket ya da alkış sesi yoktur.
- **Ses güvenliği:**
  - Düşük başlangıç sesi (%56) ve güvenli bir üst sınır vardır.
  - Her sesin başı ve sonu yumuşatılır ve en fazla 2,2 saniye çalar.
  - **Ek olarak** tüm hayvan seslerinin yüksekliği eşitlenir, böylece biri ötekinden çok daha yüksek çıkmaz. Bir de güvenlik sınırlayıcısı vardır.
- **Hatasız öğrenme:**
  - Yanlışta yumuşak bir "dong" sesi ve kısa süre görünen bir çarpı çıkar. "Dong" sesi
    hayvan seslerinden **%50 daha kısık** çalar (`uygulama.js` → `YANLIS_SES_ORANI`).
  - **2 yanlıştan sonra** doğru kart koyu yeşil çerçeveyle gösterilir.
- **Hızlı tekrar basma koruması (0,85 sn)** vardır. Doğru cevaptan sonra 2,3 saniye beklenir, sonra yeni hayvana sakin bir geçiş yapılır.
- Aynı renk art arda gelmez. Her turda her hayvan bir kez görünür.
- Cihazda "hareketi azalt" açıksa büyüme ve geçiş animasyonları kapanır.
- Ses ayarı cihazda hatırlanır.

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `index.html`, `stil.css`, `uygulama.js` | Uygulama |
| `manifest.webmanifest`, `sw.js`, `ikonlar/` | Ana ekrana ekleme ve çevrimdışı çalışma |
| `gorseller/*.jpg` | Hayvan görselleri. Orijinaldeki `.png` adlı ama aslında JPEG/WebP olan dosyalar, eski iPad'lerde de açılması için gerçek JPEG'e çevrildi |
| `sesler/*` | Hayvan sesleri. Uzantısı yanlış olan dosyalar düzeltildi (`.mpeg`/`horoz.wav` → `.mp3`), 8-bit WAV'lar 16-bit'e çevrildi |

Kaplumbağa, Civciv ve Tavuk görselleri [Twemoji](https://github.com/jdecked/twemoji)'den
alınmıştır (© Twitter, Inc ve katkıda bulunanlar, [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
Bu üç hayvanın sesleri uygulama içinde yumuşak sentezle üretilir. Kaplumbağa ses çıkarmadığı için
onda yükselen iki notalı tatlı bir zil çalar.

## Güncelleme nasıl tablete ulaşır?

Link hiç değişmez. GitHub'a gönderilen her değişiklik yaklaşık 1 dakika içinde siteye yansır.
Tablet, uygulamayı bir sonraki açışta yeni sürümü fark eder ve ▶'ye basılmadan önce kendiliğinden
yenilenir. Bunun için değişiklik yaptıktan sonra `sw.js` içindeki `SURUM` değerini bir artırmak
gerekir (ör. `hri-v4` → `hri-v5`).

**Görsel veya ses değiştirmek için:** dosyayı aynı adla değiştirin ve `SURUM` değerini artırın.

## Bilgisayarda denemek

```
python -m http.server 8765
```
Sonra tarayıcıda `http://localhost:8765` adresini açın. Dosyayı çift tıklayarak açmak çalışmaz,
çünkü sesler bir sunucu üzerinden yüklenmelidir.
