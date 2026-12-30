"use client";

import { useState } from "react";
import { hargaPaket, isiPaket, paketReservasi, pesanReservasi } from "@/lib/ramadhan";
import { rupiah, waLink } from "@/lib/site";
import { arefRuqaa } from "./fontMusim";
import TextField from "./forms/TextField";
import { Check, Whatsapp } from "./Icons";
import Image from "./SiteImage";

type Props = { hijriah: number; tanggalMin: string; tanggalMax: string };

// Pilih paket lalu isi tanggal; hasilnya pesan WhatsApp ke admin, tidak disimpan di server.
export default function ReservasiRamadhan({ hijriah, tanggalMin, tanggalMax }: Props) {
  const [paketId, setPaketId] = useState(paketReservasi[0].id);
  // null = belum diketik, jadi masih mengikuti anjuran paket yang dipilih.
  const [orang, setOrang] = useState<string | null>(null);
  const [tautan, setTautan] = useState("");
  const paket = paketReservasi.find((p) => p.id === paketId)!;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const isi = (nama: string) => String(data.get(nama) ?? "").trim();
    const url = waLink(pesanReservasi(paket, hijriah, { tanggal: isi("tanggal"), orang: isi("orang"), nama: isi("nama"), catatan: isi("catatan") }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTautan(url);
  };

  return (
    <form onSubmit={onSubmit} onChange={() => setTautan("")} aria-labelledby="judul-reservasi">
      <fieldset className="min-w-0">
        <legend className="sr-only">Pilih paket</legend>
        {/* Di HP kartunya jadi baris berfoto kecil: empat kartu besar bertumpuk mendorong formnya
            terlalu jauh ke bawah, dan pilihannya tidak bisa dibandingkan sekali lihat. */}
        <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {paketReservasi.map((p) => {
            const harga = hargaPaket(p);
            const nampan = p.foto.startsWith("/images/menu/");
            return (
              <label
                key={p.id}
                className="group relative flex overflow-hidden rounded-[24px] bg-white text-ink transition-colors duration-300 has-checked:bg-brand-700 has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand sm:flex-col sm:rounded-[28px]"
              >
                {/* Radionya menutupi seluruh kartu, bukan sr-only: kotak 1px di pojok tidak bisa
                    diklik alat bantu maupun Playwright karena tertutup elemen lain. */}
                <input type="radio" name="paket" value={p.id} checked={p.id === paketId} onChange={() => setPaketId(p.id)} className="absolute inset-0 z-10 size-full cursor-pointer appearance-none outline-none" />
                {/* Foto nampan berlatar transparan, jadi diberi latar magrib seperti di hero. */}
                <span className={`relative block min-h-28 w-26 shrink-0 overflow-hidden min-[380px]:w-28 sm:aspect-[4/3] sm:min-h-0 sm:w-full ${nampan ? "bg-[radial-gradient(circle_at_50%_60%,#f7a640,#c94a2c_45%,#6b1730)]" : ""}`}>
                  <Image
                    src={p.foto}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 420px, (min-width: 640px) 60vw, 240px"
                    className={`transition duration-700 group-hover:scale-105 ${nampan ? "object-contain p-2 sm:p-3" : "object-cover"}`}
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3 min-[380px]:px-4 sm:justify-start sm:p-5">
                  <span className="flex items-start justify-between gap-1.5">
                    <span className="text-base font-semibold leading-snug sm:text-xl">{p.nama}</span>
                    <span
                      aria-hidden="true"
                      className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-brand/60 text-transparent transition-colors group-has-checked:border-accent group-has-checked:bg-accent group-has-checked:text-ink sm:size-7"
                    >
                      <Check width={14} height={14} strokeWidth={3} />
                    </span>
                  </span>
                  <span className="mt-1 text-pretty text-sm leading-snug text-ink-soft group-has-checked:text-white/85">{p.tempat}</span>
                  <span className="mt-1.5 font-semibold tabular-nums text-brand group-has-checked:text-accent sm:mt-auto sm:pt-4 sm:text-lg">
                    {harga === null ? "Harga dari admin" : rupiah(harga)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 overflow-hidden rounded-[28px] bg-white lg:grid lg:grid-cols-[1fr_1.5fr] lg:rounded-[32px]">
        {/* Total harga dan tempatnya sudah ada di kartu terpilih, jadi di sini cuma rinciannya. */}
        <div className="flex flex-col justify-center bg-brand-700 p-5 text-white min-[380px]:p-6 sm:p-10">
          <p className={`${arefRuqaa.className} text-[34px] leading-[1.1] text-[#ffe3b3] sm:text-[42px]`}>{paket.nama}</p>
          {paket.isi.length > 0 && (
            <ul className="mt-5 divide-y divide-white/20 border-y border-white/20">
              {isiPaket(paket).map((i) => (
                <li key={i.nama} className="flex gap-3 py-3.5 leading-snug">
                  <span className="w-6 shrink-0 font-semibold tabular-nums text-accent">{i.jumlah}x</span>
                  <span className="min-w-0 flex-1">{i.nama}</span>
                  <span className="shrink-0 tabular-nums">{rupiah(i.harga)}</span>
                </li>
              ))}
            </ul>
          )}
          {paket.keterangan && <p className="mt-5 text-pretty text-lg leading-relaxed text-white/90">{paket.keterangan}</p>}
          {paket.isi.length > 0 && (
            <p className="mt-5 text-sm leading-relaxed text-white/85">
              {paket.catatan && `${paket.catatan} `}Harga mengikuti katalog menu. Isi paket bisa ditambah atau diganti lewat admin.
            </p>
          )}
        </div>

        <div className="p-5 min-[380px]:p-6 sm:p-10">
          <div className="grid gap-5 min-[400px]:grid-cols-2 xl:grid-cols-[1fr_0.8fr_1.2fr]">
            <TextField id="rsv-tanggal" name="tanggal" label="Tanggal berbuka" type="date" min={tanggalMin} max={tanggalMax} />
            <div>
              <TextField
                id="rsv-orang"
                name="orang"
                label="Jumlah orang"
                type="number"
                inputMode="numeric"
                min={paket.tamu.min}
                max={paket.tamu.max}
                value={orang ?? String(paket.tamu.awal)}
                onChange={(e) => setOrang(e.target.value)}
                aria-describedby="rsv-batas"
              />
              <p id="rsv-batas" className="mt-2 text-sm text-ink-soft">
                {paket.tamu.min} sampai {paket.tamu.max.toLocaleString("id-ID")} orang
              </p>
            </div>
            <TextField id="rsv-nama" name="nama" label="Nama pemesan" autoComplete="name" minLength={3} maxLength={60} className="min-[400px]:col-span-2 xl:col-span-1" />
          </div>
          <TextField textarea optional id="rsv-catatan" name="catatan" label="Catatan" rows={2} maxLength={300} placeholder="Kursi bayi, pantangan makanan, jam datang" className="mt-5 [&_textarea]:placeholder:text-muted" />
          <div className="mt-6 grid gap-4 xl:grid-cols-[auto_1fr] xl:items-center xl:gap-6">
            <button type="submit" className="btn btn-primary w-full max-[379px]:px-4 max-[379px]:text-sm">
              <Whatsapp width={18} height={18} /> Kirim reservasi via WhatsApp
            </button>
            <p role="status" className="text-sm leading-relaxed text-ink-soft">
              {tautan ? (
                <>
                  <Check width={16} height={16} className="mr-1 inline text-brand" />
                  WhatsApp dibuka. Kirim pesannya supaya admin bisa mengecek tempat.{" "}
                  <a href={tautan} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                    Buka lagi
                  </a>
                </>
              ) : (
                "Tempat baru terkunci setelah admin mengonfirmasi."
              )}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
