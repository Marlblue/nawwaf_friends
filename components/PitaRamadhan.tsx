import Link from "next/link";
import { tanggalPanjang, type Musim } from "@/lib/musim";
import { arefRuqaa } from "./fontMusim";
import Gerbang from "./Gerbang";
import { ArrowRight } from "./Icons";

// Ajakan ke /ramadhan di /hubungi, tampil selama masa promosinya (lib/musim.ts). Di beranda
// ajakannya jadi slide hero (SlideRamadhan.tsx). Ukurannya mengikuti lebar pita (@container),
// bukan layar, karena kolom /hubungi tetap sempit di desktop. Batas 35rem harus sama dengan
// aturan .gerbang-pita di globals.css.
export default function PitaRamadhan({ musim: { hijriah, ramadhan } }: { musim: Musim }) {
  return (
    <Link href="/ramadhan" className="group @container relative block overflow-hidden rounded-[28px] text-left text-white">
      <Gerbang suasana="magrib" selaluLebar className="gerbang-pita" />
      <span className="absolute inset-y-0 left-0 flex w-[46%] flex-col justify-center pb-5 pl-5 @min-[350px]:pb-0 @min-[35rem]:w-[60%] @min-[35rem]:pl-9">
        <span className={`${arefRuqaa.className} block text-[clamp(20px,8.57cqw-4px,26px)] leading-[1.05] text-[#ffe3b3] @min-[35rem]:text-[36px]`}>
          Ramadhan <span className="block whitespace-nowrap">{hijriah} H</span>
        </span>
        <span className="mt-3 hidden max-w-[210px] text-base text-white/90 @min-[35rem]:block">
          Reservasi buka bersama sampai {tanggalPanjang(ramadhan.selesai, { day: "numeric", month: "long" })}.
        </span>
        {/* Di pita sempit tetap teks: tombolnya akan menutupi lentera di kaki gerbang. */}
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 group-hover:underline @min-[35rem]:hidden">
          Lihat paket <ArrowRight width={16} height={16} className="shrink-0" />
        </span>
        <span className="btn btn-accent mt-4 hidden self-start group-hover:bg-accent-600 @min-[35rem]:inline-flex">
          Lihat paket <ArrowRight width={18} height={18} className="shrink-0" />
        </span>
      </span>
    </Link>
  );
}
