import type { Metadata } from "next";
import Link from "next/link";
import { arefRuqaa } from "@/components/fontMusim";
import Gerbang from "@/components/Gerbang";
import HidanganRamadhan from "@/components/HidanganRamadhan";
import { ArrowRight, Users, Whatsapp } from "@/components/Icons";
import PageTransition from "@/components/PageTransition";
import ReservasiRamadhan from "@/components/ReservasiRamadhan";
import Image from "@/components/SiteImage";
import { MUSIM, musimReservasi, tanggalPanjang, tanggalWib } from "@/lib/musim";
import { menuRamadhan } from "@/lib/ramadhan";
import { site, waLink } from "@/lib/site";
import { rooms } from "@/lib/venue";

// Lengkung jendela kubah di hang tag Gift Set, sama dengan lengkung() di scripts/gerbang-render.py.
const KUBAH = "M0 1V.376C0 .192.25.136.5 0C.75.136 1 .192 1 .376V1Z";

// Dirender ulang tiap jam supaya tanggal paling awal di form maju sendiri dan reservasinya
// tertutup sesudah Ramadhan tanpa deploy.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const buka = musimReservasi() !== null;
  const gambar = { url: "/bagikan/ramadhan.jpg", width: 1200, height: 630, alt: "Buka bersama Ramadhan di Nawwaf & Friends" };
  return {
    alternates: { canonical: "/ramadhan" },
    title: "Paket Buka Bersama Ramadhan di Kota Wisata Cibubur",
    description:
      "Reservasi buka bersama Ramadhan di Nawwaf & Friends: nampan mandhi dan kebuli, private room hingga 30 orang, area outdoor untuk rombongan, dan nasi box diantar.",
    openGraph: { type: "website", siteName: site.name, locale: "id_ID", images: [gambar] },
    twitter: { card: "summary_large_image", images: [gambar.url] },
    // Di luar musim halamannya tetap bisa dibuka dari tautan lama, tapi tidak perlu dicari orang.
    ...(buka ? {} : { robots: { index: false } }),
  };
}

export default function RamadhanPage() {
  const musim = musimReservasi();
  const { hijriah, ramadhan } = musim ?? MUSIM[MUSIM.length - 1];
  const hariIni = tanggalWib();
  const ruang = rooms.filter((r) => r.enabled);

  return (
    <PageTransition>
      {/* Di layar tegak judulnya di langit dalam gerbang dan sisanya di bawah; di layar melebar
          semuanya di dinding kiri. */}
      <section className="layar-musim layar-musim-teks relative text-white">
        <Gerbang suasana="magrib" utama className="gerbang-layar" />
        <div className="mt-auto samping:absolute samping:inset-0 samping:mt-0 samping:flex samping:flex-col samping:justify-center samping:pl-[var(--kiri)] samping:lg:pb-[8%]">
          <h1 className={`${arefRuqaa.className} layar-musim-judul text-[#ffe3b3]`}>
            <span className="block">Buka bersama,</span>
            <span className="block">satu nampan</span>
          </h1>
          <div className="layar-musim-bawah px-5 pb-5 pt-2 text-center samping:p-0 samping:pt-4 samping:text-left samping:lg:pt-10">
            <p className="mx-auto max-w-[420px] text-balance text-[15px] leading-normal text-white/90 samping:mx-0 samping:text-wrap lg:text-base lg:leading-relaxed xl:text-lg">
              {musim
                ? `Mandhi dan kebuli hangat untuk keluarga, kantor, dan komunitas. Ramadhan ${hijriah} H ${ramadhan.ditetapkan ? "mulai" : "diperkirakan mulai"} ${tanggalPanjang(ramadhan.mulai)}${ramadhan.ditetapkan ? "" : ", menunggu sidang isbat"}.`
                : `Reservasi Ramadhan ${hijriah} H sudah ditutup. Menu dan ruangnya tetap bisa dipesan setiap hari.`}
            </p>
            {/* Di HP kedua tombol berhenti sebelum tombol WhatsApp melayang, yang sebaris dengannya. */}
            <div className="mt-4 flex gap-2 pr-16 *:flex-auto *:px-3 max-[379px]:*:text-sm min-[560px]:justify-center min-[560px]:gap-3 min-[560px]:pr-0 min-[560px]:*:flex-none min-[560px]:*:px-6 max-lg:samping:*:px-4 samping:justify-start samping:lg:mt-7 samping:lg:flex-wrap">
              <a href={musim ? "#reservasi" : "/venue"} className="btn btn-accent">
                {musim ? "Reservasi tempat" : "Lihat venue"} <ArrowRight width={18} height={18} className="max-[559px]:hidden max-lg:samping:hidden" />
              </a>
              <a href="#menu" className="btn border border-white/40 text-white hover:bg-white hover:text-ink">
                Lihat menu
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="menu" aria-labelledby="judul-menu" className="scroll-mt-[72px]">
        <h2 id="judul-menu" className="sr-only">
          Menu berbuka
        </h2>
        {menuRamadhan.map(({ langit, judul, teks, utama, items }) => {
          const gelap = langit !== "senja";
          return (
            <div key={judul} className={`langit-${langit} ${gelap ? "pt-40 text-white" : "pt-16 text-ink lg:pt-24"} pb-20 lg:pb-28`}>
              <div className="container-x">
                <h3 className={`${arefRuqaa.className} text-[44px] leading-none sm:text-[clamp(56px,6.4vw,92px)] ${gelap ? "text-[#ffe3b3]" : "text-brand-700"}`}>{judul}</h3>
                <p className={`mt-7 text-lg ${gelap ? "text-white/85" : "text-ink/85"}`}>{teks}</p>
                {utama && (
                  <div data-reveal className="mt-10">
                    <HidanganRamadhan {...items[0]} besar gelap={gelap} />
                  </div>
                )}
                <ul className={`mt-12 grid gap-x-10 gap-y-16 sm:grid-cols-2 ${utama ? "" : "lg:grid-cols-[1fr_1fr_0.75fr]"}`}>
                  {(utama ? items.slice(1) : items).map((h) => (
                    <li key={h.item.id} data-reveal className={h.foto ? "" : `border-t pt-6 lg:self-end ${gelap ? "border-white/30" : "border-ink/30"}`}>
                      <HidanganRamadhan {...h} gelap={gelap} />
                    </li>
                  ))}
                </ul>
                {langit === "malam" && (
                  <Link href="/menu" className="btn mt-14 border border-white/40 text-white hover:bg-white hover:text-ink">
                    Semua menu <ArrowRight width={18} height={18} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section id="venue" className="scroll-mt-[72px] bg-[#1c0816] pb-24 pt-10 text-white lg:pb-32">
        {/* Lengkung hang tag untuk .foto-kubah, dalam satuan kotak fotonya (4:5). */}
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <clipPath id="kubah" clipPathUnits="objectBoundingBox">
            <path d={KUBAH} />
          </clipPath>
        </svg>
        <div className="container-x">
          <h2 className={`${arefRuqaa.className} text-[44px] leading-[1.02] text-[#ffe3b3] sm:text-[clamp(56px,6.4vw,92px)]`}>Tempat berkumpul</h2>
          <p className="mt-7 max-w-[46ch] text-lg text-white/85">Mushola ada di dalam resto, dan anak-anak punya playground sendiri.</p>
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-3 lg:gap-x-14">
            {ruang.map((r) => (
              <li key={r.id} data-reveal>
                <Link href={`/venue#${r.id}`} className="group block">
                  <span className="relative block aspect-[4/5]">
                    <span className="foto-kubah absolute inset-[3%] block overflow-hidden">
                      <Image src={r.image} alt={r.name} fill sizes="(min-width: 640px) 60vw, 150vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    </span>
                    <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke="#d9973a" strokeWidth="2">
                      <path d={KUBAH} vectorEffect="non-scaling-stroke" />
                    </svg>
                  </span>
                  <span className="mt-6 block text-2xl font-semibold underline-offset-4 group-hover:underline">{r.name}</span>
                  <span className="mt-1 flex items-center gap-2 text-[15px] text-white/85">
                    <Users width={18} height={18} className="shrink-0 text-accent" /> Kapasitas: {r.capacity}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {musim && (
        <section id="reservasi" className="scroll-mt-[72px] bg-kraft">
          <div className="container-x section">
            <h2 id="judul-reservasi" className={`${arefRuqaa.className} text-[44px] leading-none text-brand-700 sm:text-[clamp(56px,6.4vw,92px)]`}>
              Paket reservasi
            </h2>
            <p className="mt-7 max-w-xl text-lg text-ink-soft">Pilih paket dan tanggalnya, lalu kirim ke admin lewat WhatsApp.</p>
            <div className="mt-10">
              <ReservasiRamadhan hijriah={hijriah} tanggalMin={hariIni > ramadhan.mulai ? hariIni : ramadhan.mulai} tanggalMax={ramadhan.selesai} />
            </div>
            <p className="mt-12 text-[15px] text-ink-soft">
              Panitia rombongan?{" "}
              <a
                href={waLink(`Halo Nawwaf & Friends, saya panitia buka bersama Ramadhan ${hijriah} H dan mau tanya paket rombongan.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand underline underline-offset-4"
              >
                <Whatsapp width={16} height={16} className="mr-1 inline" />
                Tanya admin langsung
              </a>
            </p>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
