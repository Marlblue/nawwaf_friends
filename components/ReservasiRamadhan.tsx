"use client";

import { useState } from "react";
import { hargaPaket, isiPaket, paketReservasi, pesanReservasi } from "@/lib/ramadhan";
import { rupiah, waLink } from "@/lib/site";
import TextField from "./forms/TextField";
import { Check, Whatsapp } from "./Icons";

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
    <form onSubmit={onSubmit} onChange={() => setTautan("")} aria-labelledby="judul-reservasi" className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
      <fieldset className="min-w-0">
        <legend className="text-lg font-semibold">Pilih paket</legend>
        <div className="mt-4 divide-y divide-brand/15 overflow-hidden rounded-[28px] border border-brand/20 bg-white">
          {paketReservasi.map((p) => {
            const harga = hargaPaket(p);
            return (
              <label
                key={p.id}
                className="group flex cursor-pointer gap-4 p-5 transition-colors hover:bg-sand has-checked:bg-kraft has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-brand sm:p-6"
              >
                <input type="radio" name="paket" value={p.id} checked={p.id === paketId} onChange={() => setPaketId(p.id)} className="mt-1 size-5 shrink-0 accent-brand outline-none" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-col justify-between gap-x-4 sm:flex-row sm:items-baseline">
                    <span className="text-lg font-semibold leading-snug">{p.nama}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-brand">{harga === null ? "Harga dari admin" : rupiah(harga)}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-soft">{p.tempat}</span>
                  {p.isi.length > 0 && (
                    <span className="mt-3 block space-y-1 text-[15px] leading-snug">
                      {isiPaket(p).map((i) => (
                        <span key={i.nama} className="flex gap-2">
                          <span className="w-6 shrink-0 tabular-nums text-brand">{i.jumlah}x</span> {i.nama}
                        </span>
                      ))}
                    </span>
                  )}
                  {(p.keterangan ?? p.catatan) && <span className="mt-2 block text-sm leading-relaxed text-ink-soft">{p.keterangan ?? p.catatan}</span>}
                </span>
              </label>
            );
          })}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">Harga mengikuti katalog menu. Isi paket bisa ditambah atau diganti lewat admin.</p>
      </fieldset>

      <div className="space-y-5 self-start lg:sticky lg:top-28">
        <div className="grid grid-cols-1 gap-5 min-[400px]:grid-cols-2">
          <TextField id="rsv-tanggal" name="tanggal" label="Tanggal berbuka" type="date" min={tanggalMin} max={tanggalMax} />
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
        </div>
        <p id="rsv-batas" className="!mt-2 text-sm text-ink-soft">
          {paket.nama}: {paket.tamu.min} sampai {paket.tamu.max.toLocaleString("id-ID")} orang.
        </p>
        <TextField id="rsv-nama" name="nama" label="Nama pemesan" autoComplete="name" minLength={3} maxLength={60} />
        <TextField textarea optional id="rsv-catatan" name="catatan" label="Catatan" rows={3} maxLength={300} placeholder="Kursi bayi, pantangan makanan, jam datang" />
        <button type="submit" className="btn btn-primary w-full">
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
    </form>
  );
}
