import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatRupiah,
  formatDate,
  slugify,
  getErrorMessage,
} from "../src/lib/format.ts";

describe("formatRupiah", () => {
  it("memformat ribuan dengan titik pemisah id-ID", () => {
    assert.match(formatRupiah(1000), /^Rp\s*1\.000$/);
  });

  it("memformat nol tanpa desimal", () => {
    assert.match(formatRupiah(0), /^Rp\s*0$/);
  });

  it("memformat jutaan", () => {
    assert.match(formatRupiah(1500000), /^Rp\s*1\.500\.000$/);
  });
});

describe("formatDate", () => {
  it("memformat tanggal dalam zona Asia/Jakarta", () => {
    assert.equal(formatDate("2026-01-15"), "15 Januari 2026");
  });

  it("menerima objek Date", () => {
    assert.equal(
      formatDate(new Date("2026-06-02T10:00:00+07:00")),
      "2 Juni 2026"
    );
  });

  it("mengunci zona Asia/Jakarta di sekitar tengah malam UTC", () => {
    // 22:30 UTC pada 15 Januari adalah 05:30 pada 16 Januari di Jakarta.
    // Tanpa timeZone Asia/Jakarta hasilnya tetap 15 Januari.
    assert.equal(formatDate("2026-01-15T22:30:00Z"), "16 Januari 2026");
  });
});

describe("slugify", () => {
  it("mengubah spasi menjadi tanda hubung", () => {
    assert.equal(slugify("Buku Tulis Campus"), "buku-tulis-campus");
  });

  it("menghapus karakter selain kata, spasi, dan tanda hubung", () => {
    assert.equal(slugify("Pulpen (Hitam) 0.5mm!"), "pulpen-hitam-05mm");
  });

  it("memangkas dan meruntuhkan pemisah ganda", () => {
    assert.equal(slugify("  Penghapus   Karet__Ganda  "), "penghapus-karet-ganda");
  });

  it("mengembalikan string kosong untuk masukan kosong", () => {
    assert.equal(slugify("   "), "");
  });
});

describe("getErrorMessage", () => {
  it("mengambil pesan dari Error", () => {
    assert.equal(getErrorMessage(new Error("gagal"), "fallback"), "gagal");
  });

  it("mengambil pesan dari objek bermessage", () => {
    assert.equal(getErrorMessage({ message: "objek" }, "fallback"), "objek");
  });

  it("jatuh ke fallback untuk nilai lain", () => {
    assert.equal(getErrorMessage("teks", "fallback"), "fallback");
    assert.equal(getErrorMessage(null, "fallback"), "fallback");
    assert.equal(getErrorMessage(new Error(""), "fallback"), "fallback");
  });
});
