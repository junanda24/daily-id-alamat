#!/usr/bin/env node
'use strict';

const {
  parseAlamat,
  formatAlamat,
  cekKodePos,
  validasiAlamat,
  daftarProvinsi,
} = require('../src/index.cjs');

const BANTUAN = `id-alamat — parser & validator alamat Indonesia

Pemakaian:
  id-alamat parse "<alamat>"          Urai alamat jadi JSON terstruktur
  id-alamat format "<alamat>"         Rapikan alamat (gaya lengkap)
  id-alamat label "<alamat>"          Format label pengiriman (huruf besar)
  id-alamat cek <kodepos> [provinsi]  Cek kode pos & kecocokan provinsi
  id-alamat provinsi                  Daftar 38 provinsi + rentang kode pos
  id-alamat --help                    Bantuan ini

Tanpa argumen alamat, teks dibaca dari stdin:
  echo "Jl. Merdeka No. 12, Kota Bandung, Jawa Barat 40115" | id-alamat parse
`;

function bacaStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => resolve(data.trim()));
  });
}

async function main() {
  const [perintah, ...sisa] = process.argv.slice(2);

  if (!perintah || perintah === '--help' || perintah === '-h') {
    process.stdout.write(BANTUAN);
    return;
  }

  if (perintah === 'provinsi') {
    for (const p of daftarProvinsi()) {
      const rentang = p.rentangKodePos
        .map(([min, maks]) => `${min}-${maks}`)
        .join(', ');
      process.stdout.write(`${p.kodeWilayah}  ${p.nama} (${p.singkatan}) — ibu kota ${p.ibuKota} — kode pos ${rentang}\n`);
    }
    return;
  }

  if (perintah === 'cek') {
    const [kodePos, ...provinsiKata] = sisa;
    if (!kodePos) {
      process.stderr.write('Pemakaian: id-alamat cek <kodepos> [provinsi]\n');
      process.exitCode = 2;
      return;
    }
    const hasil = cekKodePos(kodePos, provinsiKata.join(' ') || undefined);
    process.stdout.write(`${JSON.stringify(hasil, null, 2)}\n`);
    if (!hasil.valid || hasil.cocok === false) process.exitCode = 1;
    return;
  }

  if (['parse', 'format', 'label'].includes(perintah)) {
    const teks = sisa.join(' ').trim() || (await bacaStdin());
    if (!teks) {
      process.stderr.write(`Pemakaian: id-alamat ${perintah} "<alamat>"\n`);
      process.exitCode = 2;
      return;
    }
    const alamat = parseAlamat(teks);
    if (perintah === 'parse') {
      process.stdout.write(`${JSON.stringify({ ...alamat, validasi: validasiAlamat(alamat) }, null, 2)}\n`);
    } else if (perintah === 'format') {
      process.stdout.write(`${formatAlamat(alamat)}\n`);
    } else {
      process.stdout.write(`${formatAlamat(alamat, { gaya: 'label', hurufBesar: true })}\n`);
    }
    return;
  }

  process.stderr.write(`Perintah tidak dikenal: ${perintah}\n\n${BANTUAN}`);
  process.exitCode = 2;
}

main();
