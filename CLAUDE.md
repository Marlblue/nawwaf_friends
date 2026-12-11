@AGENTS.md

# Catatan untuk Claude

Baca [README.md](README.md) dulu untuk peta folder dan cara deploy-nya. Berkas ini hanya
memuat hal yang khusus berlaku saat mengedit repo ini. Isi `AGENTS.md` ditulis ulang oleh
`next dev`, jadi catatan khusus repo ini ditaruh di sini.

## Gaya kode

- **Komentar menjelaskan _kenapa_, bukan _apa_.**
- Bahasa Indonesia untuk teks yang dilihat pengunjung dan untuk komentar.
- Tidak ada `any`. Lint dan tes ikut jadi gerbang deploy.
- Artikel ditulis di Sanity Studio (/studio), bukan di kode.
- Data yang sering berubah (menu dan harga, gift set, venue, kontak) ada di `lib/`, bukan
  di halaman. Ubah datanya, jangan menyalin markup kartu.
- Gambar lewat `components/SiteImage.tsx`, bukan `next/image` langsung: komponen itu yang
  memutuskan gambar mana yang dilewatkan dari optimizer (alasannya di komentarnya).
- Varian gambar (`public/_img/`) dan manifesnya (`lib/localImageVariants.ts`) dibuat ulang
  oleh `pnpm build:cpanel`. Setelah menambah atau mengganti gambar di `public/`, commit
  juga hasilnya supaya repo sama dengan yang ter-deploy.

## Gaya tulisan

Berlaku untuk semua yang kamu tulis di repo ini: komentar kode, pesan commit, dokumen,
teks yang dilihat pengunjung, dan jawaban di terminal.

- **Tanpa emoji dan emotikon.** Kalau butuh penanda status di keluaran skrip, pakai kata
  (`OK`, `GAGAL`, `LEWAT`) atau tanda ASCII biasa seperti `->`.
- **Jangan pakai tanda pisah panjang (em dash).** Pakai titik dua, koma, tanda kurung,
  atau pecah jadi dua kalimat.

## Sebelum menyatakan selesai

```bash
pnpm test && pnpm lint && pnpm typecheck
pnpm build:cpanel && pnpm test:e2e
```

Lalu buka halaman yang disentuh lewat `pnpm dev` dan periksa di lebar HP dan desktop.

## Repo ini publik

Semua yang di-commit terbaca siapa pun, termasuk setelah dihapus dari commit berikutnya,
begitu juga log Actions dan artifact (artifact repo publik bisa diunduh siapa pun yang login
GitHub). Jadi isi form pengunjung, nomor dan email pribadi, data pelanggan, dan nilai
rahasia tidak boleh masuk ke berkas, tes, komentar, log, maupun artifact. Nomor WhatsApp
dan email bisnis yang memang tampil di situs tidak masalah.

Kalau ada yang perlu dicadangkan dan isinya data pribadi, tempatnya di repo
`Marlblue/automation` yang private, bukan di workflow repo ini. Secret GitHub tetap
rahasia, dan pull request dari fork tidak mendapat secret.

Kalau sebuah kunci sempat ter-commit: cabut atau ganti dulu di layanan asalnya. Menghapus
berkasnya saja tidak cukup, karena riwayatnya sudah terbaca publik.
