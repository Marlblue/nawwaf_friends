import localFont from "next/font/local";

// Aref Ruqaa (OFL, subset latin dari Google Fonts): huruf latin bertarikan kaligrafi Ruq'ah,
// khusus judul Ramadhan dan Lebaran. Tanpa preload, karena preload menempel ke rute: beranda
// akan mengunduhnya sepanjang tahun walau cuma dipakai beberapa minggu.
export const arefRuqaa = localFont({
  src: "../app/fonts/aref-ruqaa-700-latin.woff2",
  weight: "700",
  display: "swap",
  preload: false,
});
