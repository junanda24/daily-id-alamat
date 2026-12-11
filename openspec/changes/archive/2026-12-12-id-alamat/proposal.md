# Proposal: id-alamat — Parser & Validator Alamat Indonesia

## Apa
npm package zero-dependency yang mengubah alamat Indonesia bebas-teks
("Jl. Merdeka No. 12 RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung,
Jawa Barat 40115") menjadi objek terstruktur, lalu bisa memformatnya balik
(gaya lengkap / singkat / label pengiriman), memvalidasi kelengkapan, dan
mengecek kecocokan kode pos dengan provinsi berdasarkan rentang alokasi
kode pos 38 provinsi.

## Kenapa ide ini (efek kejut)
Setiap developer Indonesia yang bikin e-commerce, logistik, atau form
pendaftaran pasti pernah berhadapan dengan alamat bebas-teks: singkatan
Jl./Jln./Gg., RT/RW dengan 10 format penulisan, "Kab." vs "Kota", provinsi
ditulis "Jabar"/"DIY"/"Kepri", kode pos nyangkut di ujung. Library alamat
generik luar negeri tidak paham RT/RW dan kelurahan. Yang ini paham —
termasuk fakta bahwa kode pos 294xx bisa Riau ATAU Kepulauan Riau (rentang
alokasi memang tumpang tindih), dan 151xx itu Banten, bukan Jakarta,
walaupun sama-sama diawali angka 1.

## Kenapa bentuk ini
Rotasi harian: Dart (9 Des) → game (10 Des) → web app (11 Des) → npm package
hari ini. Nama `id-alamat` terverifikasi kosong di registry npm
(2026-12-12, HTTP 404). Tanpa backend: semua data (38 provinsi, rentang
kode pos, kota-kota besar) statis dan kecil.

## Sumber data
- Rentang alokasi kode pos per provinsi: nomor.net "Kode POS 2026"
  (sumber Kepmendagri No. 100.1.1-6117/2022 + Permendagri No. 58/2021),
  diakses 2026-12-12.
- Kode wilayah provinsi: Kemendagri (Papua Barat Daya = 96; sumber
  nomor.net menulis 92 untuk dua provinsi sekaligus — dikoreksi dari
  Kepmendagri No. 300.2.2-2138/2025).
- Zona digit pertama kode pos: Wikipedia "Daftar kode pos di Indonesia".

## Anti-slop / IP
Copy Bahasa Indonesia natural, tanpa klaim berlebihan: parser adalah
heuristik, segmen yang tidak dikenali dikembalikan apa adanya di `sisa`,
bukan ditebak. Tidak ada aset pihak ketiga.

## Standar
Mengikuti CODE_STANDARDS.md (named exports, const, strict equality) dan
ARCHITECTURE.md sejauh relevan untuk library: data terpisah dari logic
(`src/data.cjs`), fungsi murni, tidak ada state global.
