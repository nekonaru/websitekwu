import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { redirectAman } from "../src/lib/redirect.ts";

describe("redirectAman", () => {
  it("jatuh ke beranda untuk nilai kosong", () => {
    assert.equal(redirectAman(null), "/");
    assert.equal(redirectAman(undefined), "/");
    assert.equal(redirectAman(""), "/");
  });

  it("mengizinkan jalur relatif situs sendiri", () => {
    assert.equal(redirectAman("/katalog"), "/katalog");
    assert.equal(redirectAman("/profil?tab=pesanan"), "/profil?tab=pesanan");
  });

  it("menolak URL absolut eksternal (open redirect)", () => {
    assert.equal(redirectAman("https://situs-jahat.example"), "/");
    assert.equal(redirectAman("http://situs-jahat.example/login"), "/");
  });

  it("menolak netloc ganda dan varian backslash", () => {
    assert.equal(redirectAman("//evil.example"), "/");
    assert.equal(redirectAman("/\\evil.example"), "/");
    assert.equal(redirectAman("/jelajah\\evil"), "/");
  });

  it("menolak karakter kontrol", () => {
    assert.equal(redirectAman("/katalog\nhttps://evil.example"), "/");
    assert.equal(redirectAman("/katalog\t"), "/");
  });

  it("menolak varian terenkode yang menyamar sebagai jalur absolut", () => {
    assert.equal(redirectAman("/%2fevil.example"), "/");
    assert.equal(redirectAman("/%5cevil.example"), "/");
    assert.equal(redirectAman("/%09/evil.example"), "/");
    assert.equal(redirectAman("/%252fevil.example"), "/");
  });

  it("tetap mengizinkan jalur sah yang memuat persen terenkode wajar", () => {
    assert.equal(redirectAman("/katalog?q=buku%20tulis"), "/katalog?q=buku%20tulis");
  });
});
