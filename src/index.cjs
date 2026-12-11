'use strict';

const { parseAlamat } = require('./parse.cjs');
const { formatAlamat, normalisasiAlamat } = require('./format.cjs');
const {
  cariProvinsi,
  daftarProvinsi,
  deteksiProvinsiDariKota,
  provinsiDariKodePos,
  cekKodePos,
  validasiAlamat,
} = require('./cek.cjs');

module.exports = {
  parseAlamat,
  formatAlamat,
  normalisasiAlamat,
  validasiAlamat,
  cekKodePos,
  provinsiDariKodePos,
  cariProvinsi,
  daftarProvinsi,
  deteksiProvinsiDariKota,
};
