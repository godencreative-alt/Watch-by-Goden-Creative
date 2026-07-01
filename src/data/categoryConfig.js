import { Tv2, Sparkles, BookOpen } from 'lucide-react';

// Kategori godenpg v2: anime + donghua + komik.
export const CATEGORY_PAGES = [
  {
    key: 'anime',
    path: '/anime',
    name: 'Anime',
    action: 'anime',
    title: 'Anime',
    subtitle: 'Anime terbaru dengan subtitle Indonesia.',
    badge: 'ANIME',
    icon: Tv2,
  },
  {
    key: 'donghua',
    path: '/donghua',
    name: 'Donghua',
    action: 'donghua',
    title: 'Donghua',
    subtitle: 'Animasi Tiongkok pilihan, subtitle Indonesia.',
    badge: 'DONGHUA',
    icon: Sparkles,
  },
  {
    key: 'komik',
    path: '/komik',
    name: 'Komik',
    action: 'komik',
    title: 'Komik',
    subtitle: 'Manga, manhwa, manhua — baca online.',
    badge: 'KOMIK',
    icon: BookOpen,
  },
];
