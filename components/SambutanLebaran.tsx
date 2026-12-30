import { kabarLibur, type Musim } from "@/lib/musim";
import { site } from "@/lib/site";
import { arefRuqaa } from "./fontMusim";
import Gerbang from "./Gerbang";
import { Check } from "./Icons";
import Image from "./SiteImage";

/**
 * Layar pembuka beranda selama masa Lebaran (lib/musim.ts): pintu resto dibuka, ucapannya di
 * baliknya. Sengaja tanpa tombol jualan; Hero di bawahnya tidak berubah.
 */
export function SambutanLebaran({ musim }: { musim: Musim }) {
  const libur = kabarLibur(musim);
  return (
    <section aria-label="Ucapan Idulfitri" className={`layar-musim ${libur ? "layar-musim-libur" : ""}`}>
      <Gerbang suasana="pagi" utama className="gerbang-layar">
        <div className="gerbang-ucapan">
          <p className={`${arefRuqaa.className} gerbang-judul`}>
            <span className="block">Selamat</span>
            <span className="block">Hari Raya</span>
            <span className="block">Idulfitri</span>
          </p>
          <p className="gerbang-teks">
            1 Syawal {musim.hijriah} H. Mohon maaf lahir dan batin dari keluarga besar {site.name}.
          </p>
        </div>
      </Gerbang>
      {libur && <p className="bg-brand px-5 py-4 text-center text-[15px] font-medium text-white">{libur}</p>}
    </section>
  );
}

/** Kepala halaman /hubungi selama Lebaran: profil resto berdiri di dalam gerbang yang terbuka. */
export function ProfilLebaran({ musim }: { musim: Musim }) {
  const libur = kabarLibur(musim);
  return (
    <header className="sm:px-5">
      <div className="mx-auto max-w-xl overflow-hidden sm:mt-8 sm:rounded-[32px]">
        <Gerbang suasana="pagi" selaluLebar utama className="gerbang-profil">
          <div className="gerbang-ucapan">
            <Image src="/images/logo.webp" alt="" width={64} height={64} preload className="mb-2 size-14 rounded-full bg-white object-cover shadow-[0_8px_20px_-8px_rgb(42_16_19/0.5)]" />
            <h1 className="flex items-center gap-1.5 text-base font-semibold text-ink">
              {site.name}
              <span title="Terverifikasi" className="grid size-4 place-items-center rounded-full bg-brand text-white">
                <Check width={10} height={10} strokeWidth={3.5} />
                <span className="sr-only">Terverifikasi</span>
              </span>
            </h1>
            <p className={`${arefRuqaa.className} gerbang-judul`}>
              <span className="block">Selamat Hari</span>
              <span className="block">Raya Idulfitri</span>
            </p>
            <p className="gerbang-teks">Mohon maaf lahir dan batin</p>
          </div>
        </Gerbang>
        {libur && <p className="bg-brand px-5 py-3 text-center text-sm font-medium text-white">{libur}</p>}
      </div>
    </header>
  );
}
