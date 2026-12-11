# Design: id-alamat

## Stack
- Node >= 18, zero dependency, CommonJS core (`src/*.cjs`) + ESM wrapper
  (`src/index.mjs`) + type definitions tulisan tangan (`src/index.d.ts`).
- Test: `node:test` bawaan, tanpa framework eksternal.
- CLI: `bin/cli.cjs` dengan shebang.

## Struktur (data terpisah dari logic, sesuai ARCHITECTURE.md)
```
src/data.cjs    # 38 provinsi, zona kode pos, peta kota -> provinsi
src/parse.cjs   # parseAlamat + helper normalisasi teks
src/format.cjs  # formatAlamat, normalisasiAlamat
src/cek.cjs     # cekKodePos, provinsiDariKodePos, validasiAlamat,
                # cariProvinsi, daftarProvinsi, deteksiProvinsiDariKota
src/index.cjs   # re-export semua (named)
src/index.mjs   # ESM wrapper
src/index.d.ts  # tipe
bin/cli.cjs     # CLI tipis di atas API publik
test/           # node:test per modul
example/        # contoh pakai CJS + ESM
```

## State
Tidak ada state: semua fungsi murni. Satu-satunya "data" adalah konstanta
di `data.cjs` (keranjang: static/reference data).

## Pendekatan parser
1. Ekstrak patokan dalam kurung.
2. Ekstrak RT/RW (semua varian: RT 03/RW 05, RT.3 RW.5, RT03/RW05) dan
   kode pos 5 digit dari mana pun posisinya.
3. Pecah sisa teks per koma/titik-koma/baris baru, klasifikasikan tiap
   segmen: kelurahan/desa, kecamatan, kota/kabupaten, provinsi (nama atau
   alias), jalan (Jl./Jln./Jalan/Gg./Gang/Kp./perumahan), nomor/blok.
4. Segmen tanpa label dicocokkan ke daftar provinsi lalu daftar kota;
   segmen pertama yang tersisa menjadi jalan; sisanya masuk `sisa`.
5. Bila provinsi kosong tapi kota dikenal, provinsi diisi dari peta kota.
6. Normalisasi kapitalisasi per kata, singkatan diperluas
   (Jl. -> Jalan, Kel. -> dibuang labelnya, Kab. -> Kabupaten).

Heuristik disengaja konservatif: yang tidak yakin masuk `sisa`, bukan
ditebak. `validasiAlamat` yang menilai kelengkapan, parser tidak menolak.

## API
Bukan HTTP API — API publik library (lihat spec.md). Tidak ada backend,
tidak ada endpoint, jadi konvensi REST/RFC 9457 tidak berlaku.
