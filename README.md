# İstanbul’da hangi doğasın?

## 1. Siteyi GitHub’da yayınla
1. github.com’da **New repository** ile **Public** bir depo aç (örn. `istanbul-doga`).
2. **Add file → Upload files** ile `index.html`, `README.md`, `worker.js`, `schema.sql` dosyalarını yükle, **Commit changes** de.
3. **Settings → Pages**: Source “Deploy from a branch”, Branch `main` ve `/ (root)`, **Save**.
4. Birkaç dakika sonra adresin: `https://KULLANICIADIN.github.io/istanbul-doga/`

## 2. Veri tabanını bağla (Cloudflare, ücretsiz plan)
Menü adları zamanla biraz değişebilir.
1. dash.cloudflare.com’da hesap aç.
2. **D1 SQL database → Create Database**, adı `doga`.
3. Veri tabanının **Console** sekmesine `schema.sql` içindeki satırı yapıştırıp çalıştır.
4. **Workers & Pages → Create application → Start with Hello World! → Get started**, adı `doga-api`, **Deploy**.
5. **Edit code**: içindekileri sil, `worker.js` içeriğini yapıştır, **Deploy**.
6. Worker sayfasında **Bindings → Add binding → D1 database**. Variable name tam olarak `DB`, veri tabanı `doga`. Kaydet.
7. Worker adresini kopyala (`https://doga-api.….workers.dev`).
8. GitHub’da `index.html`’i kalem simgesiyle düzenle, `var API="";` satırını bul, adresi tırnakların arasına yapıştır, **Commit changes**.

## 3. Kontrol et
- `WORKER-ADRESİN/api/stats` açıldığında `"total":0` içeren bir yazı görmelisin.
- Siteden testi çöz: sonuç ekranında kişi sayısı görünmeli.
- Aynı tarayıcıdan tekrar çözmek sayıyı artırmaz. Denemek için gizli pencere kullan.
- Yayından önce deneme kayıtlarını silmek için D1 Console’da: `DELETE FROM results;`
