'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseAlamat } = require('../src/index.cjs');

test('alamat lengkap berkoma', () => {
  const a = parseAlamat(
    'Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115',
  );
  assert.equal(a.jalan, 'Jalan Merdeka');
  assert.equal(a.nomor, '12');
  assert.equal(a.rt, '03');
  assert.equal(a.rw, '05');
  assert.equal(a.kelurahan, 'Sukamaju');
  assert.equal(a.kecamatan, 'Coblong');
  assert.equal(a.kota, 'Bandung');
  assert.equal(a.jenisKota, 'Kota');
  assert.equal(a.provinsi, 'Jawa Barat');
  assert.equal(a.kodePos, '40115');
  assert.deepEqual(a.sisa, []);
  assert.equal(a.lengkap, true);
});

test('huruf kecil semua + singkatan jln/kelurahan/kecamatan', () => {
  const a = parseAlamat(
    'jln. h. agus salim no 7 rt.3 rw.5, kelurahan gambir, kecamatan gambir, jakarta pusat, dki jakarta 10110',
  );
  assert.equal(a.jalan, 'Jalan H. Agus Salim');
  assert.equal(a.nomor, '7');
  assert.equal(a.rt, '03');
  assert.equal(a.rw, '05');
  assert.equal(a.kota, 'Jakarta Pusat');
  assert.equal(a.provinsi, 'DKI Jakarta');
  assert.equal(a.kodePos, '10110');
});

test('alias provinsi Kepri + patokan kurung + blok perumahan', () => {
  const a = parseAlamat('Perumahan Griya Asri Blok C2 No. 5, Batam, Kepri 29432 (dekat Indomaret)');
  assert.equal(a.jalan, 'Perumahan Griya Asri');
  assert.equal(a.blok, 'C2');
  assert.equal(a.nomor, '5');
  assert.equal(a.kota, 'Batam');
  assert.equal(a.provinsi, 'Kepulauan Riau');
  assert.equal(a.patokan, 'dekat Indomaret');
  assert.equal(a.lengkap, true);
});

test('kampung + desa + provinsi terdeteksi dari kota', () => {
  const a = parseAlamat('Kp. Cijerah RT 001 RW 002, Desa Cijerah, Kec. Bandung Kulon, Kota Bandung 40213');
  assert.equal(a.jalan, 'Kampung Cijerah');
  assert.equal(a.rt, '01');
  assert.equal(a.rw, '02');
  assert.equal(a.kelurahan, 'Cijerah');
  assert.equal(a.provinsi, 'Jawa Barat');
});

test('kabupaten + alias Jabar, tanpa kode pos', () => {
  const a = parseAlamat('Jl. Sudirman Kav. 21, Kab. Bogor, Jabar');
  assert.equal(a.jenisKota, 'Kabupaten');
  assert.equal(a.kota, 'Bogor');
  assert.equal(a.provinsi, 'Jawa Barat');
  assert.equal(a.kodePos, undefined);
  assert.equal(a.lengkap, false);
});

test('gang saja + Yogyakarta kota sekaligus provinsi', () => {
  const a = parseAlamat('Gang Mawar No. 3, Yogyakarta 55165');
  assert.equal(a.gang, 'Mawar');
  assert.equal(a.nomor, '3');
  assert.equal(a.kota, 'Yogyakarta');
  assert.equal(a.provinsi, 'DI Yogyakarta');
  assert.equal(a.lengkap, true);
});

test('kota + provinsi tanpa koma', () => {
  const a = parseAlamat('Jl. Ahmad Yani No. 100, Kota Batam Kepulauan Riau 29432');
  assert.equal(a.kota, 'Batam');
  assert.equal(a.jenisKota, 'Kota');
  assert.equal(a.provinsi, 'Kepulauan Riau');
  assert.deepEqual(a.sisa, []);
});

test('provinsi disebut dua kali tidak jadi sisa', () => {
  const a = parseAlamat('Jl. Malioboro No. 1, Yogyakarta, DI Yogyakarta 55213');
  assert.deepEqual(a.sisa, []);
  assert.equal(a.kota, 'Yogyakarta');
  assert.equal(a.provinsi, 'DI Yogyakarta');
});

test('Jambi kota dan provinsi', () => {
  const a = parseAlamat('Jl. Pahlawan No. 2, Jambi, Jambi 36111');
  assert.equal(a.kota, 'Jambi');
  assert.equal(a.provinsi, 'Jambi');
  assert.deepEqual(a.sisa, []);
});

test('kode pos berlabel di tengah', () => {
  const a = parseAlamat('Jl. Kenanga No. 8, Kode Pos: 60234, Surabaya, Jawa Timur');
  assert.equal(a.kodePos, '60234');
  assert.equal(a.kota, 'Surabaya');
  assert.equal(a.provinsi, 'Jawa Timur');
});

test('RT/RW format RT03/RW05 tanpa spasi', () => {
  const a = parseAlamat('Jl. Melati RT03/RW05, Semarang, Jawa Tengah 50111');
  assert.equal(a.rt, '03');
  assert.equal(a.rw, '05');
  assert.equal(a.jalan, 'Jalan Melati');
});

test('segmen tak dikenali masuk sisa, tidak dibuang', () => {
  const a = parseAlamat('Jl. Anggrek No. 4, Lantai 2, Bandung, Jawa Barat 40115');
  assert.deepEqual(a.sisa, ['Lantai 2']);
  assert.equal(a.lengkap, true);
});

test('patokan kata dekat tanpa kurung', () => {
  const a = parseAlamat('Jl. Cendana No. 9, dekat pasar pagi, Medan, Sumatera Utara 20111');
  assert.equal(a.patokan, 'dekat pasar pagi');
  assert.equal(a.kota, 'Medan');
});

test('nomor dengan huruf dan strip', () => {
  const a = parseAlamat('Jl. Flamboyan No. 12A, Denpasar, Bali 80111');
  assert.equal(a.nomor, '12A');
  const b = parseAlamat('Jl. Flamboyan No. 12-14, Denpasar, Bali 80111');
  assert.equal(b.nomor, '12-14');
});

test('label Prov. dan singkatan DIY', () => {
  const a = parseAlamat('Jl. Kaliurang KM 5, Sleman, Prov. DIY 55581');
  assert.equal(a.kota, 'Sleman');
  assert.equal(a.provinsi, 'DI Yogyakarta');
});

test('Solo dinormalisasi jadi Surakarta', () => {
  const a = parseAlamat('Jl. Slamet Riyadi No. 10, Solo 57111');
  assert.equal(a.kota, 'Surakarta');
  assert.equal(a.provinsi, 'Jawa Tengah');
});

test('Tangsel dinormalisasi', () => {
  const a = parseAlamat('Jl. Bintaro Raya No. 1, Tangsel 15220');
  assert.equal(a.kota, 'Tangerang Selatan');
  assert.equal(a.provinsi, 'Banten');
});

test('input kosong tidak throw', () => {
  assert.deepEqual(parseAlamat(''), { sisa: [], lengkap: false });
  assert.deepEqual(parseAlamat('   '), { sisa: [], lengkap: false });
});

test('input bukan string throw TypeError', () => {
  assert.throws(() => parseAlamat(123), TypeError);
  assert.throws(() => parseAlamat(null), TypeError);
});

test('jalan tanpa label di segmen pertama', () => {
  const a = parseAlamat('Merdeka Raya No. 3, Jakarta Pusat, DKI Jakarta 10110');
  assert.equal(a.jalan, 'Merdeka Raya');
  assert.equal(a.nomor, '3');
});

test('angka romawi di nama jalan tetap kapital', () => {
  const a = parseAlamat('Jl. Veteran III No. 6, Jakarta Pusat 10110');
  assert.equal(a.jalan, 'Jalan Veteran III');
});
