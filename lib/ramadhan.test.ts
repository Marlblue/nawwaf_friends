import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findOption } from "./menu";
import { hargaPaket, isiPaket, paketReservasi, pesanReservasi } from "./ramadhan";

const paket = (id: string) => paketReservasi.find((p) => p.id === id)!;

describe("paket reservasi", () => {
  it("harganya jumlah harga katalog, dan kosong untuk paket yang disusun admin", () => {
    const harga = (id: string) => findOption(id)!.option.price;
    assert.equal(hargaPaket(paket("private-room")), harga("mix-full-tea") * 2 + harga("sambosa-ayam") * 4);
    assert.equal(hargaPaket(paket("outdoor")), null);
  });

  it("semua isi ada di katalog, dan yang tanpa isi punya keterangan", () => {
    for (const p of paketReservasi) {
      assert.doesNotThrow(() => isiPaket(p));
      assert.ok(p.isi.length > 0 || p.keterangan, p.id);
      assert.ok(p.tamu.min <= p.tamu.awal && p.tamu.awal <= p.tamu.max, p.id);
    }
  });
});

describe("pesanReservasi", () => {
  it("memuat paket, harga, dan tanggal lengkap dengan harinya", () => {
    const pesan = pesanReservasi(paket("meja-keluarga"), 1448, { tanggal: "2027-02-20", orang: "6", nama: "Tes", catatan: "" });
    assert.match(pesan, /^\*Reservasi Ramadhan 1448 H\*/);
    assert.match(pesan, /\*Tanggal:\* Sabtu, 20 Februari 2027/);
    assert.match(pesan, /\*Harga menu paket:\* Rp425\.000/);
    assert.doesNotMatch(pesan, /Catatan/);
  });

  it("tidak menulis harga untuk paket yang disusun admin", () => {
    const pesan = pesanReservasi(paket("outdoor"), 1448, { tanggal: "2027-02-20", orang: "80", nama: "Tes", catatan: "Ada lansia" });
    assert.doesNotMatch(pesan, /Harga/);
    assert.match(pesan, /\*Catatan:\* Ada lansia/);
  });
});
