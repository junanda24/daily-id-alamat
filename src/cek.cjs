'use strict';

const { PROVINSI, ZONA_KODE_POS, KOTA_KE_PROVINSI } = require('./data.cjs');

/** Normalisasi kunci pencarian: huruf kecil, spasi tunggal, tanpa titik. */
function kunci(teks) {
  return String(teks).toLowerCase().replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
}

const PETA_PROVINSI = new Map();
for (const p of PROVINSI) {
  PETA_PROVINSI.set(kunci(p.nama), p);
  PETA_PROVINSI.set(kunci(p.singkatan), p);
  for (const a of p.alias) PETA_PROVINSI.set(kunci(a), p);
}

/**
 * Cari provinsi dari nama atau singkatan/aliasnya.
 * cariProvinsi('Jabar') -> { nama: 'Jawa Barat', ... }
 * Mengembalikan undefined bila tidak dikenal.
 */
function cariProvinsi(nama) {
  if (typeof nama !== 'string') return undefined;
  return PETA_PROVINSI.get(kunci(nama));
}

/** Daftar 38 provinsi (salinan, aman dimutasi pemanggil). */
function daftarProvinsi() {
  return PROVINSI.map((p) => ({ ...p, rentangKodePos: p.rentangKodePos.map((r) => [...r]) }));
}

/**
 * Provinsi pemilik sebuah kota/kabupaten yang dikenal.
 * deteksiProvinsiDariKota('Batam') -> 'Kepulauan Riau'
 * Mengembalikan undefined bila kota tidak ada di dataset.
 */
function deteksiProvinsiDariKota(kota) {
  if (typeof kota !== 'string') return undefined;
  const bersih = kunci(kota).replace(/^(kota|kabupaten|kab)\s+/, '');
  return KOTA_KE_PROVINSI[bersih];
}

/** Nama-nama provinsi yang rentang alokasi kode posnya memuat kodePos. */
function provinsiDariKodePos(kodePos) {
  const angka = Number(kodePos);
  if (!/^\d{5}$/.test(String(kodePos))) return [];
  return PROVINSI
    .filter((p) => p.rentangKodePos.some(([min, maks]) => angka >= min && angka <= maks))
    .map((p) => p.nama);
}

/**
 * Cek kode pos: format, zona digit pertama, provinsi kandidat, dan
 * (bila provinsi diberikan) apakah kode pos cocok dengan provinsi itu.
 *
 * cekKodePos('29432') -> kandidat ['Riau', 'Kepulauan Riau'] (tumpang tindih nyata)
 * cekKodePos('40115', 'Jawa Timur') -> cocok: false
 */
function cekKodePos(kodePos, provinsi) {
  const teks = String(kodePos ?? '').trim();
  const valid = /^[1-9]\d{4}$/.test(teks);
  const hasil = {
    kodePos: teks,
    valid,
    zona: valid ? ZONA_KODE_POS[teks[0]] : undefined,
    provinsiKandidat: valid ? provinsiDariKodePos(teks) : [],
  };
  if (provinsi !== undefined) {
    const p = cariProvinsi(provinsi);
    hasil.provinsi = p ? p.nama : provinsi;
    hasil.cocok = Boolean(p) && hasil.provinsiKandidat.includes(p.nama);
  }
  return hasil;
}

/**
 * Nilai kelengkapan & konsistensi alamat (objek hasil parseAlamat,
 * atau string bebas yang akan di-parse dulu oleh pemanggil lewat
 * validasiAlamat(parseAlamat(teks)) — di sini hanya menerima objek).
 *
 * masalah    = harus diperbaiki (field wajib hilang / kode pos tak cocok)
 * peringatan = sebaiknya dilengkapi (RT/RW, kelurahan, kecamatan, sisa)
 */
function validasiAlamat(alamat) {
  if (!alamat || typeof alamat !== 'object') {
    throw new TypeError('validasiAlamat butuh objek alamat (hasil parseAlamat)');
  }
  const masalah = [];
  const peringatan = [];

  if (!alamat.jalan && !alamat.gang) masalah.push('Jalan belum ada');
  if (!alamat.kota) masalah.push('Kota/kabupaten belum ada');
  if (!alamat.provinsi) masalah.push('Provinsi belum ada');
  if (!alamat.kodePos) {
    masalah.push('Kode pos belum ada');
  } else {
    const cek = cekKodePos(alamat.kodePos, alamat.provinsi);
    if (!cek.valid) masalah.push(`Kode pos "${alamat.kodePos}" bukan 5 digit yang valid`);
    else if (alamat.provinsi && !cek.cocok) {
      masalah.push(
        `Kode pos ${alamat.kodePos} tidak masuk rentang alokasi ${cek.provinsi}` +
          (cek.provinsiKandidat.length
            ? ` (kandidat: ${cek.provinsiKandidat.join(', ')})`
            : ''),
      );
    }
  }

  if (!alamat.rt || !alamat.rw) peringatan.push('RT/RW belum lengkap');
  if (!alamat.kelurahan) peringatan.push('Kelurahan/desa belum ada');
  if (!alamat.kecamatan) peringatan.push('Kecamatan belum ada');
  if (Array.isArray(alamat.sisa) && alamat.sisa.length > 0) {
    peringatan.push(`Ada bagian alamat yang belum terurai: ${alamat.sisa.join('; ')}`);
  }

  return { valid: masalah.length === 0, masalah, peringatan };
}

module.exports = {
  cariProvinsi,
  daftarProvinsi,
  deteksiProvinsiDariKota,
  provinsiDariKodePos,
  cekKodePos,
  validasiAlamat,
  kunci,
};
