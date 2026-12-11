# Spec: id-alamat

## Requirement: parseAlamat
Parser SHALL mengurai alamat bebas-teks Bahasa Indonesia menjadi objek
{jalan, nomor, blok, gang, rt, rw, kelurahan, kecamatan, kota, jenisKota,
provinsi, kodePos, patokan, sisa, lengkap}.

### Scenario: alamat lengkap berkoma
- WHEN input "Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115"
- THEN jalan="Jalan Merdeka", nomor="12", rt="03", rw="05",
  kelurahan="Sukamaju", kecamatan="Coblong", kota="Bandung",
  jenisKota="Kota", provinsi="Jawa Barat", kodePos="40115", lengkap=true

### Scenario: singkatan provinsi & kota tanpa label
- WHEN input mengandung "Batam, Kepri 29432"
- THEN kota="Batam", provinsi="Kepulauan Riau" (alias dinormalisasi)

### Scenario: patokan dalam kurung
- WHEN input mengandung "(dekat Indomaret)"
- THEN patokan="dekat Indomaret", tidak ikut ke jalan

### Scenario: segmen tak dikenali
- WHEN ada segmen yang tidak cocok pola mana pun
- THEN segmen masuk `sisa` apa adanya, tidak dibuang, tidak ditebak

### Scenario: input kosong / bukan string
- WHEN input kosong
- THEN hasil objek dengan sisa=[] dan lengkap=false, tanpa throw
- WHEN input bukan string
- THEN throw TypeError

## Requirement: formatAlamat
Formatter SHALL menghasilkan tiga gaya: `lengkap` (satu baris resmi),
`singkat` (jalan + kota + kode pos), `label` (multi-baris untuk label
pengiriman, opsi hurufBesar).

### Scenario: round-trip
- WHEN alamat hasil parse diformat `lengkap` lalu di-parse lagi
- THEN field inti (jalan, nomor, rt, rw, kelurahan, kecamatan, kota,
  provinsi, kodePos) sama

## Requirement: cekKodePos
SHALL memvalidasi format 5 digit, memberi zona digit pertama, daftar
provinsi kandidat dari rentang alokasi, dan bila provinsi diberikan,
apakah cocok.

### Scenario: tumpang tindih Riau/Kepri
- WHEN cekKodePos("29432")
- THEN provinsiKandidat memuat "Riau" dan "Kepulauan Riau"

### Scenario: kode pos tidak cocok provinsi
- WHEN cekKodePos("40115", "Jawa Timur")
- THEN cocok=false

### Scenario: format salah
- WHEN cekKodePos("4011") atau cekKodePos("abcde")
- THEN valid=false

## Requirement: validasiAlamat
SHALL melaporkan `masalah` (field wajib hilang: jalan/kota/provinsi/
kodePos; kode pos tidak cocok provinsi) dan `peringatan` (RT/RW kosong,
kelurahan/kecamatan kosong, ada sisa tak terurai).

## Requirement: data provinsi
`daftarProvinsi()` SHALL mengembalikan 38 provinsi dengan nama, kode
wilayah Kemendagri, singkatan, ibu kota, dan rentang kode pos.
`cariProvinsi()` SHALL menerima alias (Jabar, DIY, Kepri, Sumsel, Kalbar,
"Daerah Istimewa Yogyakarta", dll.) dan mengembalikan undefined bila tidak
dikenal. `deteksiProvinsiDariKota()` SHALL mengenali kota-kota besar dan
ibu kota provinsi.

## Requirement: CLI
Bin `id-alamat` SHALL mendukung subcommand parse, format, cek, provinsi,
--help, dan membaca dari stdin bila argumen alamat tidak diberikan.
Exit code non-zero untuk kode pos tidak valid pada `cek`.
