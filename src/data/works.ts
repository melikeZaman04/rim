export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

/** Bir çalışma başlığı altında yürüyen tekil proje. */
export interface Project {
  title: string;
  body: string[];
  highlight?: string;
  poster?: { src: string; alt: string };
}

export interface Work {
  /** URL: /calismalar/<slug> */
  slug: string;
  /** Üst etiket — 'Atölye', 'Ders', 'Buluşma' */
  kicker: string;
  title: string;
  /** Listede ve sayfa girişinde görünen tek cümle */
  summary: string;
  /** İnsan okunur tarih(ler). Birden fazlaysa seri demektir. Bilinmiyorsa boş bırakılır. */
  dates: string[];
  /** Düzenli program bilgisi — ör. 'Pazartesi · 19.00' */
  when?: string;
  place: string;
  /** Afiş, derneğin kendi tasarımı — sitenin diline çevrilmez, olduğu gibi sergilenir. */
  poster?: { src: string; alt: string };
  body: string[];
  /** Afişten alınan vurgu cümlesi */
  highlight?: string;
  /** Etkinlikten kareler. Gerçek fotoğraflar geldiğinde doldurulacak. */
  gallery: GalleryItem[];
  /** Bu başlık altında yürüyen projeler — ör. Sosyal Sorumluluk altındaki işler. */
  projects?: Project[];
}

export const works: Work[] = [
  {
    slug: 'workshop',
    kicker: 'Atölye',
    title: 'Camaltı Boyama Workshop',
    summary:
      'Cam üzerine desen çalıştığımız, herkesin kendi tasarımını ürettiği bir gün.',
    dates: ['28 Kasım 2026'],
    place: 'RİM Akademi',
    poster: {
      src: '/images/afis/camalti-boyama-workshop(1).jpg',
      alt: 'Camaltı Boyama Workshop afişi: boya paleti, fırçalar ve camaltı çalışmaları',
    },
    highlight: 'Farklı desenler, renkler ve tekniklerle kendi tasarımını oluştur.',
    body: [
      'Camaltı boyama, cam yüzeyin arkasına çalışılan ve bu yüzden tersten düşünmeyi gerektiren eski bir teknik. Atölyede önce deseni çiziyor, sonra konturu geçiyor, en sonunda rengi yerleştiriyoruz.',
      'Katılımcılar hazır bir şablonla başlayabildiği gibi kendi desenini de kurabiliyor. Malzemelerin tamamı akademide hazır bulunuyor; daha önce hiç boya yapmamış olmak bir engel değil.',
      'Kontenjan, herkesin kendi masasında rahatça çalışabilmesi için sınırlı tutuluyor.',
    ],
    gallery: [],
  },
  {
    slug: 'cocuk-okuma-atolyesi',
    kicker: 'Atölye',
    title: 'Çocuklar İçin Okuma Atölyesi',
    summary:
      'Çocuklarla birlikte okuduğumuz, üzerine konuştuğumuz ve düşündüğümüz atölye serisi.',
    dates: ['28 Kasım 2026', '12 Aralık 2026', '26 Aralık 2026', '9 Ocak 2027', '23 Ocak 2027'],
    place: 'RİM Akademi',
    poster: {
      src: '/images/afis/cocuk-okuma-atolyesi.jpg',
      alt: 'Çocuklar İçin Okuma Atölyesi afişi: Çaylak ile Filozof serisinin beş kitabı ve buluşma tarihleri',
    },
    highlight: 'Okumak, düşünmenin en güzel yoludur.',
    body: [
      'Atölyede Özkan Öze\'nin "Çaylak ile Filozof" serisini okuyoruz. Her buluşmada seriden bir kitabı ele alıyor, çocuklarla birlikte okuyup üzerine konuşuyoruz.',
      'Amacımız yalnızca kitabı bitirmek değil; okuduğunu anlama, soru sorma ve kendi cevabını kurma alışkanlığını birlikte geliştirmek. Bu yüzden her oturumda sohbet, kitabın kendisi kadar yer tutuyor.',
      'Seri beş buluşmadan oluşuyor ve iki haftada bir Cumartesi günleri yapılıyor.',
    ],
    gallery: [],
  },
  {
    slug: 'tefsir-dersi',
    kicker: 'Ders',
    title: 'Tefsir Okumaları',
    when: 'Pazartesi · 19.00',
    summary:
      "Kur'an-ı Kerim'i yalnızca okumakla yetinmeyip anlamak, ayetleri üzerinde düşünmek ve hayatımıza rehber edinmek için bir araya geliyoruz.",
    dates: [],
    place: 'RİM Akademi',
    highlight: 'Birlikte okuyalım, birlikte anlayalım, birlikte derinleşelim.',
    body: [
      "RİM Akademi'de gerçekleştirdiğimiz tefsir derslerinde, Kur'an-ı Kerim'in mesajını ayetlerin iniş bağlamı, temel kavramları ve klasik ve çağdaş tefsirlerin ışığında ele alıyoruz.",
      "Sureleri ve ayetleri konu bütünlüğü içerisinde inceleyerek Kur'an'ın insan, hayat, toplum ve varoluşa dair mesajlarını birlikte anlamaya çalışıyoruz.",
      'Amacımız; okuyan, sorgulayan, düşünen, öğrendiklerini hayatıyla buluşturan ve Kur\'an ile bağını güçlendiren bir öğrenme ortamı oluşturmak.',
      "Çünkü inanıyoruz ki Kur'an'la kurulan bağ, anlamakla derinleşir; anlamak ise üzerinde düşünmekle başlar.",
    ],
    gallery: [
      {
        src: '/images/events/tefsir-dersi.jpg',
        alt: 'Çimenlikte halka olmuş katılımcıların ellerinde tuttuğu tefsir kitapları ve üzerlerine konmuş güller',
        caption: 'Ders halkamızdan',
      },
      {
        src: '/images/events/tefsir-dersi-2.jpg',
        alt: 'Minderlerin üzerine dizilmiş tefsir kitapları ve her birinin yanında ince belli çay bardakları',
        caption: 'Ders öncesi hazırlık',
      },
      {
        src: '/images/events/tefsir-dersi-3.jpg',
        alt: 'Elde tutulan bir bardak çay; arkada derse katılanlar koltuklarda oturuyor',
        caption: 'Ders arası',
      },
    ],
  },
  {
    slug: 'annelere-yonelik-dersler',
    kicker: 'Ders',
    title: 'Annelere Yönelik Dersler',
    when: 'Perşembe · 13.30',
    summary:
      'Öğrenmenin, manevi gelişimin ve anneliğin buluştuğu bir yolculuk.',
    dates: [],
    place: 'RİM Akademi',
    highlight:
      "Çünkü ilimle beslenen bir zihin, hikmetle güzelleşen bir hayat ve bilinçle yetişen nesiller için birlikte öğreniyoruz.",
    body: [
      "RİM Akademi olarak annelerin hem bireysel gelişimlerini desteklemeyi hem de dinî bilgi ve bilinçlerini güçlendirmeyi amaçlıyoruz.",
      "Bu doğrultuda Kur'an-ı Kerim, tefsir, hadis, siyer ve temel dinî bilgiler gibi alanlar ışığında dersler düzenlerken; aile eğitimi, çocuk gelişimi, değerler eğitimi ve kişisel gelişim konularında da eğitim ve söyleşiler gerçekleştiriyoruz.",
      'Annelerin dinî ve ilmî birikimlerini artırabilecekleri, hayatı ve aileyi daha derinlikli değerlendirebilecekleri, sorularını paylaşabilecekleri ve birlikte öğrenebilecekleri samimi bir ortam oluşturuyoruz.',
      "RİM Akademi'de her anne, öğrenmeye, keşfetmeye ve kendini geliştirmeye devam eden bir yol arkadaşıdır.",
    ],
    gallery: [],
  },
  {
    slug: 'sosyal-sorumluluk',
    kicker: 'Dayanışma',
    title: 'Sosyal Sorumluluk',
    summary:
      'Öğrendiklerimizi akademinin dışına taşıdığımız, başkalarının kışını kolaylaştırmak için birlikte ürettiğimiz işler.',
    dates: [],
    place: 'RİM Akademi',
    body: [
      'RİM Akademi yalnızca ders ve atölyelerden ibaret değil. Birlikte öğrendiklerimizin bir karşılığı olsun istiyor, imkânı olmayanlara ulaşan projelerde yer alıyoruz.',
      'Bu başlık altındaki işler, çoğu zaman bir dersin ya da buluşmanın hemen ardından, aynı masanın etrafında başlıyor.',
    ],
    gallery: [],
    projects: [
      {
        title: 'Atkı Bere Projesi',
        highlight: 'Küçük bir mücadele, büyük bir iyilik…',
        poster: {
          src: '/images/afis/atki-bere-projesi.jpg',
          alt: 'Atkı Bere Projesi afişi: sandalyeye asılmış turuncu örgü atkı ve yün yumakları',
        },
        body: [
          "Portakal Sulu Ördek Derneği'nin atkı ve bere projesine destek olmak amacıyla tefsir dersi sonrası bir araya gelip atkı ördük.",
          'Ördüğümüz atkılar ve bereler, kışı daha zor geçiren çocuklara ulaştırılmak üzere derneğe teslim ediliyor. Bir ilmek herkesin elinden çıkıyor; sonuçta ortaya tek bir kişinin yetişemeyeceği bir emek birikiyor.',
          'Örgü bilmek şart değil; öğrenmek isteyene de yer var. Katkı sunmak isteyen herkesi bekliyoruz.',
        ],
      },
    ],
  },
  {
    slug: 'kuran-kursu',
    kicker: 'Ders',
    title: "Kur'an-ı Kerim'i Güzel Okuma Kursu",
    when: 'Günlük · 15.00',
    summary:
      "Kur'an'ı doğru okumak, güzel okumak ve gönülden hissetmek.",
    dates: [],
    place: 'RİM Akademi',
    highlight:
      "Kur'an'ı öğrenmek bir başlangıç, onu güzelleştirerek okumak ise ömürlük bir yolculuktur.",
    body: [
      "RİM Akademi olarak Kur'an-ı Kerim'i usulüne uygun, doğru telaffuz ve tecvid kurallarına riayet ederek okumayı öğrenmek isteyenler için Kur'an-ı Kerim Güzel Okuma Kursu düzenliyoruz.",
      "Kursumuzda katılımcıların Kur'an harflerini doğru mahreçleriyle tanımaları, temel tecvid kurallarını öğrenmeleri, tilavetlerini geliştirmeleri ve daha güzel bir okuyuş kazanmaları hedeflenmektedir.",
      "Seviyeye uygun eğitim anlayışıyla yürütülen derslerimizde her katılımcının Kur'an-ı Kerim ile bağını güçlendirmesine ve okuyuşunu geliştirmesine rehberlik ediyoruz.",
    ],
    gallery: [],
  },
  {
    slug: 'film-aksami',
    kicker: 'Buluşma',
    title: 'Film Etkinliği',
    when: 'Cumartesi · ayın sonu · 19.00',
    summary: 'Bazen bir film, uzun bir sohbetin kapısını aralar.',
    dates: [],
    place: 'RİM Akademi',
    highlight:
      'Çünkü bazen bir sahne, bir cümle ya da bir hikâye insanda yeni bir düşüncenin başlangıcı olabilir.',
    body: [
      'RİM Akademi olarak sinemanın düşündüren, hissettiren ve farklı dünyaların kapılarını aralayan gücünden yararlanıyoruz.',
      'Film etkinliklerimizde sanat değeri taşıyan, düşündüren, duygulandıran ve izleyicisine farklı bakış açıları kazandıran yerli ve yabancı yapımları bir araya getiriyoruz.',
      'Her gösterimin ardından gerçekleştirdiğimiz sohbet ve değerlendirmelerle filmde ele alınan konuları birlikte yorumluyor, düşüncelerimizi paylaşıyor ve farklı bakış açılarını keşfediyoruz.',
      'Amacımız yalnızca film izlemek değil; izlediklerimiz üzerine düşünmek, konuşmak ve birlikte anlamlı vakit geçirmek.',
    ],
    gallery: [],
  },
];

export const workSlugs = works.map((w) => w.slug);

export function findWork(slug: string): Work | undefined {
  return works.find((w) => w.slug === slug);
}
