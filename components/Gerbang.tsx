import { getImageProps } from "next/image";
import Image from "@/components/SiteImage";

type Props = {
  /** pagi = Lebaran, pintunya terbuka. magrib = Ramadhan, nampan jadi matahari yang terbenam. */
  suasana: "pagi" | "magrib";
  /** Pakai gerbang lebar di semua layar, untuk bidang yang pendek. */
  selaluLebar?: boolean;
  /** Gambar layar pertama: dimuat dengan prioritas. */
  utama?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const LEBAR_KE_ATAS = "(min-width: 560px)";

/**
 * Gerbang berkubah, bentuknya dari jendela di hang tag dan kartu ucapan Gift Set. Lapisannya
 * dari belakang: langit (CSS), nampan, pelataran, daun pintu, lalu dinding yang bolong tepat
 * di lengkungnya. Dinding, pintu, dan pelataran hasil render scripts/gerbang-render.py.
 *
 * Semua ukuran kelipatan --h (tinggi gerbang), jadi susunannya tetap pas di semua layar.
 * `children` ditaruh di dalam lengkung. Hiasannya disembunyikan dari pembaca layar.
 */
export default function Gerbang({ suasana, selaluLebar = false, utama = false, className = "", children }: Props) {
  const pagi = suasana === "pagi";
  const opsi = { alt: "", loading: utama ? ("eager" as const) : ("lazy" as const) };
  const dinding = (bentuk: "lebar" | "sempit") =>
    getImageProps({
      ...opsi,
      src: `/musim/gerbang-${bentuk}-${suasana}.webp`,
      width: bentuk === "sempit" ? 1040 : pagi ? 2520 : 2688,
      height: bentuk === "sempit" ? 1300 : 960,
      sizes: bentuk === "sempit" ? "500px" : selaluLebar ? "1100px" : "2000px",
    }).props;
  const daun = (bentuk: "lebar" | "sempit") =>
    getImageProps({ ...opsi, src: `/musim/daun-${bentuk}.webp`, width: bentuk === "lebar" ? 511 : 296, height: 1000, sizes: bentuk === "lebar" ? "300px" : "150px" }).props;
  const kecil = selaluLebar ? "lebar" : "sempit";

  return (
    <div className={`gerbang gerbang-${suasana} ${selaluLebar ? "gerbang-selalu-lebar" : ""} ${className}`}>
      <div className="gerbang-panggung">
        <div aria-hidden="true" className="gerbang-bukaan gerbang-langit">
          {!pagi && (
            <>
              <svg viewBox="0 0 100 100" className="gerbang-sabit" fill="currentColor">
                <path d="M62 8A44 44 0 1 0 92 68 36 36 0 1 1 62 8Z" />
              </svg>
              <span className="gerbang-matahari">
                <Image src="/images/menu/mix-full.webp" alt="" fill sizes="400px" loading={opsi.loading} />
              </span>
            </>
          )}
          <span className="gerbang-pelataran">
            <Image src={`/musim/pelataran-${suasana}.webp`} alt="" fill sizes="600px" loading={opsi.loading} className="object-cover object-bottom" />
          </span>
          {pagi &&
            (["kiri", "kanan"] as const).map((sisi) => (
              <picture key={sisi} className={`gerbang-daun gerbang-daun-${sisi}`}>
                {!selaluLebar && <source media={LEBAR_KE_ATAS} srcSet={daun("lebar").srcSet} sizes={daun("lebar").sizes} />}
                <img {...daun(kecil)} alt="" />
              </picture>
            ))}
        </div>
        <picture className="gerbang-dinding">
          {!selaluLebar && <source media={LEBAR_KE_ATAS} srcSet={dinding("lebar").srcSet} sizes={dinding("lebar").sizes} />}
          <img {...dinding(kecil)} alt="" fetchPriority={utama ? "high" : undefined} />
        </picture>
        {children && <div className="gerbang-bukaan gerbang-isi">{children}</div>}
      </div>
    </div>
  );
}
