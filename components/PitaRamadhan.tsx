import Link from "next/link";
import { tanggalPanjang, type Musim } from "@/lib/musim";
import { arefRuqaa } from "./fontMusim";
import Gerbang from "./Gerbang";
import { ArrowRight } from "./Icons";

// Ajakan ke /ramadhan di beranda dan /hubungi, tampil selama masa promosinya (lib/musim.ts).
export default function PitaRamadhan({ musim: { hijriah, ramadhan }, className = "" }: { musim: Musim; className?: string }) {
  return (
    <Link href="/ramadhan" className={`group relative block overflow-hidden rounded-[28px] text-left text-white ${className}`}>
      <Gerbang suasana="magrib" selaluLebar className="gerbang-pita" />
      <span className="absolute inset-y-0 left-0 flex w-[46%] flex-col justify-center pl-5 sm:w-[60%] sm:pl-9">
        <span className={`${arefRuqaa.className} block text-[26px] leading-[1.05] text-[#ffe3b3] sm:text-[40px]`}>
          Ramadhan <span className="whitespace-nowrap">{hijriah} H</span>
        </span>
        <span className="mt-4 hidden text-base text-white/90 sm:block">
          Reservasi buka bersama sampai {tanggalPanjang(ramadhan.selesai, { day: "numeric", month: "long" })}.
        </span>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 group-hover:underline sm:text-base">
          Lihat paket <ArrowRight width={16} height={16} className="shrink-0" />
        </span>
      </span>
    </Link>
  );
}
