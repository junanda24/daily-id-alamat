'use strict';

// Contoh pakai id-alamat (CommonJS). Jalankan: node example/usage.cjs
const {
  parseAlamat,
  formatAlamat,
  normalisasiAlamat,
  validasiAlamat,
  cekKodePos,
} = require('../src/index.cjs');

const mentah =
  'jl. merdeka no. 12 rt 03/rw 05, kel. sukamaju, kec. coblong, kota bandung, jabar 40115';

const alamat = parseAlamat(mentah);
console.log(alamat);
// { sisa: [], lengkap: true, rt: '03', rw: '05', kodePos: '40115',
//   jalan: 'Jalan Merdeka', kelurahan: 'Sukamaju', kecamatan: 'Coblong',
//   jenisKota: 'Kota', kota: 'Bandung', provinsi: 'Jawa Barat', nomor: '12' }

console.log(formatAlamat(alamat));
// Jalan Merdeka No. 12, RT 03/RW 05, Kelurahan Sukamaju, Kecamatan Coblong, Kota Bandung, Jawa Barat 40115

console.log(formatAlamat(alamat, { gaya: 'label', hurufBesar: true }));
// JALAN MERDEKA NO. 12
// RT 03/RW 05, KEL. SUKAMAJU
// KEC. COBLONG
// KOTA BANDUNG, JAWA BARAT, 40115

console.log(normalisasiAlamat('Perumahan Griya Asri Blok C2 No. 5, Batam, Kepri 29432'));
// Perumahan Griya Asri Blok C2 No. 5, Batam, Kepulauan Riau 29432

console.log(validasiAlamat(parseAlamat('Jl. Sudirman No. 1, Bandung, Jawa Timur 40115')));
// { valid: false,
//   masalah: ['Kode pos 40115 tidak masuk rentang alokasi Jawa Timur (kandidat: Jawa Barat)'],
//   peringatan: ['RT/RW belum lengkap', 'Kelurahan/desa belum ada', 'Kecamatan belum ada'] }

console.log(cekKodePos('29432'));
// { kodePos: '29432', valid: true,
//   zona: 'Aceh, Sumatera Utara, Sumatera Barat, Riau, Kepulauan Riau',
//   provinsiKandidat: ['Riau', 'Kepulauan Riau'] }
