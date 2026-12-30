"use client";

import Image from "@/components/SiteImage";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import SliderDots from "@/components/SliderDots";

// Foto sementara dari menu; ganti dengan foto suasana jamuan asli kalau sudah ada
const photos = [
  "/images/menu/mix-full.webp",
  "/images/menu/mandhi-full-kambing.webp",
  "/images/menu/kebuli-full-kambing.webp",
];

const AUTOPLAY_MS = 4500;
// Slide musim berisi judul, tanggal, dan tombol sendiri, jadi perlu waktu baca lebih lama dari foto.
const AUTOPLAY_MUSIM_MS = 7000;

/**
 * Foto kedua dan seterusnya baru dipasang setelah foto pertama selesai dimuat. Dulu ketiganya
 * diunduh serentak dengan prioritas tinggi, jadi foto pertama berebut koneksi dengan dua
 * foto yang belum tampil: di HP dengan koneksi lambat, foto hero baru muncul setelah 6,8
 * detik (Lighthouse CI, 3 November 2026). Foto kedua baru dibutuhkan AUTOPLAY_MS kemudian.
 * Batas waktu ini menjaga slideshow tetap jalan kalau onLoad foto pertama tidak terpanggil.
 */
const BATAS_TUNGGU_MS = 3000;

// Kartu lebar di atas beranda: foto latar berganti pelan (fade), konten hero di atasnya
// `corner`: elemen yang ditempel langsung ke kartu hero (di luar kolom konten tengah), mis. hang tag Gift Set.
// `slideMusim`: slide pertama dengan isinya sendiri. Selama ia tampil, konten hero dan `corner`
// disembunyikan dengan inert, supaya tidak bisa difokus atau dibaca di balik slide itu.
export default function HeroBanner({ children, corner, slideMusim }: { children: React.ReactNode; corner?: React.ReactNode; slideMusim?: React.ReactNode }) {
  const awalFoto = slideMusim ? 1 : 0;
  const jumlah = photos.length + awalFoto;
  const banner = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [semuaFoto, setSemuaFoto] = useState(false);
  const musimTampil = index < awalFoto;

  useEffect(() => {
    const t = setTimeout(() => setSemuaFoto(true), BATAS_TUNGGU_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Autoplay menunggu foto berikutnya terpasang, supaya tidak berpindah ke slide kosong.
    if (!semuaFoto || paused || prefersReducedMotion()) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      // Slide yang ditinggalkan menjadi inert, jadi pengguna keyboard akan kehilangan fokusnya.
      if (awalFoto && banner.current?.querySelector(".hero-musim :focus-visible, .hero-isi :focus-visible")) return;
      setIndex((i) => (i + 1) % jumlah);
    }, musimTampil ? AUTOPLAY_MUSIM_MS : AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [index, paused, semuaFoto, awalFoto, jumlah, musimTampil]);

  return (
    <div
      ref={banner}
      className="hero-banner hero-rise"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
    >
      {/* Dengan slide musim, foto pertama pun belum tampil: jangan sampai berebut koneksi dengan gerbang. */}
      {(semuaFoto ? photos : photos.slice(0, 1 - awalFoto)).map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width: 1400px) 1320px, 100vw"
          className="hero-banner-photo"
          data-active={i + awalFoto === index || undefined}
          preload={i === 0 && !awalFoto}
          // preload saja tidak memasang fetchpriority; tanpa ini foto pertama (LCP beranda)
          // antre di belakang skrip dan baru turun sekitar 4 detik setelah HTML (Lighthouse 3 Nov 2026).
          fetchPriority={i === 0 && !awalFoto ? "high" : undefined}
          onLoad={i === 0 ? () => setSemuaFoto(true) : undefined}
        />
      ))}
      <div className="hero-banner-overlay" aria-hidden />

      {slideMusim && (
        <div className="hero-musim" inert={!musimTampil}>
          {slideMusim}
        </div>
      )}
      <div className={`relative z-10 flex w-full flex-col items-center ${awalFoto ? "hero-isi" : ""}`} inert={musimTampil}>
        {children}
      </div>
      {/* Pembungkusnya sengaja tanpa `position`: hang tag menempel ke kartu hero. */}
      {slideMusim ? (
        <div className="hero-isi" inert={musimTampil}>
          {corner}
        </div>
      ) : (
        corner
      )}

      <SliderDots
        count={jumlah}
        index={index}
        onSelect={(i) => {
          setSemuaFoto(true);
          setIndex(i);
        }}
        label={(i) => (i < awalFoto ? "Slide Ramadhan" : `Foto ${i - awalFoto + 1}`)}
        tone="light"
        className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2"
      />
    </div>
  );
}
