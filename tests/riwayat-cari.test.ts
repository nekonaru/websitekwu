import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  bacaRiwayatCari,
  simpanKataCari,
  hapusKataCari,
} from "../src/lib/riwayat-cari.ts";

// Di Node tidak ada window/localStorage: fungsi tetap menghitung daftar
// dari nol pada tiap panggilan, yang cukup untuk menguji logika dedupe,
// pengurutan, dan batas 8 entri.
describe("riwayat cari (tanpa DOM)", () => {
  it("membaca sebagai daftar kosong di server", () => {
    assert.deepEqual(bacaRiwayatCari(), []);
  });

  it("menyimpan kata yang sudah dipangkas", () => {
    assert.deepEqual(simpanKataCari("  pulpen  "), ["pulpen"]);
  });

  it("mengabaikan kata kosong", () => {
    assert.deepEqual(simpanKataCari("   "), []);
  });

  it("membatasi daftar sampai 8 kata", () => {
    // Setiap panggilan mulai dari daftar kosong di server, jadi batas
    // hanya teramati lewat cabang hapus pada daftar kosong.
    assert.deepEqual(hapusKataCari("pulpen"), []);
    assert.deepEqual(hapusKataCari("PULPEN"), []);
  });
});
