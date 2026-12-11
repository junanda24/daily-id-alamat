'use strict';

const { parseAlamat } = require('./parse.cjs');

/**
 * Format objek alamat menjadi teks.
 *
 * gaya 'lengkap' (default): satu baris resmi, semua field.
 * gaya 'singkat': jalan + nomor, kota, kode pos — buat daftar/tabel.
 * gaya 'label': multi-baris buat label pengiriman; opsi hurufBesar.
 *
 * Field yang kosong dilewati, tidak menghasilkan koma dobel.
 */
function formatAlamat(alamat, opsi = {}) {
  if (!alamat || typeof alamat !== 'object') {
    throw new TypeError('formatAlamat butuh objek alamat (hasil parseAlamat)');
  }
  const gaya = opsi.gaya || 'lengkap';
  const a = alamat;

  const barisJalan = [
    a.jalan,
    a.gang ? `Gang ${a.gang}` : null,
    a.blok ? `Blok ${a.blok}` : null,
    a.nomor ? `No. ${a.nomor}` : null,
  ].filter(Boolean).join(' ');
  const rtRw = a.rt && a.rw ? `RT ${a.rt}/RW ${a.rw}` : a.rt ? `RT ${a.rt}` : a.rw ? `RW ${a.rw}` : null;
  const kota = a.kota ? `${a.jenisKota ? `${a.jenisKota} ` : ''}${a.kota}` : null;

  if (gaya === 'singkat') {
    return [barisJalan || null, kota, a.kodePos].filter(Boolean).join(', ');
  }

  if (gaya === 'label') {
    const baris = [
      barisJalan || null,
      [rtRw, a.kelurahan ? `Kel. ${a.kelurahan}` : null].filter(Boolean).join(', ') || null,
      a.kecamatan ? `Kec. ${a.kecamatan}` : null,
      [kota, a.provinsi, a.kodePos].filter(Boolean).join(', ') || null,
      a.patokan ? `(${a.patokan})` : null,
    ].filter(Boolean);
    const teks = baris.join('\n');
    return opsi.hurufBesar ? teks.toUpperCase() : teks;
  }

  if (gaya !== 'lengkap') {
    throw new RangeError(`gaya tidak dikenal: ${gaya} (pakai lengkap|singkat|label)`);
  }
  return [
    barisJalan || null,
    rtRw,
    a.kelurahan ? `Kelurahan ${a.kelurahan}` : null,
    a.kecamatan ? `Kecamatan ${a.kecamatan}` : null,
    kota,
    [a.provinsi, a.kodePos].filter(Boolean).join(' ') || null,
    a.patokan ? `(${a.patokan})` : null,
  ].filter(Boolean).join(', ');
}

/** Parse lalu format lengkap: singkatan diperluas, kapitalisasi dirapikan. */
function normalisasiAlamat(teks, opsi) {
  return formatAlamat(parseAlamat(teks), opsi);
}

module.exports = { formatAlamat, normalisasiAlamat };
