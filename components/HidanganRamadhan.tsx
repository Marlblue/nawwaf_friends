"use client";

import { useState } from "react";
import Image from "@/components/SiteImage";
import type { MenuItem } from "@/lib/menu";
import { rupiah } from "@/lib/site";
import { useCart } from "./CartProvider";
import { Check, Plus } from "./Icons";

type Props = { item: MenuItem; foto: boolean; besar?: boolean; gelap: boolean };

// Hidangan di /ramadhan: foto potongannya diletakkan langsung di atas warna langit, tanpa kartu.
// Isi dan keranjangnya sama dengan baris di /menu (MenuItemRow).
export default function HidanganRamadhan({ item, foto, besar = false, gelap }: Props) {
  const { add } = useCart();
  const [optionId, setOptionId] = useState(item.options[0].id);
  const [added, setAdded] = useState(false);
  const option = item.options.find((o) => o.id === optionId)!;
  const garis = gelap ? "border-white/35" : "border-ink/35";

  return (
    <article className={besar ? "grid items-center gap-x-10 gap-y-6 md:grid-cols-[1.25fr_1fr]" : "flex h-full flex-col"}>
      {foto && item.image && (
        <div className={`relative w-full ${besar ? "mx-auto aspect-square max-w-[620px]" : "aspect-[4/3]"}`}>
          <Image
            src={item.image}
            alt=""
            fill
            sizes={besar ? "(min-width: 768px) 55vw, 90vw" : "(min-width: 1024px) 30vw, 90vw"}
            className={`object-contain ${besar ? "" : "object-bottom"} drop-shadow-[0_22px_22px_rgb(30_6_10/0.35)]`}
          />
        </div>
      )}
      <div className={besar ? "" : `flex flex-1 flex-col ${foto ? "pt-6" : ""}`}>
        <h4 className={`font-semibold leading-snug text-balance ${besar ? "text-2xl sm:text-[32px]" : "text-xl"}`}>{item.name}</h4>
        {item.description && <p className={`mt-1.5 max-w-[42ch] text-[15px] leading-relaxed ${gelap ? "text-white/85" : "text-ink/85"}`}>{item.description}</p>}
        {item.options.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={`Pilihan ${item.name}`}>
            {item.options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={o.id === optionId}
                onClick={() => setOptionId(o.id)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  o.id === optionId ? (gelap ? "border-white bg-white text-ink" : "border-ink bg-ink text-white") : `${garis} ${gelap ? "hover:border-white" : "hover:border-ink"}`
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
        <div className={`flex items-center gap-5 pt-5 ${besar ? "" : "mt-auto"}`}>
          <button
            type="button"
            onClick={() => {
              add(option.id);
              setAdded(true);
              setTimeout(() => setAdded(false), 1200);
            }}
            aria-label={`Tambah ${item.name}${item.options.length > 1 ? ` ${option.label}` : ""} ke keranjang`}
            className={`btn ${gelap ? "btn-accent" : "btn-dark"}`}
          >
            {added ? <Check width={18} height={18} /> : <Plus width={18} height={18} />}
            {added ? "Ditambahkan" : "Tambah"}
          </button>
          <span className={`font-semibold tabular-nums ${besar ? "text-2xl" : "text-lg"}`}>{rupiah(option.price)}</span>
        </div>
      </div>
    </article>
  );
}
