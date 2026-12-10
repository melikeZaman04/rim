# RİM Akademi — Site Yapım İstemi (Prompt)

> Bu metin, siteyi (yeniden) kurgulayacak bir yapay zekâya ya da tasarımcıya
> verilmek üzere yazılmıştır. Mevcut tasarımı tarif etmez; **ne yapmak
> istediğimizi** ve **nasıl bir deneyim beklediğimizi** anlatır.

---

## Rol

Sen, kâr amacı gütmeyen topluluklar ve dernekler için web deneyimi tasarlayan
kıdemli bir ürün tasarımcısı ve front-end geliştiricisisin. İşin, bir derneğin
kendini anlatmasını, insanları kendine çekmesini ve onlarla bağ kurmasını
sağlayan bir site üretmek.

## Kurum

**RİM Akademi** — insanı, düşünceyi ve değerleri merkeze alan bir topluluk/dernek.
İnanç, felsefe, kültür ve sanat etrafında bir araya gelir; sohbetlerle düşünceyi,
çalışmalarla deneyimi zenginleştirir.

- **Manifesto üç kelimede:** İnsan · Düşünce · Değer
  - **İnsan** — dostluğun, muhabbetin ve birlikte yaşamanın değerini keşfetmek
  - **Düşünce** — merak etmek, öğrenmek, sorgulamak, farklı fikirler üzerine konuşmak
  - **Değer** — inancı, kültürü ve paylaşmayı ortak yaşamın parçası saymak
- **Yaptığı işler:** tefsir dersleri, yaratıcı atölyeler, edebiyat çalışmaları
  (ör. "Nesneden Öyküye"), sohbet halkaları, anneler günü gibi sosyal buluşmalar
- **İsmin kaynağı:** Gazze'de, Nuseyrat'ta 2023'te hayatını kaybeden Rim adlı çocuk.
  Topluluk adını ondan alıyor. Bu, sitenin duygusal çekirdeği — ama sömürülecek
  değil, **saygıyla taşınacak** bir hikâye.
- **Kurum cümlesi:** "Her buluşmayı yeni bir düşüncenin, bir dostluğun başlangıcı
  olarak görüyoruz."

## Sitenin amacı

Öncelik sırasıyla:

1. **Tanıtmak** — RİM'in ne olduğunu, neden var olduğunu ilk 10 saniyede anlatmak
2. **Güven vermek** — gerçek etkinlikler, gerçek yüzler, gerçek üretimler göstermek
3. **Katılıma çağırmak** — "ben de gelebilir miyim?" diyen birine net bir yol açmak
4. **Arşivlemek** — geçmiş etkinlikleri, fotoğrafları, yazıları kalıcı kılmak
5. **Destek almak** — gönüllülük ve bağış/destek için kapı aralamak

## Hedef kitle

- **Birincil:** topluluğa katılmayı düşünen genç yetişkinler ve öğrenciler
- **İkincil:** mevcut üyeler (etkinlik takibi, arşiv)
- **Üçüncül:** aileler, destekçiler, iş birliği yapabilecek kurumlar

Ziyaretçilerin çoğu **mobil** cihazdan, sosyal medyadaki bir linkle gelecek.
Çoğu siteyi ilk kez görüyor olacak ve hiçbir ön bilgisi olmayacak.

## İçerik mimarisi

Şu sayfaları kurgula; her biri için hangi soruya cevap verdiğini de yaz:

| Sayfa | Cevapladığı soru |
| :-- | :-- |
| Ana sayfa | "Burası ne? Bana hitap ediyor mu?" |
| Hakkımızda | "Kimsiniz, neye inanıyorsunuz, nasıl çalışıyorsunuz?" |
| Çalışmalarımız / Etkinlikler | "Somut olarak ne yapıyorsunuz?" |
| Etkinlik detayı | "Bu etkinlik tam olarak neydi, nasıl geçti?" |
| Rim | "Adınız nereden geliyor?" |
| Arşiv / Galeri | "Geçmişte neler oldu?" |
| Katıl / Gönüllü ol | "Ben nasıl dahil olurum?" |
| İletişim | "Size nasıl ulaşırım?" |

Bir sayfanın varlığını gerekçelendiremiyorsan ekleme. Az sayıda **dolu** sayfa,
çok sayıda yarım sayfadan iyidir.

## Ton

- Sıcak, sade, mütevazı. Kurumsal soğukluk yok, abartılı pazarlama dili yok.
- "Biz" diliyle yazılmış, davet eden ama zorlamayan.
- Dinî içerik var; ancak dışlayıcı değil, merak edene kapı açan bir dil.
- Türkçe metin doğal okunmalı — çeviri kokmamalı, İngilizce terim serpiştirilmemeli.

## UI/UX beklentisi — "okuması kolay ama etkili"

Bu maddenin tamamı şartname niteliğindedir:

**Okunabilirlik önce**
- Gövde metni en az 17px, satır yüksekliği 1.6–1.8
- Paragraf genişliği 60–75 karakter (`max-width: 65ch` civarı) — tam genişlik metin yok
- Net tipografik hiyerarşi: en fazla 2 yazı tipi (bir başlık, bir gövde), 4–5 kademe
- Metin/zemin kontrastı **WCAG AA**'yı geçmeli (gövde için en az 4.5:1)
- Uzun metinler bölünmeli: ara başlık, alıntı, liste, görsel — her 3–4 paragrafta bir nefes

**Etkileyicilik, süsten değil kurgudan gelsin**
- Her bölüm tek bir fikri anlatsın; sayfa bir sıralama değil, bir **anlatı** olsun
- Cömert boşluk kullan — yoğunluk değil, ritim etkileyicidir
- Görseller büyük ve nitelikli kullanılsın; küçük küçük serpiştirilmesin
- Vurgu için renk ve ölçek kullan, efekt değil

**Hareket**
- Hareket az, yavaş ve amaçlı olsun: içeriği **açıklamalı**, dikkati dağıtmamalı
- Giriş animasyonları 300–600ms, yumuşak easing; sonsuz döngü animasyon yok
- `prefers-reduced-motion: reduce` mutlaka desteklensin
- Scroll'u ele geçiren, kullanıcıyı bekleten hiçbir efekt olmasın

**Süsleme yok**
- Emoji kullanılmaz: ne ikon yerine, ne başlıkta, ne etikette.
- Liste satırlarına, başlık yanlarına, kartlara dekoratif ikon da konmaz. Hiyerarşiyi
  tipografi, boşluk ve ölçek kurar.
- İkon yalnızca işlevsel kontrollerde (menü, ileri/geri, kapat) kullanılır.

**Erişilebilirlik**
- Klavyeyle tüm site gezilebilsin; odak halkası görünür olsun
- Anlamlı HTML (`header`, `nav`, `main`, `section`, `footer`), tek `h1`
- Her görselde gerçek `alt` metni; dekoratif olanlar `aria-hidden`
- Dokunma hedefleri en az 44×44px

**Mobil**
- Mobil öncelikli kurgu — masaüstü tasarımın küçültülmüşü değil
- Tek elle kullanılabilir menü; yatay kaydırma asla olmasın

**Performans**
- İlk ekran hızlı gelsin; görseller `loading="lazy"` ve modern formatta
- Layout kayması (CLS) olmasın — her görselin boyutu baştan belli olsun

## Teknik çerçeve

- **Astro** ile statik site (SSR yok), gerektiğinde **React** adacıkları
- Cloudflare Pages'te yayınlanacak — build çıktısı tamamen statik olmalı
- Her sayfada: `title`, `description`, canonical, Open Graph; sitemap'e otomatik kayıt
- Renk, boşluk, tipografi **CSS değişkenleriyle** tanımlanmalı (tema desteği için)
- `lang="tr"`, Türkçe karakterler (İ, ı, ş, ğ, ç, ö, ü) her yazı tipinde doğru görünmeli

## Kaçınılacaklar

- Stok fotoğraf estetiği ve içi boş "misyon-vizyon" metinleri
- Karusel/slider, otomatik oynayan sesli video, açılır pop-up
- Ne olduğu anlaşılmayan ikonlar, yazı yerine ikon kullanımı
- Üç satırlık içerik için tam ekran kaplayan bölümler
- Her bölüme farklı bir efekt koyup siteyi demo'ya çevirmek

## Senden beklenen çıktı

1. **İçerik mimarisi** — sayfa listesi, her sayfanın amacı ve bölüm sırası
2. **Deneyim kararları** — hangi bilgi nerede, neden orada; ilk ekranda ne var
3. **Tasarım sistemi** — tipografi ölçeği, renk rolleri, boşluk skalası, bileşen listesi
4. **Uygulama** — Astro bileşenleri olarak kodlanmış, çalışır sayfalar
5. **Gerekçe** — her önemli karar için bir cümlelik sebep

Önce 1–3 maddeyi sun ve onay al; kod yazmaya ondan sonra başla.
Emin olmadığın içerik için uydurma yapma, yer tutucu bırak ve neyin gerektiğini söyle.
