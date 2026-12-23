import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MUSIM, kabarLibur, musimAktif, musimReservasi, tanggalPanjang } from "./musim";

// Env dilewati dengan "" supaya TEMA_MUSIM di laptop tidak ikut menentukan hasilnya.
const tema = (iso: string, paksa = "") => musimAktif(new Date(iso), paksa)?.tema ?? null;

describe("musimAktif", () => {
  it("berganti tepat tengah malam WIB, bukan UTC", () => {
    assert.equal(tema("2027-01-07T16:59:59Z"), null);
    assert.equal(tema("2027-01-07T17:00:00Z"), "ramadhan");
    assert.equal(tema("2027-03-08T16:59:59Z"), "ramadhan");
    assert.equal(tema("2027-03-08T17:00:00Z"), "lebaran");
    assert.equal(tema("2027-03-21T16:59:59Z"), "lebaran");
    assert.equal(tema("2027-03-21T17:00:00Z"), null);
  });

  it("bisa dinyalakan dan dipadamkan paksa, nilai lain diabaikan", () => {
    assert.equal(tema("2026-12-23T05:00:00Z", "lebaran"), "lebaran");
    assert.equal(tema("2026-12-23T05:00:00Z", "ramadhan"), "ramadhan");
    assert.equal(tema("2027-03-10T05:00:00Z", "mati"), null);
    assert.equal(tema("2026-12-23T05:00:00Z", "nyala"), null);
  });

  it("tanggal yang terpasang berurutan", () => {
    MUSIM.forEach(({ ramadhan: r, lebaran: l }, i) => {
      assert.ok(r.promosiMulai <= r.mulai && r.mulai < r.selesai && r.selesai <= l.selesai && l.mulai <= l.selesai);
      if (l.libur) assert.ok(l.libur.mulai <= l.libur.selesai && l.libur.selesai < l.libur.bukaLagi);
      if (i > 0) assert.ok(MUSIM[i - 1].lebaran.selesai < r.promosiMulai);
    });
  });
});

describe("musimReservasi", () => {
  it("terbuka sampai hari terakhir Ramadhan, lalu tutup", () => {
    assert.equal(musimReservasi(new Date("2026-12-23T05:00:00Z"))?.hijriah, 1448);
    assert.equal(musimReservasi(new Date("2027-03-09T16:59:59Z"))?.hijriah, 1448);
    const terakhir = MUSIM[MUSIM.length - 1].ramadhan.selesai;
    assert.equal(musimReservasi(new Date(`${terakhir}T17:00:00Z`)), null);
  });
});

describe("kabarLibur", () => {
  const dengan = (libur?: { mulai: string; selesai: string; bukaLagi: string }) => ({ ...MUSIM[0], lebaran: { ...MUSIM[0].lebaran, libur } });

  it("diam selama belum diisi, dan hilang di hari buka lagi", () => {
    const m = dengan({ mulai: "2027-03-09", selesai: "2027-03-12", bukaLagi: "2027-03-13" });
    assert.equal(kabarLibur(dengan(), new Date("2027-03-09T05:00:00Z")), null);
    assert.equal(kabarLibur(m, new Date("2027-03-12T16:59:59Z")), "Resto libur 9 Maret sampai 12 Maret, buka lagi 13 Maret.");
    assert.equal(kabarLibur(m, new Date("2027-03-12T17:00:00Z")), null);
  });
});

it("tanggalPanjang tidak bergeser hari", () => {
  assert.equal(tanggalPanjang("2027-02-08"), "8 Februari 2027");
});
