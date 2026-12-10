# Katılım Formu — Kurulum Rehberi

Bu rehber, `/katilim` sayfasının gerçek Google Sheets kaydı oluşturabilmesi için
gereken Google ve Cloudflare tarafı adımlarını anlatır. Teknik bilgisi sınırlı
biri bile, sırayla takip ederek tamamlayabilir.

Mimari: **Astro/React form → Cloudflare Pages Function (`/api/register`) →
Google Apps Script Web App → Google Sheets**. Tarayıcı hiçbir zaman Google
Apps Script'e veya gizli anahtarlara doğrudan erişemez.

---

## 0) Önce bunu okuyun — KVKK

Bu formla gerçek kişi verisi toplamadan önce kurumun KVKK aydınlatma metni
hazır ve onaylı olmalıdır. `/kvkk` sayfası şu an bir yer tutucudur ve bunu
açıkça söyler. **Gerçek metin yayınlanana kadar formu yalnızca test/mock
modda kullanın.** Metin hazır olduğunda `src/pages/kvkk.astro` içeriğini
kurumun onayladığı metinle değiştirin.

---

## 1) Google Sheets oluşturma

1. Kurumsal Google hesabıyla (`rimakademim@gmail.com` veya ilgili hesap) Google
   Drive'da yeni bir **Google E-Tablolar** dosyası oluşturun.
2. Dosya adını **RİM Akademi - Katılım Kayıtları** yapın.
3. Alttaki sekme adını (`Sayfa1` vb.) **Basvurular** olarak değiştirin.
4. İlk satıra şu başlıkları, sırasıyla A'dan K'ya yazın:

   | A | B | C | D | E | F | G | H | I | J | K |
   |---|---|---|---|---|---|---|---|---|---|---|
   | Başvuru No | Kayıt Tarihi | Ad Soyad | Telefon | E-posta | Etkinlik | İletişim Tercihi | Duyuru İzni | Başvuru Durumu | Yönetici Notu | Idempotency Key |

5. Adres çubuğundaki `.../spreadsheets/d/<BU_KISIM>/edit` kısmından
   **Spreadsheet ID**'yi not edin — birazdan Script Properties'e gireceksiniz.
6. **Paylaş** butonundan bu tabloyu yalnızca yetkili kurum yöneticileriyle
   paylaşın. Herkese açık / "bağlantıya sahip olan herkes" seçeneğini
   kullanmayın.

## 2) Apps Script'i ekleme

1. Tablo içinde **Uzantılar → Apps Script** menüsünü açın.
2. Açılan projede `Code.gs` dosyasının içeriğini, bu reponun
   `integrations/google-apps-script/Code.gs` dosyasıyla değiştirin (kopyala/yapıştır).
3. Sol menüden **Proje Ayarları (⚙) → Script Properties** bölümüne gidin ve şu
   üç özelliği ekleyin:

   | Property | Değer |
   |---|---|
   | `SPREADSHEET_ID` | 1. adımda not ettiğiniz ID |
   | `REGISTRATION_SECRET` | Uzun, rastgele bir metin (ör. bir parola yöneticisiyle üretin — en az 32 karakter) |
   | `NOTIFICATION_EMAIL` | (opsiyonel) yeni başvuru bildirimi gidecek e-posta |

   `REGISTRATION_SECRET` değerini bir kenara not edin — 4. adımda Cloudflare'e
   de aynısını gireceksiniz. **Bu değeri sohbette veya herhangi bir genel
   yerde paylaşmayın.**

## 3) Web App olarak yayınlama (deployment)

1. Apps Script düzenleyicisinde sağ üstten **Dağıt (Deploy) → Yeni dağıtım**.
2. Tür olarak **Web uygulaması (Web app)** seçin.
3. "Hangi hesap olarak çalışacak": **Ben (Me)**.
4. "Erişimi olanlar": **Herkes (Anyone)** — bu, Cloudflare Function'ın anonim
   olarak POST atabilmesi için gereklidir; gerçek yetkilendirme `secret` alanı
   ile sağlanır, URL'yi bilmek tek başına yazma izni vermez.
5. Dağıt'a basın, Google sizden yetki isteyecektir — hesabınızla onaylayın.
6. Size verilen **Web app URL**'sini (`https://script.google.com/macros/s/.../exec`)
   not edin — 4. adımda `GOOGLE_APPS_SCRIPT_URL` olarak kullanılacak.
7. Kodu her güncellediğinizde **yeni bir dağıtım versiyonu** yapmanız gerekir
   (Dağıt → Dağıtımları yönet → Düzenle → Yeni versiyon).

## 4) Cloudflare Pages ortam değişkenleri

Cloudflare Pages projesinde **Settings → Environment variables** bölümüne
gidin. **Production** ve **Preview** ortamları için ayrı ayrı girilmesi
gerektiğini unutmayın — biri diğerini otomatik kopyalamaz.

| Değişken | Tür | Açıklama |
|---|---|---|
| `GOOGLE_APPS_SCRIPT_URL` | Secret | 3. adımdaki Web App URL'si |
| `GOOGLE_APPS_SCRIPT_SECRET` | Secret | 2. adımdaki `REGISTRATION_SECRET` ile birebir aynı |
| `TURNSTILE_SECRET_KEY` | Secret | 5. adımda oluşturulacak Turnstile secret key |
| `PUBLIC_TURNSTILE_SITE_KEY` | Normal (build'e gömülür) | 5. adımda oluşturulacak Turnstile site key |

> **Önemli sıralama notu:** `PUBLIC_TURNSTILE_SITE_KEY` build sırasında
> istemci koduna gömülür. Bu değişkeni ekledikten/değiştirdikten sonra projeyi
> **yeniden deploy etmeniz** gerekir; aksi halde eski (veya boş) değer
> yayında kalır. Diğer üç değişken ise Function çalışma zamanında okunur,
> ayrı bir rebuild gerektirmez.

`REGISTRATION_MOCK` değişkenini Cloudflare Pages'e **hiçbir zaman** eklemeyin
— bu yalnızca yerel `.dev.vars` dosyası içindir (bkz. adım 7).

## 5) Cloudflare Turnstile oluşturma

1. Cloudflare dashboard → **Turnstile** → **Add site**.
2. Alan adınızı (prod + `*.pages.dev` preview alan adını) ekleyin.
3. Widget tipi: **Managed**.
4. Oluşturulan **Site Key**'i `PUBLIC_TURNSTILE_SITE_KEY`, **Secret Key**'i
   `TURNSTILE_SECRET_KEY` olarak 4. adımdaki Cloudflare ortam değişkenlerine
   girin.

## 6) Rate limiting — ek koruma katmanı

Function içindeki IP başına basit bekleme kontrolü **tek bir Cloudflare
isolate'i içinde geçerlidir**, farklı edge node'lar arasında paylaşılmaz ve
kalıcı değildir — tek başına yeterli bir koruma sayılmamalıdır. Gerçek,
tutarlı hız sınırlama için:

1. Cloudflare dashboard → **Security → WAF → Rate limiting rules**.
2. `/api/register` yoluna, ör. "1 dakikada aynı IP'den 5 istekten fazlaysa
   engelle" kuralı ekleyin.

Bu adım olmadan form Turnstile + honeypot + minimum-süre kontrolü ile de
korunur, ama kararlı/dağıtık bir hız sınırı sağlamaz.

## 7) Yerel geliştirme (mock mode)

`astro dev` statik Astro sayfalarını çalıştırır ama `functions/` klasörünü
**görmez** — `/api/register` yerel `astro dev` sunucusunda yanıt vermez.
Fonksiyonu yerelde test etmek için Cloudflare'in kendi aracını kullanın:

```bash
npm run build
cp .dev.vars.example .dev.vars   # ilk seferde
npx wrangler pages dev ./dist
```

`.dev.vars` içinde `REGISTRATION_MOCK=1` iken `/api/register`:

- Turnstile doğrulaması aramaz,
- Google Apps Script'e hiç istek atmaz,
- `{ ok: true, referenceNumber: "RIM-...", mock: true }` döner,
- İstemci arayüzünde "bu başvuru gerçek bir kayıt oluşturmadı" notu gösterir.

Gerçek uçtan uca akışı yerelde denemek isterseniz `.dev.vars` içinde
`REGISTRATION_MOCK=0` yapıp gerçek (test) değerlerini girin.

## 8) Sentetik test başvurusu gönderme

1. `/katilim` sayfasını açın (prod/preview deploy sonrası, ya da 7. adımdaki
   `wrangler pages dev` ile).
2. **Gerçek olmayan**, sentetik bilgilerle formu doldurun (ör. "Test Kullanıcı",
   `0500 000 00 00`, kendi test e-postanız).
3. Gönderin ve başarı ekranında bir başvuru numarası görün.

## 9) Google Sheets üzerinde kaydı doğrulama

"RİM Akademi - Katılım Kayıtları" tablosunu açın, **Basvurular** sekmesinde
yeni satırın eklendiğini, telefon numarasının başındaki `0`/`+90`'ın
korunduğunu ve "Başvuru Durumu" sütununun "Yeni Başvuru" geldiğini kontrol
edin.

## 10) Production'a geçiş

- `/kvkk` sayfasındaki yer tutucu metnin, kurumun onayladığı gerçek KVKK
  metniyle değiştirildiğinden emin olun.
- Cloudflare Pages **Production** ortamında 4. adımdaki dört değişkenin tümü
  girilmiş olmalı; `REGISTRATION_MOCK` **tanımlı olmamalı**.
- 6. adımdaki Rate Limiting Rule'un etkin olduğunu doğrulayın.
- Gerçek bir (kendi) bilginizle uçtan uca bir test daha yapıp tabloya
  düştüğünü doğrulayın, sonra o satırı silin/arşivleyin.

## 11) Yetkili erişim ve kayıt silme

- Tabloya erişim, Google Drive paylaşım ayarlarından yönetilir — yalnızca
  belirlediğiniz kurum yöneticilerini **Düzenleyen** olarak ekleyin.
- Bir başvuruyu silmek isteyen biri, "Yönetici Notu" sütununa not düşüp ilgili
  satırı silebilir ya da "Başvuru Durumu" sütununu **İptal Edildi** yapabilir
  (önerilen: iz bırakması için satırı silmek yerine durumu güncellemek).
- Kayıt silme talebi gelirse (KVKK kapsamında), ilgili satırı tablodan kalıcı
  olarak silin; Apps Script `CacheService` üzerindeki idempotency önbelleği
  zaten 6 saat sonra kendiliğinden düşer.

---

## Bilinen sınırlamalar

- Rate limiting, Cloudflare dashboard kuralı eklenmeden yalnızca en iyi çaba
  (best-effort) düzeyindedir (bkz. adım 6).
- `astro check` bu projede çalıştırılamadı — `@astrojs/check` ve `typescript`
  bağımlılıkları kurulu değil. Doğrulama olarak `npx astro build` çalıştırıldı
  (bkz. proje kökündeki test notları).
- Gerçek bir Google Apps Script / Turnstile bağlantısı bu oturumda
  kurulmadığından, uçtan uca (gerçek Sheets'e yazma) akış test edilmedi;
  yalnızca mock modda ve form/API doğrulama mantığı test edildi.
