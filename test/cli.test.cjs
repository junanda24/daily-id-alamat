'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');

const CLI = path.join(__dirname, '..', 'bin', 'cli.cjs');
const ALAMAT =
  'Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115';

function jalankan(args, input) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', input });
}

test('CLI parse mengeluarkan JSON terstruktur + validasi', () => {
  const hasil = jalankan(['parse', ALAMAT]);
  assert.equal(hasil.status, 0);
  const json = JSON.parse(hasil.stdout);
  assert.equal(json.kota, 'Bandung');
  assert.equal(json.validasi.valid, true);
});

test('CLI format merapikan alamat', () => {
  const hasil = jalankan(['format', 'jl. merdeka no. 12, kota bandung, jabar 40115']);
  assert.equal(hasil.stdout.trim(), 'Jalan Merdeka No. 12, Kota Bandung, Jawa Barat 40115');
});

test('CLI label huruf besar multi-baris', () => {
  const hasil = jalankan(['label', ALAMAT]);
  assert.match(hasil.stdout, /JALAN MERDEKA NO\. 12/);
  assert.ok(hasil.stdout.includes('\n'));
});

test('CLI cek kode pos cocok exit 0, tidak cocok exit 1', () => {
  assert.equal(jalankan(['cek', '40115', 'Jawa', 'Barat']).status, 0);
  assert.equal(jalankan(['cek', '40115', 'Jawa', 'Timur']).status, 1);
  assert.equal(jalankan(['cek', 'abc']).status, 1);
});

test('CLI provinsi mencetak 38 baris', () => {
  const hasil = jalankan(['provinsi']);
  assert.equal(hasil.stdout.trim().split('\n').length, 38);
  assert.match(hasil.stdout, /Kepulauan Riau/);
});

test('CLI membaca alamat dari stdin', () => {
  const hasil = jalankan(['parse'], `${ALAMAT}\n`);
  assert.equal(JSON.parse(hasil.stdout).kodePos, '40115');
});

test('CLI --help dan perintah tak dikenal', () => {
  assert.match(jalankan(['--help']).stdout, /id-alamat parse/);
  assert.equal(jalankan(['ngawur']).status, 2);
});

test('ESM import bekerja', () => {
  const keluar = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      "import { parseAlamat } from './src/index.mjs'; console.log(parseAlamat('Batam, Kepri 29432').provinsi);",
    ],
    { cwd: path.join(__dirname, '..'), encoding: 'utf8' },
  );
  assert.equal(keluar.trim(), 'Kepulauan Riau');
});
