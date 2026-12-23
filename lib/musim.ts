// Kapan tampilan Ramadhan dan Lebaran menyala. Halaman yang memakainya dirender ulang berkala
// (`revalidate`), jadi pergantiannya terjadi sendiri tanpa deploy, paling lambat sejam.
//
// Tambahkan satu baris setiap tahun setelah SKB libur nasional terbit (biasanya September).
// Ditulis tangan, bukan dihitung dari kalender Hijriah: hasil hitungan bisa meleset sehari dari
// ketetapan pemerintah, dan masa tampilnya memang keputusan kita. Semua tanggal WIB, inklusif.

export type Musim = {
  hijriah: number;
  ramadhan: {
    /** Sejak kapan ajakan reservasi muncul di beranda dan /hubungi. */
    promosiMulai: string;
    mulai: string;
    /** Hari terakhir yang bisa direservasi untuk berbuka. */
    selesai: string;
    /** Ubah ke true setelah sidang isbat; selama false, tanggalnya disebut perkiraan. */
    ditetapkan: boolean;
  };
  lebaran: {
    mulai: string;
    selesai: string;
    /** Libur resto. Kosongkan selama belum diputuskan: lebih baik diam daripada salah tanggal. */
    libur?: { mulai: string; selesai: string; bukaLagi: string };
  };
};

// 2027: Muhammadiyah berlebaran 9 Maret, libur nasional 10-11 Maret. Ucapan sengaja tidak
// dimulai sebelum tanggal 9, karena 8 Maret itu Nyepi.
export const MUSIM: Musim[] = [
  {
    hijriah: 1448,
    ramadhan: { promosiMulai: "2027-01-08", mulai: "2027-02-08", selesai: "2027-03-09", ditetapkan: false },
    lebaran: {
      mulai: "2027-03-09",
      selesai: "2027-03-21",
      // libur: { mulai: "2027-03-09", selesai: "2027-03-12", bukaLagi: "2027-03-13" },
    },
  },
];

export type MusimAktif = { tema: "ramadhan" | "lebaran"; musim: Musim };

export function tanggalWib(sekarang: Date = new Date()) {
  return new Date(sekarang.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

/** Musim yang Ramadhannya belum lewat, untuk halaman /ramadhan. null = reservasi ditutup. */
export function musimReservasi(sekarang: Date = new Date()): Musim | null {
  const hariIni = tanggalWib(sekarang);
  return MUSIM.find((m) => hariIni <= m.ramadhan.selesai) ?? null;
}

/**
 * Tema yang sedang tampil di beranda dan /hubungi, atau null di hari biasa.
 *
 * `paksa` dari env TEMA_MUSIM: "ramadhan" atau "lebaran" untuk melihatnya di luar tanggalnya,
 * "mati" untuk memadamkannya tanpa deploy. Nilai lain diabaikan supaya salah ketik tidak
 * mengubah tampilan situs.
 */
export function musimAktif(sekarang: Date = new Date(), paksa: string | undefined = process.env.TEMA_MUSIM): MusimAktif | null {
  if (paksa === "mati") return null;
  const hariIni = tanggalWib(sekarang);

  if (paksa === "ramadhan" || paksa === "lebaran") {
    const musim = MUSIM.find((m) => hariIni <= m.lebaran.selesai) ?? MUSIM[MUSIM.length - 1];
    return { tema: paksa, musim };
  }

  for (const musim of MUSIM) {
    // Lebaran diperiksa dulu: di hari pertamanya masih ada yang berpuasa, tapi ucapan yang tampil.
    if (musim.lebaran.mulai <= hariIni && hariIni <= musim.lebaran.selesai) return { tema: "lebaran", musim };
    if (musim.ramadhan.promosiMulai <= hariIni && hariIni <= musim.ramadhan.selesai) return { tema: "ramadhan", musim };
  }
  return null;
}

/** "2027-02-08" -> "8 Februari 2027". `opsi` untuk menambah hari atau membuang tahun. */
export function tanggalPanjang(tanggal: string, opsi: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("id-ID", { ...opsi, timeZone: "UTC" }).format(new Date(`${tanggal}T00:00:00Z`));
}

/** Kalimat libur resto untuk layar ucapan, atau null kalau belum diisi atau sudah lewat. */
export function kabarLibur({ lebaran: { libur } }: Musim, sekarang: Date = new Date()): string | null {
  if (!libur || tanggalWib(sekarang) >= libur.bukaLagi) return null;
  const pendek = (t: string) => tanggalPanjang(t, { day: "numeric", month: "long" });
  return `Resto libur ${pendek(libur.mulai)} sampai ${pendek(libur.selesai)}, buka lagi ${pendek(libur.bukaLagi)}.`;
}
