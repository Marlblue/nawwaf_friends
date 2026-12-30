import { findOption, menu, type MenuItem } from "./menu";
import { tanggalPanjang } from "./musim";
import { rupiah } from "./site";

// Isi halaman /ramadhan. Harga tidak ditulis di sini: semuanya dihitung dari katalog
// (lib/menu.ts), jadi kenaikan harga cukup diubah di satu tempat.

const pilih = (ids: string[]): MenuItem[] =>
  ids.map((id) => {
    const item = menu.find((m) => m.id === id);
    // Gagal saat build, bukan diam-diam hilang dari halaman, kalau id di katalog berganti.
    if (!item) throw new Error(`Menu Ramadhan tidak ada di katalog: ${id}`);
    return item;
  });

// Foto minuman berlatar hitam, jadi tidak bisa diletakkan di atas warna langit seperti yang lain.
const TANPA_FOTO = ["susu-kurma", "teh-adeni"];

/**
 * Menu menurut urutan makan saat berbuka, bukan kategori katalog. `langit` memilih warna latar
 * tiap babak di app/globals.css; hidangan pertama di babak yang `utama` tampil paling besar.
 */
export const menuRamadhan = [
  { langit: "senja", judul: "Begitu azan", teks: "Yang manis dan hangat untuk membatalkan puasa.", ids: ["maraq", "sambosa", "susu-kurma"] },
  { langit: "magrib", judul: "Setelah Magrib", teks: "Nampan di tengah, semua makan bersama.", utama: true, ids: ["mix-half", "mandhi-half-ayam", "kebuli-half-kambing"] },
  { langit: "malam", judul: "Sebelum Tarawih", teks: "Yang manis lagi, sambil mengobrol sebentar.", ids: ["ummu-ali", "canai", "teh-adeni"] },
].map(({ ids, utama = false, ...babak }) => ({ ...babak, utama, items: pilih(ids).map((item) => ({ item, foto: !TANPA_FOTO.includes(item.id) })) }));

export type PaketReservasi = {
  id: string;
  nama: string;
  tempat: string;
  foto: string;
  /** Batas isian jumlah orang; `awal` mengikuti jumlah potong lauk di `isi`. */
  tamu: { min: number; max: number; awal: number };
  isi: { optionId: string; jumlah: number }[];
  /** Pengganti daftar isi untuk paket yang menunya disusun bersama admin. */
  keterangan?: string;
  catatan?: string;
};

export const paketReservasi: PaketReservasi[] = [
  {
    id: "meja-keluarga",
    nama: "Meja Keluarga",
    tempat: "Meja di resto",
    foto: "/images/menu/mix-half.webp",
    tamu: { min: 2, max: 15, awal: 5 },
    isi: [
      { optionId: "mix-half-tea", jumlah: 1 },
      { optionId: "sambosa-ayam", jumlah: 1 },
    ],
  },
  {
    id: "private-room",
    nama: "Private Room",
    tempat: "Ruang tertutup ber-AC, hingga 30 orang",
    foto: "/private-room.webp",
    tamu: { min: 10, max: 30, awal: 20 },
    isi: [
      { optionId: "mix-full-tea", jumlah: 2 },
      { optionId: "sambosa-ayam", jumlah: 4 },
    ],
    catatan: "Biaya ruang dikonfirmasi admin.",
  },
  {
    id: "outdoor",
    nama: "Rombongan Outdoor",
    tempat: "Area semi-outdoor lantai atas, 80 sampai 100 orang",
    foto: "/outdoor-atas-2.webp",
    tamu: { min: 20, max: 100, awal: 80 },
    isi: [],
    keterangan: "Nampan, prasmanan, atau nasi box. Menu dan harga disusun bersama admin sesuai jumlah tamu.",
  },
  {
    id: "nasi-box",
    nama: "Nasi Box Diantar",
    tempat: "Untuk kantor, masjid, atau rumah",
    foto: "/nasi-box.webp",
    tamu: { min: 10, max: 1000, awal: 50 },
    isi: [],
    keterangan: "Nasi mandhi atau kebuli dalam box. Harga mengikuti jumlah dan pilihan lauk.",
  },
];

export function isiPaket(paket: PaketReservasi) {
  return paket.isi.map(({ optionId, jumlah }) => {
    const hasil = findOption(optionId);
    if (!hasil) throw new Error(`Isi paket ${paket.id} tidak ada di katalog: ${optionId}`);
    const { item, option } = hasil;
    return { nama: `${item.name} ${option.label}`, jumlah, harga: option.price * jumlah };
  });
}

/** Jumlah harga katalog isi paket, atau null untuk paket yang harganya disusun admin. */
export function hargaPaket(paket: PaketReservasi) {
  return paket.isi.length ? isiPaket(paket).reduce((total, i) => total + i.harga, 0) : null;
}

export type IsianReservasi = { tanggal: string; orang: string; nama: string; catatan: string };

export function pesanReservasi(paket: PaketReservasi, hijriah: number, { tanggal, orang, nama, catatan }: IsianReservasi) {
  const harga = hargaPaket(paket);
  return [
    `*Reservasi Ramadhan ${hijriah} H*`,
    "",
    `*Paket:* ${paket.nama}`,
    ...isiPaket(paket).map((i) => `- ${i.nama} x${i.jumlah}`),
    ...(harga === null ? [] : [`*Harga menu paket:* ${rupiah(harga)}`]),
    `*Tanggal:* ${tanggalPanjang(tanggal, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`,
    `*Jumlah orang:* ${orang}`,
    `*Nama:* ${nama}`,
    ...(catatan ? [`*Catatan:* ${catatan}`] : []),
  ].join("\n");
}
