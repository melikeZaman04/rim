# RİM Akademi — Web Sitesi

İnsanı, düşünceyi ve değerleri merkeze alan RİM Akademi'nin tanıtım sitesi.
Astro + React + Framer Motion ile yazılmış, tamamen **statik** bir site.

## Komutlar

| Komut | Açıklama |
| :-- | :-- |
| `npm install` | Bağımlılıkları kurar |
| `npm run dev` | `localhost:4321` üzerinde geliştirme sunucusu |
| `npm run build` | Üretim derlemesi → `dist/` |
| `npm run preview` | Derlemeyi yerelde önizler |

## Yayın (Cloudflare Pages)

Hosting, CDN, SSL ve DNS Cloudflare'in ücretsiz planında yürür. Tek masraf alan adıdır.

### İlk kurulum

```sh
npx wrangler login                                      # tarayıcıda Cloudflare hesabı yetkilendirilir
npm run build
npx wrangler pages deploy dist --project-name rim-akademi
```

Site `https://rim-akademi.pages.dev` adresinde yayına girer.

### Git ile otomatik yayın (önerilen)

Repo GitHub'a gönderilip Cloudflare Pages'e bağlanırsa her `push` otomatik deploy olur:

- Build command: `npm run build`
- Output directory: `dist`
- Node sürümü: `22` (`NODE_VERSION` ortam değişkeni)

### Alan adı bağlandığında

`astro.config.mjs` içindeki `SITE` değeri yayın adresini belirler; `canonical`,
`og:url`, `robots.txt` ve `sitemap` hep bu değerden türer. Alan adı alınınca ya
sabit değer güncellenir ya da Cloudflare Pages'te `SITE_URL` ortam değişkeni tanımlanır.

## SEO / paylaşım

- `src/pages/robots.txt.ts` → `robots.txt` (sitemap adresi otomatik)
- `@astrojs/sitemap` → `sitemap-index.xml`
- `public/og.jpg` → sosyal medya paylaşım görseli (1200×630)
- `public/_headers` → Cloudflare güvenlik başlıkları ve önbellek kuralları
- Favicon seti logodaki figür işaretinden üretildi (`favicon.ico`, `icon-192/512`, `apple-touch-icon`)

## Yapı

```text
public/          statik dosyalar (görseller, favicon, og.jpg, _headers)
src/components/  home · layout · ui bileşenleri
src/data/        events.ts, videos.ts
src/layouts/     BaseLayout.astro (meta etiketleri burada)
src/pages/       index.astro, rim.astro, 404.astro, robots.txt.ts
src/styles/      tokens.css (tema paletleri), global.css
```
