export type EventKind = 'Ders' | 'Atölye' | 'Dayanışma' | 'Buluşma';

export interface RimEvent {
  /** Filtreleme için tür */
  kind: EventKind;
  /** schedule.ts içindeki programın id'si — kartta sıradaki tarih bundan hesaplanır */
  programId?: string;
  /** Afiş gibi tamamı görünmesi gereken görseller için true — kırpılmadan sığdırılır. */
  fit?: boolean;
  /** false ise bu etkinlik katılım formunda seçenek olarak gösterilmez (dışarıdan kayıt alınmaz),
   *  ama site genelinde (Çalışmalarımız, haftalık program, çalışma sayfası) olduğu gibi kalır. */
  registrable?: boolean;
  slug: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

// Görseller geçicidir: gerçek etkinlik fotoğrafları geldiğinde yalnızca `image` alanını güncellemek yeterli.
export const events: RimEvent[] = [
  {
    slug: 'tefsir-dersi',
    kind: 'Ders',
    programId: 'tefsir-okumalari',
    number: '01',
    registrable: false,
    title: 'Tefsir Okumaları',
    description: 'Kur\'an\'ı birlikte okuyup anlamaya çalıştığımız düzenli ders halkası.',
    image: '/images/events/tefsir-dersi.jpg',
    imageAlt: 'Çimenlikte halka olmuş katılımcıların ellerinde tuttuğu tefsir kitapları ve üzerlerine konmuş güller',
  },
  {
    slug: 'workshop',
    kind: 'Atölye',
    programId: 'workshop',
    number: '02',
    title: 'Workshop ve Sanat Atölyesi',
    description: 'Elimizle ürettiğimiz, birlikte öğrendiğimiz yaratıcı atölye çalışması.',
    image: '/images/events/workshop.jpg',
    imageAlt: 'Atölye çalışmasında sulu boya ile resim yapan bir katılımcı',
  },
  {
    slug: 'annelere-yonelik-dersler',
    kind: 'Ders',
    programId: 'anneler-dersleri',
    number: '03',
    title: 'Annelere Yönelik Dersler',
    description: 'Annelerin kendilerine ayırdıkları, sohbet ve ders bir arada geçen haftalık buluşma.',
    image: '/images/events/anneler.jpg',
    imageAlt: 'Masada pembe çiçekler ve kalpli bir kart',
  },
  {
    slug: 'cocuk-okuma-atolyesi',
    kind: 'Atölye',
    programId: 'cocuk-okuma',
    number: '04',
    title: 'Çocuklar İçin Okuma Atölyesi',
    description: 'Çocuklarla birlikte okuduğumuz, üzerine konuşup düşündüğümüz atölye serisi.',
    image: '/images/afis/cocuk-okuma-atolyesi.jpg',
    imageAlt: 'Çocuklar İçin Okuma Atölyesi afişi',
    fit: true,
  },
  {
    slug: 'sosyal-sorumluluk',
    kind: 'Dayanışma',
    number: '05',
    title: 'Sosyal Sorumluluk',
    description: 'Öğrendiklerimizi akademinin dışına taşıdığımız dayanışma projeleri.',
    image: '/images/afis/atki-bere-projesi.jpg',
    imageAlt: 'Atkı Bere Projesi afişi',
    fit: true,
  },
  {
    slug: 'kuran-kursu',
    kind: 'Ders',
    programId: 'kuran-kursu',
    number: '06',
    title: "Kur'an-ı Kerim'i Güzel Okuma Kursu",
    description: 'Her gün devam eden, seviye gözetmeksizin okuma dersi.',
    image: '/images/events/tefsir.jpg',
    imageAlt: "Kur'an-ı Kerim okuyan bir katılımcı",
  },
  {
    slug: 'film-aksami',
    kind: 'Buluşma',
    programId: 'film-aksami',
    number: '07',
    title: 'Film Etkinliği',
    description: 'Ayı birlikte kapattığımız film gösterimi ve ardından sohbet.',
    image: '/images/events/sohbet.jpg',
    imageAlt: 'Akşam buluşmasında sohbet eden katılımcılar',
  },
];
