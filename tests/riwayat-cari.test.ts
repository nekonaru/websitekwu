import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  bacaRiwayatCari,
  simpanKataCari,
  hapusKataCari,
  bersihkanRiwayatCari,
} from "../src/lib/riwayat-cari.ts";

// Stub window + localStorage berbasis Map agar seluruh cabang fungsi
// (baca, filter, dedupe, batas 8, hapus, bersihkan) benar-benar teruji,
// bukan hanya jalur tanpa DOM.
function buatPenyimpananStub() {
  const data = new Map<string, string>();
  return {
    getItem: (kunci: string) => data.get(kunci) ?? null,
    setItem: (kunci: string, nilai: string) => void data.set(kunci, nilai),
    removeItem: (kunci: string) => void data.delete(kunci),
  };
}

const globalStub = globalThis as unknown as Record<string, unknown>;
let penyimpanan: ReturnType<typeof buatPenyimpananStub>;

beforeEach(() => {
  penyimpanan = buatPenyimpananStub();
  globalStub.window = { localStorage: penyimpanan };
  globalStub.localStorage = penyimpanan;
});

afterEach(() => {
  delete globalStub.window;
  delete globalStub.localStorage;
});

describe("riwayat cari (dengan localStorage stub)", () => {
  it("membaca sebagai daftar kosong saat belum ada data", () => {
    assert.deepEqual(bacaRiwayatCari(), []);
  });

  it("menyimpan kata terdepan dan sudah dipangkas", () => {
    simpanKataCari("penghapus");
    assert.deepEqual(simpanKataCari("  pulpen  "), ["pulpen", "penghapus"]);
    assert.deepEqual(bacaRiwayatCari(), ["pulpen", "penghapus"]);
  });

  it("mengabaikan kata kosong tanpa mengubah daftar", () => {
    simpanKataCari("pulpen");
    assert.deepEqual(simpanKataCari("   "), ["pulpen"]);
  });

  it("menghapus duplikat lama tanpa memedulikan huruf besar/kecil", () => {
    simpanKataCari("Pulpen");
    assert.deepEqual(simpanKataCari("PULPEN"), ["PULPEN"]);
  });

  it("membatasi daftar sampai 8 kata, terbaru di depan", () => {
    for (const kata of ["satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"]) {
      simpanKataCari(kata);
    }
    assert.deepEqual(bacaRiwayatCari(), [
      "sembilan",
      "delapan",
      "tujuh",
      "enam",
      "lima",
      "empat",
      "tiga",
      "dua",
    ]);
  });

  it("membuang entri bukan string dan string kosong dari data tersimpan", () => {
    penyimpanan.setItem(
      "kwu_riwayat_cari_v1",
      JSON.stringify(["pulpen", 42, "  ", "penghapus", null])
    );
    assert.deepEqual(bacaRiwayatCari(), ["pulpen", "penghapus"]);
  });

  it("kembali kosong saat JSON tersimpan rusak", () => {
    penyimpanan.setItem("kwu_riwayat_cari_v1", "{bukan-json");
    assert.deepEqual(bacaRiwayatCari(), []);
  });

  it("menghapus satu kata dari daftar", () => {
    simpanKataCari("pulpen");
    simpanKataCari("penghapus");
    assert.deepEqual(hapusKataCari("PULPEN"), ["penghapus"]);
  });

  it("membersihkan seluruh riwayat", () => {
    simpanKataCari("pulpen");
    bersihkanRiwayatCari();
    assert.deepEqual(bacaRiwayatCari(), []);
  });
});

describe("riwayat cari (tanpa DOM)", () => {
  it("tetap aman dipanggil di server", () => {
    delete globalStub.window;
    delete globalStub.localStorage;
    assert.deepEqual(bacaRiwayatCari(), []);
    assert.deepEqual(simpanKataCari(""), []);
  });
});
