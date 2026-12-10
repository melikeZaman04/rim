## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Tasarım kuralları (bağlayıcı)

Bu site profesyonel düzeyde bir UI/UX hedefliyor. Aşağıdakiler tercih değil, kuraldır.

### Süsleme yapılmaz — ne emoji, ne dekoratif ikon

Arayüzde **emoji yasaktır** — ne ikon yerine, ne başlıkta, ne etikette, ne butonda.
Her işletim sisteminde farklı çizilir, kurumsal palete uymaz, amatör durur.

Emojiyi SVG ikonla değiştirmek de çözüm değil: liste satırlarına, başlıkların yanına
ya da kartlara **dekoratif ikon konmaz**. Hiyerarşiyi tipografi, boşluk ve ölçek kurar;
ikon bu işi üstlenemez, yalnızca gürültü ekler.

İkon yalnızca **işlevsel** olduğunda kullanılır: tek başına duran bir kontrolü
(menü aç/kapa, ileri/geri, kapat) adlandırmak için. O zaman da:

- 24×24 viewBox, `fill="none"`, `stroke="currentColor"`, 1.5px çizgi, yuvarlak uç ve birleşim
- Renk sabitlenmez; `currentColor` ile metinden miras alınır
- `aria-hidden="true"` alır ve mutlaka erişilebilir bir ad eşlik eder

### Tipografi ve renk

- İki yazı tipi: başlık `--font-display`, gövde `--font-body`. Üçüncü eklenmez.
- Renk, boşluk ve yarıçap doğrudan yazılmaz; `tokens.css` değişkenleri kullanılır.
- Gövde metni satır uzunluğu 65ch'i aşmaz.
- Metin/zemin kontrastı WCAG AA'yı (gövde için 4.5:1) geçer.

### Hareket

- Giriş animasyonları 300–600ms, yumuşak easing. Sonsuz döngü animasyon yoktur.
- `prefers-reduced-motion: reduce` her animasyonda desteklenir (`useReducedMotion`).
- Scroll'u ele geçiren, kullanıcıyı bekleten efekt yoktur.
