import Link from "next/link";
import { tanggalPanjang, type Musim } from "@/lib/musim";
import { arefRuqaa } from "./fontMusim";
import Gerbang from "./Gerbang";
import { ArrowRight } from "./Icons";

// Slide pertama hero beranda selama masa promosi Ramadhan (lib/musim.ts). Dulu berupa pita di
// bawah hero, tapi dua kotak gelap bertumpuk yang sama-sama berisi nampan saling berebut
// perhatian. Judulnya h2: h1 beranda tetap judul pesan antar di slide berikutnya.
//
// Susunannya menurut lebar kotak hero (.hero-musim di globals.css). Di bawah 900px teks berdiri
// di atas gerbang, karena gerbang setinggi kotak tidak menyisakan dinding untuk teks.
export default function SlideRamadhan({ musim: { hijriah, ramadhan } }: { musim: Musim }) {
  return (
    <>
      <div className="hero-musim-teks">
        <h2 className={`${arefRuqaa.className} text-[clamp(25px,9.1cqw,56px)] leading-none text-[#ffe3b3] @min-[900px]:text-[clamp(52px,9.5cqw-33px,92px)]`}>
          Ramadhan <span className="whitespace-nowrap @min-[900px]:block">{hijriah} H</span>
        </h2>
        <p className="mt-3 text-[clamp(13px,4cqw,18px)] leading-normal text-balance text-white/90 @min-[900px]:mt-5 @min-[900px]:max-w-[250px] @min-[1200px]:max-w-none @min-[1200px]:text-xl">
          Reservasi buka bersama sampai {tanggalPanjang(ramadhan.selesai, { day: "numeric", month: "long" })}.
        </p>
        <Link href="/ramadhan" className="btn btn-accent mt-4 @min-[900px]:mt-8">
          Lihat paket <ArrowRight width={18} height={18} className="shrink-0" />
        </Link>
      </div>
      <Gerbang suasana="magrib" selaluLebar utama className="gerbang-slide" />
    </>
  );
}
