# Origo Anatomi

https://origoanatomi.com

Fizik tedavi teknikerleri için 3 boyutlu, Türkçe kas atlası. Derleme adımı ve sunucu kodu yoktur, `public/` klasörü olduğu gibi yayınlanır.

## Cloudflare'da yayınlama

**GitHub üzerinden:** Depoyu GitHub'a gönderin. Cloudflare panelinde Workers & Pages bölümünden depoyu içe aktarın. Derleme komutunu boş bırakın, deploy komutu `npx wrangler deploy` olsun.

**Komut satırından:**

```
npm install
npx wrangler login
npm run deploy
```

Yerelde denemek için `npm run dev`. `index.html` dosyasını çift tıklayarak açmak çalışmaz; modüller ve model dosyası bir sunucu ister.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `public/kaslar.js` | 102 kas kaydı. Metin düzeltmeleri burada yapılır |
| `public/eklemler.js` | 31 eklem hareketi ve 19 sinir |
| `public/pilates.js` | 20 pilates hareketi: açıklama, kas grupları, pozlar |
| `public/poz.js` | Pozları hesaplayan ve kasları büken motor |
| `public/deri.bin` | Kasların kemiklere bağlanma ağırlıkları |
| `public/sahne.js` | 3B model, kamera, gonyometre |
| `public/app.js` | Sayfalar, arama, sınav |
| `public/stil.css` | Görünüm |
| `public/model.bin` | Kas ve kemik modeli (1,35 MB) |
| `public/kaslar.webp` | 102 küçük resim tek dosyada, `kaslar.js` sırasıyla. Kas sırası değişirse yenilenmeli |

Bir kasın `id` değeri model parçasının adıdır, değiştirilirse kas 3B görünümde bulunamaz.

## Lisans

- `model.bin`, `deri.bin` ve `kaslar.webp`: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan. Model sadeleştirildi, sol taraf yansıtıldı. Kaynak gösterimi sayfa altında durmalı; model veya görselleri değiştirip paylaşırsanız aynı lisans geçerlidir.
- three.js: MIT. Atkinson Hyperlegible Next: SIL OFL 1.1.
