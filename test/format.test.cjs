'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseAlamat, formatAlamat, normalisasiAlamat } = require('../src/index.cjs');

const CONTOH =
  'Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115';

test('format lengkap', () => {
  assert.equal(
    formatAlamat(parseAlamat(CONTOH)),
    'Jalan Merdeka No. 12, RT 03/RW 05, Kelurahan Sukamaju, Kecamatan Coblong, Kota Bandung, Jawa Barat 40115',
  );
});

test('format singkat', () => {
  assert.equal(
    formatAlamat(parseAlamat(CONTOH), { gaya: 'singkat' }),
    'Jalan Merdeka No. 12, Kota Bandung, 40115',
  );
});

test('format label multi-baris huruf besar', () => {
  const label = formatAlamat(parseAlamat(CONTOH), { gaya: 'label', hurufBesar: true });
  const baris = label.split('\n');
  assert.equal(baris[0], 'JALAN MERDEKA NO. 12');
  assert.match(baris[1], /RT 03\/RW 05, KEL\. SUKAMAJU/);
  assert.match(baris[2], /KEC\. COBLONG/);
  assert.match(baris[3], /KOTA BANDUNG, JAWA BARAT, 40115/);
});

test('round-trip parse -> format -> parse field inti sama', () => {
  const a = parseAlamat(CONTOH);
  const b = parseAlamat(formatAlamat(a));
  for (const field of ['jalan', 'nomor', 'rt', 'rw', 'kelurahan', 'kecamatan', 'kota', 'provinsi', 'kodePos']) {
    assert.equal(b[field], a[field], field);
  }
});

test('round-trip alamat Batam dengan blok dan patokan', () => {
  const a = parseAlamat('Perumahan Griya Asri Blok C2 No. 5, Batam, Kepri 29432 (dekat Indomaret)');
  const b = parseAlamat(formatAlamat(a));
  assert.equal(b.blok, 'C2');
  assert.equal(b.nomor, '5');
  assert.equal(b.kota, 'Batam');
  assert.equal(b.provinsi, 'Kepulauan Riau');
  assert.equal(b.patokan, 'dekat Indomaret');
});

test('field kosong tidak menghasilkan koma dobel', () => {
  const teks = formatAlamat({ jalan: 'Jalan Kenanga', kota: 'Surabaya' });
  assert.equal(teks, 'Jalan Kenanga, Surabaya');
  assert.ok(!teks.includes(', ,'));
});

test('normalisasiAlamat memperluas singkatan', () => {
  assert.equal(
    normalisasiAlamat('jl. merdeka no. 12, kota bandung, jabar 40115'),
    'Jalan Merdeka No. 12, Kota Bandung, Jawa Barat 40115',
  );
});

test('gaya tidak dikenal throw RangeError', () => {
  assert.throws(() => formatAlamat({}, { gaya: 'acak' }), RangeError);
});

test('formatAlamat bukan objek throw TypeError', () => {
  assert.throws(() => formatAlamat('Bandung'), TypeError);
});
