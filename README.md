# Canlı TV

Whale OS (Onvo Smart TV) tarayıcısı için, yaşlı bir kullanıcının uydu alıcısı gibi kullanabileceği tek dosyalık canlı TV arayüzü. Uygulamanın tamamı `index.html` içindedir; derleme gerekmez. Yanındaki dosyalar yalnızca simge, ana ekrana ekleme ve yayın akışı içindir.

## Kumanda

| Tuş | Menü kapalı | Menü açık |
|---|---|---|
| Yukarı / Aşağı | Sonraki / önceki kanal | Listede gezin |
| CH+ / CH- | Sonraki / önceki kanal | 5 kanal atla |
| Sağ | Listeyi aç | Sonraki kategori |
| Sol | Kanal bilgisini göster | Önceki kategori |
| OK | Listeyi aç | Kanalı aç |
| 0-9 | Numaraya git | Numaraya git |
| Tek başına 0 | Önceki kanala dön | Favoriye ekle / çıkar |
| Sarı / Mavi | - | Favoriye ekle / çıkar |
| Geri | Kanal bilgisini göster | Listeyi kapat |

Kanal numaraları, kanalın seçildiği listeye göre verilir. Uygulama her açılışta Favoriler listesine döner; favori yoksa Ulusal, o da boşsa Tümü kullanılır.

## Telefon

Dik tutuşta yayın üstte, liste altta durur; yayına dokununca tam ekran olur. Yayın üzerinde kaydırmak kanalı, liste üzerinde yana kaydırmak bölümü değiştirir. Kanal arama, küçük pencere ve ana ekrana ekleme de yalnızca dokunmatik düzende görünür.

Telefon düzeninden önceki, televizyonda çalıştığı doğrulanmış sürüm `b45f214` numaralı kayıttır (commit).

## Kendiliğinden çalışanlar

- **Açılmayan kanallar:** Televizyonda iki, telefonda bir başarısız denemeden sonra bir gün atlanır; "Tümü" bölümünde soluk durur. Numaralar değişmez. Kanal açılınca işaret kalkar. İnternet kesintisi sayılmaz.
- **Uyku:** 4 saat tuşa basılmazsa "Hâlâ izliyor musunuz?" sorulur, 5 dakika yanıt gelmezse yayın durur.
- **Yayın akışı:** `.github/workflows/rehber.yml` günde 6 kez [loca-epg](https://github.com/ozgurgokce1905/loca-epg) verisini küçültüp `rehber` dalına yazar. Kaynak durursa program adı görünmez, yayınlar etkilenmez.

## Yayınlama: HTTP mi, HTTPS mi?

Listedeki bazı yayınlar `http://` adreslidir. Sayfa **HTTPS** üzerinden açılırsa tarayıcı bu yayınları engeller (mixed content) ve bunu hiçbir hls.js ayarı kaldıramaz. Uygulama bu durumda sırayla şunları dener:

1. Aynı adresin `https://` hâli
2. Televizyonun kendi oynatıcısı
3. Olmazsa "Bu kanal şu an yayın yapmıyor" uyarısı

En çok kanalın açılması için sayfayı **`http://`** ile yayınlayın:

- **Evdeki ağdan:** Bu klasörde `python3 -m http.server 8080` çalıştırın, televizyonda `http://BİLGİSAYAR-IP:8080` adresini açın.
- **İnternetten:** HTTPS'e zorlamayan bir barındırma kullanın. Vercel ve `github.io` adresleri her zaman HTTPS'e yönlendirir.

`http://` sayfada bile, sunucusu CORS izni vermeyen yayınlar hls.js ile açılmaz; bunlarda da televizyonun kendi oynatıcısı denenir.

## Sorun giderme

Adresin sonuna `?tani` ekleyin (`http://tv.ofemed.com.tr/?tani`). Her kanal için denenen yöntem ve hata nedeni ekranda yazar. `?tani&dene=ADRES` tek bir yayın adresini sınar.

`?tara` listedeki bütün kanalları sırayla sınar ve hangilerinin web sayfasında açıldığını listeler.

## Ayarlar

Liste adresi, proxy ve süreler `index.html` içindeki `AYARLAR` bölümündedir.

Kod bilerek eski sözdizimiyle yazılmıştır: Whale OS 2.x tarayıcısı Chromium 77 tabanlıdır.
