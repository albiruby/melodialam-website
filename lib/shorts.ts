/**
 * The Shorts strip on the home page: a hand-picked list, in display order.
 *
 * Shorts are not in the CMS, so this file is the source. Each one shows
 * YouTube's own vertical poster frame and opens on YouTube. The strip carries no
 * dates and is not called "terbaru", because nothing refreshes it.
 */
export interface Short {
  id: string;
  title: string;
}

export const SHORTS: Short[] = [
  { id: "83_UEH6VD-s", title: "Dua Empat: dulu anak emo screamo, sekarang musisi jazz" },
  { id: "bWaJyjc_cfM", title: "Topi Jerami: 20 tahun dengan spirit pop punk" },
  { id: "pThevmOqyiQ", title: "Pesan Hanin Dhiya buat kamu yang lagi denial" },
  { id: "jKgC0EO63Fg", title: "Endah N Rhesa merawat semangat dua dekade berkarya" },
  { id: "plcxE2rJN10", title: "Kunto Aji lebih baik dari Barasuara? Kata Hifdzi Khoir" },
  { id: "OhYvmXdkilo", title: "Bilal Indrajaya: tim Blur atau Oasis?" },
  { id: "L7K4ti5XJYw", title: "Khifnu, dari pop pindah ke nasyid" },
];
