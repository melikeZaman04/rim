export interface RimVideo {
  id: string;
  title: string;
  poster: string;
  posterAlt: string;
  /** Gerçek video dosyası sağlandığında doldurulacak; boşken yalnızca poster gösterilir. */
  src?: string;
}

// Posterler geçici: referans mockup'tan kırpıldı (düşük çözünürlük, ikon gömülü).
// Gerçek posterler gelince yalnızca `poster` alanı değişir.
export const videos: RimVideo[] = [
  { id: 'v1', title: 'Bahçede yapraklar', poster: '/images/videos/video-1.jpg', posterAlt: 'Duvarda yaprak gölgeleri' },
  { id: 'v2', title: 'Tefsir Dersi', poster: '/images/videos/video-2.jpg', posterAlt: 'Üst üste dizilmiş kitaplar' },
  { id: 'v3', title: 'Sohbet Günü', poster: '/images/videos/video-3.jpg', posterAlt: 'Pencereden süzülen ışık' },
  { id: 'v4', title: 'Akşam buluşması', poster: '/images/videos/video-4.jpg', posterAlt: 'Gün batımında ağaç silüeti' },
];
