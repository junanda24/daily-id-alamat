'use strict';

const { cariProvinsi, deteksiProvinsiDariKota, kunci } = require('./cek.cjs');

const KATA_KECIL = new Set(['dan', 'di', 'ke', 'dari', 'yang']);

/** "jl. H. AGUS salim" -> "Jalan H. Agus Salim" (label ditangani pemanggil). */
function rapikan(teks) {
  return teks
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((kata, i) => {
      if (/^\d/.test(kata)) return kata;
      if (kata.length <= 2 && /^[A-Za-z]\.?$/.test(kata)) {
        return kata.replace('.', '').toUpperCase() + '.';
      }
      const kecil = kata.toLowerCase();
      if (i > 0 && KATA_KECIL.has(kecil)) return kecil;
      // Kata berstrip: "toli-toli" -> "Toli-Toli", angka romawi tetap besar.
      return kata
        .split('-')
        .map((bagian) =>
          /^[ivx]+$/i.test(bagian) && bagian.length > 1
            ? bagian.toUpperCase()
            : bagian.charAt(0).toUpperCase() + bagian.slice(1).toLowerCase(),
        )
        .join('-');
    })
    .join(' ');
}

const POLA = {
  patokanKurung: /\(([^)]+)\)/,
  rtRw: /\brt\.?\s*0*(\d{1,3})\s*(?:\/|-|,?\s+)\s*rw\.?\s*0*(\d{1,3})\b/i,
  rtSaja: /\brt\.?\s*0*(\d{1,3})\b/i,
  rwSaja: /\brw\.?\s*0*(\d{1,3})\b/i,
  kodePosLabel: /\bkode\s*pos\.?\s*:?\s*([1-9]\d{4})\b/i,
  kodePosAkhir: /\b([1-9]\d{4})\s*$/,
  kelurahan: /^(?:kelurahan|kel|desa|ds)\.?\s+(.+)$/i,
  kecamatan: /^(?:kecamatan|kec)\.?\s+(.+)$/i,
  kota: /^(kota|kabupaten|kab)\.?\s+(.+)$/i,
  provinsiLabel: /^(?:provinsi|prov)\.?\s+(.+)$/i,
  jalan: /^(?:jalan|jln|jl)\.?\s+(.+)$/i,
  gang: /^(?:gang|gg)\.?\s+(.+)$/i,
  kampung: /^(?:kampung|kp)\.?\s+(.+)$/i,
  nomor: /\b(?:no|nomor)\.?\s*([0-9]+[a-zA-Z]?(?:\s*[-/]\s*[0-9]+[a-zA-Z]?)?)\b/i,
  blok: /\bblok\.?\s+([a-zA-Z0-9]+(?:\s*[-/]\s*[a-zA-Z0-9]+)?)\b/i,
  patokanKata: /^(?:patokan|dekat|sebelah|depan|belakang|samping|seberang)\b[:\s]*(.+)$/i,
};

/** "Kota Batam Kepulauan Riau" -> kota + provinsi. True bila berhasil. */
function pecahKotaProvinsi(seg, hasil) {
  const kata = seg.split(' ');
  for (let ambil = Math.min(4, kata.length - 1); ambil >= 1; ambil -= 1) {
    const calonProvinsi = kata.slice(-ambil).join(' ');
    const provinsi = cariProvinsi(calonProvinsi);
    if (!provinsi) continue;
    const sisaKata = kata.slice(0, -ambil).join(' ');
    const mKota = sisaKata.match(POLA.kota);
    const namaKota = mKota ? mKota[2] : sisaKata;
    if (!deteksiProvinsiDariKota(namaKota)) continue;
    if (mKota) hasil.jenisKota = /^kab/i.test(mKota[1]) ? 'Kabupaten' : 'Kota';
    hasil.kota = rapikan(namaKota);
    hasil.provinsi = provinsi.nama;
    return true;
  }
  return false;
}

/**
 * Urai alamat bebas-teks Bahasa Indonesia menjadi objek terstruktur.
 *
 * parseAlamat('Jl. Merdeka No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Coblong, Kota Bandung, Jawa Barat 40115')
 * // { jalan: 'Jalan Merdeka', nomor: '12', rt: '03', rw: '05',
 * //   kelurahan: 'Sukamaju', kecamatan: 'Coblong', kota: 'Bandung',
 * //   jenisKota: 'Kota', provinsi: 'Jawa Barat', kodePos: '40115',
 * //   sisa: [], lengkap: true }
 *
 * Segmen yang tidak dikenali tidak dibuang: masuk ke `sisa`.
 */
function parseAlamat(input) {
  if (typeof input !== 'string') {
    throw new TypeError('parseAlamat butuh string alamat');
  }
  const hasil = { sisa: [], lengkap: false };
  let teks = input.replace(/\s+/g, ' ').trim();
  if (!teks) return hasil;

  // 1. Patokan dalam kurung.
  const kurung = teks.match(POLA.patokanKurung);
  if (kurung) {
    hasil.patokan = kurung[1].trim();
    teks = teks.replace(kurung[0], ' ').replace(/\s+/g, ' ').trim();
  }

  // 2. RT/RW dari mana pun posisinya.
  const rtRw = teks.match(POLA.rtRw);
  if (rtRw) {
    hasil.rt = rtRw[1].padStart(2, '0');
    hasil.rw = rtRw[2].padStart(2, '0');
    teks = teks.replace(rtRw[0], ' ');
  } else {
    const rt = teks.match(POLA.rtSaja);
    if (rt) { hasil.rt = rt[1].padStart(2, '0'); teks = teks.replace(rt[0], ' '); }
    const rw = teks.match(POLA.rwSaja);
    if (rw) { hasil.rw = rw[1].padStart(2, '0'); teks = teks.replace(rw[0], ' '); }
  }

  // 3. Kode pos: berlabel di mana saja, atau 5 digit di ujung.
  const kpLabel = teks.match(POLA.kodePosLabel);
  if (kpLabel) {
    hasil.kodePos = kpLabel[1];
    teks = teks.replace(kpLabel[0], ' ');
  } else {
    const kpAkhir = teks.replace(/[,\s]+$/, '').match(POLA.kodePosAkhir);
    if (kpAkhir) {
      hasil.kodePos = kpAkhir[1];
      teks = teks.replace(/[,\s]+$/, '').replace(POLA.kodePosAkhir, ' ');
    }
  }

  // 4. Klasifikasikan segmen per koma / titik-koma / baris baru.
  const segmen = teks
    .split(/[,;\n]+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const takDikenal = [];
  for (const seg of segmen) {
    let m;
    // "Kota Batam Kepulauan Riau" tanpa koma: pecah sebelum pola kota
    // menelan nama provinsi ke dalam nama kota.
    const mKotaAwal = seg.match(POLA.kota);
    if (mKotaAwal && !hasil.kota && !deteksiProvinsiDariKota(mKotaAwal[2])
      && pecahKotaProvinsi(seg, hasil)) {
      continue;
    }
    if ((m = seg.match(POLA.kelurahan)) && !hasil.kelurahan) {
      hasil.kelurahan = rapikan(m[1]);
    } else if ((m = seg.match(POLA.kecamatan)) && !hasil.kecamatan) {
      hasil.kecamatan = rapikan(m[1]);
    } else if ((m = seg.match(POLA.kota)) && !hasil.kota) {
      hasil.jenisKota = /^kab/i.test(m[1]) ? 'Kabupaten' : 'Kota';
      hasil.kota = rapikan(m[2]);
    } else if ((m = seg.match(POLA.provinsiLabel)) && !hasil.provinsi) {
      const p = cariProvinsi(m[1]);
      hasil.provinsi = p ? p.nama : rapikan(m[1]);
    } else if (cariProvinsi(seg) && !hasil.provinsi) {
      // "Yogyakarta"/"Jambi" bisa kota sekaligus provinsi: bila kota
      // belum terisi, perlakukan sebagai kota (provinsi ikut terisi).
      if (!hasil.kota && deteksiProvinsiDariKota(seg)) {
        hasil.kota = rapikan(seg);
        hasil.provinsi = deteksiProvinsiDariKota(seg);
      } else {
        hasil.provinsi = cariProvinsi(seg).nama;
      }
    } else if ((m = seg.match(POLA.jalan)) && !hasil.jalan) {
      hasil.jalan = `Jalan ${rapikan(m[1])}`;
    } else if ((m = seg.match(POLA.gang)) && !hasil.gang) {
      hasil.gang = rapikan(m[1]);
    } else if ((m = seg.match(POLA.kampung)) && !hasil.jalan) {
      hasil.jalan = `Kampung ${rapikan(m[1])}`;
    } else if ((m = seg.match(POLA.patokanKata)) && !hasil.patokan) {
      hasil.patokan = seg.trim();
    } else if (cariProvinsi(seg) && hasil.provinsi === cariProvinsi(seg).nama) {
      // Provinsi yang sama disebut dua kali (mis. "Yogyakarta, DI Yogyakarta").
    } else if (deteksiProvinsiDariKota(seg) && !hasil.kota) {
      hasil.kota = rapikan(seg);
    } else if (!hasil.kota && !hasil.provinsi && pecahKotaProvinsi(seg, hasil)) {
      // "Kota Batam Kepulauan Riau" / "Bandung Jawa Barat" tanpa koma.
    } else {
      takDikenal.push(seg);
    }
  }

  // 5. Segmen tak dikenal: yang pertama jadi jalan (pola alamat ID),
  //    sisanya jujur masuk `sisa`.
  for (const seg of takDikenal) {
    if (!hasil.jalan) hasil.jalan = rapikan(seg);
    else hasil.sisa.push(seg);
  }

  // 6. Nomor & blok bisa menempel di jalan atau berdiri di sisa.
  const sumberNomor = [hasil.jalan, hasil.gang, ...hasil.sisa].filter(Boolean);
  for (const sumber of sumberNomor) {
    if (!hasil.nomor) {
      const m = sumber.match(POLA.nomor);
      if (m) hasil.nomor = m[1].replace(/\s+/g, '');
    }
    if (!hasil.blok) {
      const m = sumber.match(POLA.blok);
      if (m) hasil.blok = m[1].replace(/\s+/g, '').toUpperCase();
    }
  }
  if (hasil.jalan) {
    hasil.jalan = hasil.jalan
      .replace(POLA.nomor, '')
      .replace(POLA.blok, '')
      .replace(/\s+/g, ' ')
      .replace(/[\s,]+$/, '')
      .trim();
    if (!hasil.jalan) delete hasil.jalan;
  }
  if (hasil.gang) {
    hasil.gang = hasil.gang.replace(POLA.nomor, '').replace(/\s+/g, ' ').trim();
    if (!hasil.gang) delete hasil.gang;
  }
  hasil.sisa = hasil.sisa.filter((s) => {
    const bersih = s.replace(POLA.nomor, '').replace(POLA.blok, '').trim();
    return bersih.length > 0;
  });

  // 7. Provinsi dari kota bila belum ada; rapikan nama kota dari dataset.
  if (!hasil.provinsi && hasil.kota) {
    hasil.provinsi = deteksiProvinsiDariKota(hasil.kota);
    if (!hasil.provinsi) delete hasil.provinsi;
  }
  if (hasil.kota && kunci(hasil.kota) === 'jogja') hasil.kota = 'Yogyakarta';
  if (hasil.kota && kunci(hasil.kota) === 'solo') hasil.kota = 'Surakarta';
  if (hasil.kota && kunci(hasil.kota) === 'tangsel') hasil.kota = 'Tangerang Selatan';

  hasil.lengkap = Boolean(
    (hasil.jalan || hasil.gang) && hasil.kota && hasil.provinsi && hasil.kodePos,
  );
  return hasil;
}

module.exports = { parseAlamat, rapikan };
