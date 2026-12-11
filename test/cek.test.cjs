'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  parseAlamat,
  cekKodePos,
  provinsiDariKodePos,
  cariProvinsi,
  daftarProvinsi,
  deteksiProvinsiDariKota,
  validasiAlamat,
} = require('../src/index.cjs');

test('daftarProvinsi berisi 38 provinsi', () => {
  assert.equal(daftarProvinsi().length, 38);
});

test('kode wilayah Papua Barat Daya 96', () => {
  assert.equal(cariProvinsi('Papua Barat Daya').kodeWilayah, '96');
  assert.equal(cariProvinsi('Papua Barat').kodeWilayah, '92');
});

test('cariProvinsi menerima alias', () => {
  assert.equal(cariProvinsi('Jabar').nama, 'Jawa Barat');
  assert.equal(cariProvinsi('DIY').nama, 'DI Yogyakarta');
  assert.equal(cariProvinsi('Daerah Istimewa Yogyakarta').nama, 'DI Yogyakarta');
  assert.equal(cariProvinsi('Kepri').nama, 'Kepulauan Riau');
  assert.equal(cariProvinsi('Sumsel').nama, 'Sumatera Selatan');
  assert.equal(cariProvinsi('Kalbar').nama, 'Kalimantan Barat');
  assert.equal(cariProvinsi('Babel').nama, 'Kepulauan Bangka Belitung');
  assert.equal(cariProvinsi('NTB').nama, 'Nusa Tenggara Barat');
  assert.equal(cariProvinsi('Jakarta').nama, 'DKI Jakarta');
});

test('cariProvinsi tidak dikenal -> undefined', () => {
  assert.equal(cariProvinsi('Narnia'), undefined);
  assert.equal(cariProvinsi(123), undefined);
});

test('deteksiProvinsiDariKota', () => {
  assert.equal(deteksiProvinsiDariKota('Batam'), 'Kepulauan Riau');
  assert.equal(deteksiProvinsiDariKota('Kota Surabaya'), 'Jawa Timur');
  assert.equal(deteksiProvinsiDariKota('Kab. Bogor'), 'Jawa Barat');
  assert.equal(deteksiProvinsiDariKota('Makassar'), 'Sulawesi Selatan');
  assert.equal(deteksiProvinsiDariKota('Kota Fiktif'), undefined);
});

test('cekKodePos 29432 tumpang tindih Riau dan Kepri', () => {
  const hasil = cekKodePos('29432');
  assert.equal(hasil.valid, true);
  assert.deepEqual(hasil.provinsiKandidat, ['Riau', 'Kepulauan Riau']);
  assert.match(hasil.zona, /Kepulauan Riau/);
});

test('cekKodePos 15111 itu Banten, bukan Jakarta', () => {
  const hasil = cekKodePos('15111', 'DKI Jakarta');
  assert.deepEqual(hasil.provinsiKandidat, ['Banten']);
  assert.equal(hasil.cocok, false);
  assert.equal(cekKodePos('15111', 'Banten').cocok, true);
});

test('cekKodePos cocok dengan alias provinsi', () => {
  assert.equal(cekKodePos('40115', 'Jabar').cocok, true);
  assert.equal(cekKodePos('40115', 'Jawa Timur').cocok, false);
  assert.equal(cekKodePos('60234', 'Jatim').cocok, true);
  assert.equal(cekKodePos('55165', 'DIY').cocok, true);
  assert.equal(cekKodePos('29432', 'Kepri').cocok, true);
});

test('cekKodePos format salah', () => {
  assert.equal(cekKodePos('4011').valid, false);
  assert.equal(cekKodePos('abcde').valid, false);
  assert.equal(cekKodePos('01234').valid, false);
  assert.equal(cekKodePos('').valid, false);
  assert.deepEqual(cekKodePos('4011').provinsiKandidat, []);
});

test('provinsiDariKodePos per zona', () => {
  assert.deepEqual(provinsiDariKodePos('10110'), ['DKI Jakarta']);
  assert.deepEqual(provinsiDariKodePos('50111'), ['Jawa Tengah']);
  assert.deepEqual(provinsiDariKodePos('80111'), ['Bali']);
  assert.deepEqual(provinsiDariKodePos('90111'), ['Sulawesi Selatan']);
  assert.deepEqual(provinsiDariKodePos('78111'), ['Kalimantan Barat']);
  assert.deepEqual(provinsiDariKodePos('23111'), ['Aceh']);
});

test('setiap ibu kota provinsi terdeteksi provinsinya', () => {
  for (const p of daftarProvinsi()) {
    assert.equal(deteksiProvinsiDariKota(p.ibuKota), p.nama, `${p.ibuKota} -> ${p.nama}`);
  }
});

test('rentang kode pos semua provinsi masuk akal', () => {
  for (const p of daftarProvinsi()) {
    assert.ok(p.rentangKodePos.length >= 1, p.nama);
    for (const [min, maks] of p.rentangKodePos) {
      assert.ok(min >= 10000 && maks <= 99999 && min <= maks, `${p.nama} ${min}-${maks}`);
    }
  }
});

test('validasiAlamat alamat lengkap valid tanpa peringatan', () => {
  const a = parseAlamat(
    'Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115',
  );
  const v = validasiAlamat(a);
  assert.equal(v.valid, true);
  assert.deepEqual(v.masalah, []);
  assert.deepEqual(v.peringatan, []);
});

test('validasiAlamat menangkap kode pos tidak cocok provinsi', () => {
  const a = parseAlamat('Jl. Merdeka No. 12, Kota Bandung, Jawa Timur 40115');
  const v = validasiAlamat(a);
  assert.equal(v.valid, false);
  assert.match(v.masalah.join(' '), /tidak masuk rentang alokasi Jawa Timur/);
  assert.match(v.masalah.join(' '), /Jawa Barat/);
});

test('validasiAlamat field wajib hilang', () => {
  const v = validasiAlamat(parseAlamat('Bandung'));
  assert.equal(v.valid, false);
  assert.ok(v.masalah.some((m) => /Jalan/.test(m)));
  assert.ok(v.masalah.some((m) => /Kode pos/.test(m)));
});

test('validasiAlamat peringatan RT/RW dan sisa', () => {
  const a = parseAlamat('Jl. Anggrek No. 4, Lantai 2, Bandung, Jawa Barat 40115');
  const v = validasiAlamat(a);
  assert.equal(v.valid, true);
  assert.ok(v.peringatan.some((m) => /RT\/RW/.test(m)));
  assert.ok(v.peringatan.some((m) => /Lantai 2/.test(m)));
});

test('validasiAlamat bukan objek throw', () => {
  assert.throws(() => validasiAlamat('Bandung'), TypeError);
});
