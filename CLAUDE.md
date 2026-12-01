@AGENTS.md

# Catatan untuk Claude

Isi `AGENTS.md` ditulis ulang oleh `next dev`, jadi catatan khusus repo ini ditaruh di sini.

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
