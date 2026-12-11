# id-alamat

Parser, formatter, dan validator **alamat Indonesia** untuk JavaScript —
mengubah alamat bebas-teks seperti yang ditulis manusia di form checkout,
label paket, dan spreadsheet menjadi objek terstruktur, lalu memformatnya
balik dengan rapi. Zero dependency, CommonJS + ESM + type definitions + CLI.

```js
const { parseAlamat } = require('id-alamat');

parseAlamat('jl. merdeka no. 12 rt 03/rw 05, kel. sukamaju, kec. coblong, kota bandung, jabar 40115');
// {
//   jalan: 'Jalan Merdeka', nomor: '12', rt: '03', rw: '05',
//   kelurahan: 'Sukamaju', kecamatan: 'Coblong',
//   kota: 'Bandung', jenisKota: 'Kota',
//   provinsi: 'Jawa Barat', kodePos: '40115',
//   sisa: [], lengkap: true
// }
```

## Kenapa package ini ada

Library alamat generik luar negeri tidak paham RT/RW, kelurahan, dan
singkatan provinsi Indonesia. Padahal setiap aplikasi e-commerce, logistik,
atau pendaftaran di Indonesia berhadapan dengan alamat seperti
`Jl. H. Agus Salim No. 7 RT.3/RW.5, Kel. Gambir, Kec. Gambir, Jakarta Pusat 10110`
atau `Perumahan Griya Asri Blok C2 No. 5, Batam, Kepri 29432 (dekat Indomaret)`.
Package ini mengurai bentuk-bentuk itu, menormalisasi singkatan
(Jl. → Jalan, Jabar → Jawa Barat, Kepri → Kepulauan Riau), dan mengecek
apakah kode posnya masuk akal untuk provinsinya — termasuk kasus nyata
yang membingungkan: kode pos `29432` masuk rentang alokasi **Riau dan
Kepulauan Riau sekaligus**, dan `15111` itu **Banten**, bukan Jakarta,
walaupun sama-sama diawali angka 1.

## Fitur

- **parseAlamat** — urai alamat bebas-teks: jalan, nomor (termasuk `12A`,
  `12-14`), blok, gang, RT/RW (semua varian penulisan), kelurahan/desa,
  kecamatan, kota/kabupaten, provinsi (nama atau singkatan), kode pos,
  patokan (dalam kurung atau diawali dekat/sebelah/depan/dll).
  Segmen yang tidak dikenali tidak dibuang — dikembalikan di `sisa`.
- **formatAlamat** — tiga gaya: `lengkap` (satu baris resmi), `singkat`
  (buat daftar/tabel), `label` (multi-baris label pengiriman, opsi
  `hurufBesar`). Round-trip parse → format → parse stabil.
- **normalisasiAlamat** — parse + format sekali jalan.
- **validasiAlamat** — pisahkan `masalah` (field wajib hilang, kode pos
  tidak cocok provinsi) dari `peringatan` (RT/RW, kelurahan, kecamatan
  belum ada; ada sisa tak terurai).
- **cekKodePos / provinsiDariKodePos** — validasi format, zona digit
  pertama, dan provinsi kandidat dari rentang alokasi 38 provinsi.
- **cariProvinsi / daftarProvinsi** — 38 provinsi dengan kode wilayah
  Kemendagri, singkatan, ibu kota, rentang kode pos; pencarian menerima
  alias (Jabar, DIY, Kepri, Sumsel, Kalbar, Babel, NTB, …).
- **deteksiProvinsiDariKota** — 238 kota/kabupaten (ibu kota provinsi +
  kota-kota besar) → provinsinya.
- **CLI** `id-alamat` — `parse`, `format`, `label`, `cek`, `provinsi`,
  bisa membaca dari stdin.

## Install

Belum diterbitkan ke npm registry. Install langsung dari GitHub:

```bash
npm i github:junanda24/daily-id-alamat
```

## Cara pakai

CommonJS:

```js
const {
  parseAlamat, formatAlamat, normalisasiAlamat,
  validasiAlamat, cekKodePos, cariProvinsi, daftarProvinsi,
  deteksiProvinsiDariKota,
} = require('id-alamat');
```

ESM:

```js
import { parseAlamat, formatAlamat } from 'id-alamat';
```

### parseAlamat(teks)

Mengembalikan objek `Alamat`. Semua field opsional kecuali `sisa`
(array segmen tak terurai) dan `lengkap` (true bila jalan/gang, kota,
provinsi, dan kode pos semua ada). Input bukan string melempar
`TypeError`; string kosong mengembalikan `{ sisa: [], lengkap: false }`.

```js
parseAlamat('Gang Mawar No. 3, Yogyakarta 55165');
// { gang: 'Mawar', nomor: '3', kota: 'Yogyakarta',
//   provinsi: 'DI Yogyakarta', kodePos: '55165', sisa: [], lengkap: true }
```

Catatan perilaku:

- Provinsi diisi otomatis dari kota bila kota dikenal
  (`Batam` → Kepulauan Riau) dan belum ditulis.
- Nama yang bisa jadi kota sekaligus provinsi (Yogyakarta, Jambi,
  Bengkulu, Gorontalo) diperlakukan sebagai kota bila kota belum terisi.
- `Solo` → Surakarta, `Tangsel` → Tangerang Selatan, `Jogja` → Yogyakarta.
- Parser konservatif: yang tidak yakin masuk `sisa`, bukan ditebak.

### formatAlamat(alamat, opsi?)

```js
formatAlamat(alamat);                                  // lengkap
formatAlamat(alamat, { gaya: 'singkat' });             // Jalan Merdeka No. 12, Kota Bandung, 40115
formatAlamat(alamat, { gaya: 'label', hurufBesar: true });
// JALAN MERDEKA NO. 12
// RT 03/RW 05, KEL. SUKAMAJU
// KEC. COBLONG
// KOTA BANDUNG, JAWA BARAT, 40115
```

### validasiAlamat(alamat)

```js
validasiAlamat(parseAlamat('Jl. Sudirman No. 1, Bandung, Jawa Timur 40115'));
// {
//   valid: false,
//   masalah: ['Kode pos 40115 tidak masuk rentang alokasi Jawa Timur (kandidat: Jawa Barat)'],
//   peringatan: ['RT/RW belum lengkap', 'Kelurahan/desa belum ada', 'Kecamatan belum ada']
// }
```

### cekKodePos(kodePos, provinsi?)

```js
cekKodePos('29432');
// { kodePos: '29432', valid: true,
//   zona: 'Aceh, Sumatera Utara, Sumatera Barat, Riau, Kepulauan Riau',
//   provinsiKandidat: ['Riau', 'Kepulauan Riau'] }

cekKodePos('15111', 'DKI Jakarta');
// { ..., provinsiKandidat: ['Banten'], provinsi: 'DKI Jakarta', cocok: false }
```

### CLI

```bash
npx id-alamat parse "Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115"
npx id-alamat format "jl. merdeka no. 12, kota bandung, jabar 40115"
npx id-alamat label "Jl. Merdeka No. 12, Kota Bandung, Jawa Barat 40115"
npx id-alamat cek 29432 Kepri     # exit 0 bila cocok, 1 bila tidak
npx id-alamat provinsi            # 38 provinsi + rentang kode pos
echo "Batam, Kepri 29432" | npx id-alamat parse
```

## Sumber data

- Rentang alokasi kode pos per provinsi: nomor.net "Kode POS 2026"
  (sumber Kepmendagri No. 100.1.1-6117 Tahun 2022 dan Permendagri
  No. 58 Tahun 2021), diakses 12 Desember 2026. Beberapa rentang memang
  tumpang tindih (Riau/Kepulauan Riau di 29xxx; provinsi-provinsi Papua
  hasil pemekaran) — itu kondisi nyata alokasinya.
- Kode wilayah provinsi: Kemendagri (Papua Barat Daya = 96).
- Zona digit pertama kode pos: Wikipedia, "Daftar kode pos di Indonesia".

## Batasan yang disengaja

- Dataset kota hanya 238 nama (ibu kota + kota besar), bukan seluruh
  514 kabupaten/kota — kota di luar dataset tetap ter-parse bila ditulis
  dengan label `Kota`/`Kab.`, hanya provinsinya tidak terdeteksi otomatis.
- Rentang kode pos adalah rentang **alokasi**, bukan daftar kode pos yang
  benar-benar terbit; `cekKodePos` menilai kewajaran, bukan keberadaan.
- Alamat tanpa koma sama sekali (semua menyatu satu baris) hanya terurai
  sebagian: RT/RW, kode pos, dan patokan tetap tertangkap.

## Pengembangan

```bash
npm test              # 55 tes node:test
node example/usage.cjs
npm pack --dry-run
```

Struktur:

```
src/data.cjs    # 38 provinsi, zona kode pos, peta kota -> provinsi
src/parse.cjs   # parseAlamat
src/format.cjs  # formatAlamat, normalisasiAlamat
src/cek.cjs     # cekKodePos, validasiAlamat, cariProvinsi, dll.
src/index.cjs   # entry CommonJS
src/index.mjs   # entry ESM
src/index.d.ts  # type definitions
bin/cli.cjs     # CLI id-alamat
test/           # tes node:test per modul
example/        # contoh pakai
openspec/       # spec perubahan (proposal, spec, design, tasks)
```

## Catatan build

Dibangun 12 Desember 2026 sebagai bagian dari program "1 Hari 1 Project".
Nama `id-alamat` terverifikasi kosong di registry npm pada tanggal itu;
package belum diterbitkan ke registry — keputusan publish ada di pemilik
repo. Verifikasi mandiri: 55/55 tes hijau, tarball hasil `npm pack`
diinstall lokal dan API + CLI-nya diuji dari hasil install tersebut.

Lisensi MIT.
