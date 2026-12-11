'use strict';

/**
 * Data referensi statis.
 *
 * Rentang kode pos = rentang ALOKASI per provinsi dari nomor.net
 * "Kode POS 2026" (sumber Kepmendagri No. 100.1.1-6117/2022 dan
 * Permendagri No. 58/2021), diakses 2026-12-12. Beberapa rentang memang
 * tumpang tindih (Riau/Kepulauan Riau di 29xxx, provinsi-provinsi Papua
 * hasil pemekaran) — itu kondisi nyata alokasinya, bukan bug data.
 *
 * Kode wilayah = kode provinsi Kemendagri (Papua Barat Daya = 96).
 */

// [nama, kodeWilayah, singkatan, ibuKota, [[minKodePos, maksKodePos], ...], aliasLain]
const PROVINSI = [
  ['Aceh', '11', 'Aceh', 'Banda Aceh', [[23000, 24999]], ['nad', 'nanggroe aceh darussalam']],
  ['Sumatera Utara', '12', 'Sumut', 'Medan', [[20000, 22999]], ['sumut']],
  ['Sumatera Barat', '13', 'Sumbar', 'Padang', [[25000, 27999]], ['sumbar']],
  ['Riau', '14', 'Riau', 'Pekanbaru', [[28000, 29999]], []],
  ['Jambi', '15', 'Jambi', 'Jambi', [[36000, 37999]], []],
  ['Sumatera Selatan', '16', 'Sumsel', 'Palembang', [[30000, 32999]], ['sumsel']],
  ['Bengkulu', '17', 'Bengkulu', 'Bengkulu', [[38000, 39999]], []],
  ['Lampung', '18', 'Lampung', 'Bandar Lampung', [[34000, 35999]], []],
  ['Kepulauan Bangka Belitung', '19', 'Babel', 'Pangkalpinang', [[33000, 33999]], ['babel', 'bangka belitung']],
  ['Kepulauan Riau', '21', 'Kepri', 'Tanjungpinang', [[29000, 29999]], ['kepri']],
  ['DKI Jakarta', '31', 'DKI', 'Jakarta', [[10000, 14999]], ['jakarta', 'dki', 'daerah khusus ibukota jakarta', 'daerah khusus jakarta']],
  ['Jawa Barat', '32', 'Jabar', 'Bandung', [[16000, 17999], [40000, 46999]], ['jabar']],
  ['Jawa Tengah', '33', 'Jateng', 'Semarang', [[50000, 54999], [56000, 59999]], ['jateng']],
  ['DI Yogyakarta', '34', 'DIY', 'Yogyakarta', [[55000, 55999]], ['diy', 'daerah istimewa yogyakarta', 'yogyakarta', 'jogja']],
  ['Jawa Timur', '35', 'Jatim', 'Surabaya', [[60000, 69999]], ['jatim']],
  ['Banten', '36', 'Banten', 'Serang', [[15000, 15999], [42000, 42999]], []],
  ['Bali', '51', 'Bali', 'Denpasar', [[80000, 82999]], []],
  ['Nusa Tenggara Barat', '52', 'NTB', 'Mataram', [[83000, 84999]], ['ntb']],
  ['Nusa Tenggara Timur', '53', 'NTT', 'Kupang', [[85000, 87999]], ['ntt']],
  ['Kalimantan Barat', '61', 'Kalbar', 'Pontianak', [[78000, 79999]], ['kalbar']],
  ['Kalimantan Tengah', '62', 'Kalteng', 'Palangka Raya', [[73000, 74999]], ['kalteng']],
  ['Kalimantan Selatan', '63', 'Kalsel', 'Banjarmasin', [[70000, 72999]], ['kalsel']],
  ['Kalimantan Timur', '64', 'Kaltim', 'Samarinda', [[75100, 76299], [77300, 77399]], ['kaltim']],
  ['Kalimantan Utara', '65', 'Kaltara', 'Tanjung Selor', [[77100, 77299], [77400, 77599]], ['kaltara']],
  ['Sulawesi Utara', '71', 'Sulut', 'Manado', [[95000, 95999]], ['sulut']],
  ['Sulawesi Tengah', '72', 'Sulteng', 'Palu', [[94000, 94999]], ['sulteng']],
  ['Sulawesi Selatan', '73', 'Sulsel', 'Makassar', [[90100, 91299], [91600, 92999]], ['sulsel']],
  ['Sulawesi Tenggara', '74', 'Sultra', 'Kendari', [[93000, 93999]], ['sultra']],
  ['Gorontalo', '75', 'Gorontalo', 'Gorontalo', [[96000, 96999]], []],
  ['Sulawesi Barat', '76', 'Sulbar', 'Mamuju', [[91300, 91599]], ['sulbar']],
  ['Maluku', '81', 'Maluku', 'Ambon', [[97100, 97699]], []],
  ['Maluku Utara', '82', 'Malut', 'Sofifi', [[97700, 97899]], ['malut']],
  ['Papua', '91', 'Papua', 'Jayapura', [[98500, 99499]], []],
  ['Papua Barat', '92', 'Papua Barat', 'Manokwari', [[98000, 98399]], []],
  ['Papua Selatan', '93', 'Papua Selatan', 'Merauke', [[99600, 99899]], []],
  ['Papua Tengah', '94', 'Papua Tengah', 'Nabire', [[98700, 99999]], []],
  ['Papua Pegunungan', '95', 'Papua Pegunungan', 'Wamena', [[99000, 99999]], []],
  ['Papua Barat Daya', '96', 'Papua Barat Daya', 'Sorong', [[98200, 98499]], []],
].map(([nama, kodeWilayah, singkatan, ibuKota, rentangKodePos, alias]) => ({
  nama,
  kodeWilayah,
  singkatan,
  ibuKota,
  rentangKodePos,
  alias,
}));

/** Zona digit pertama kode pos (Wikipedia: Daftar kode pos di Indonesia). */
const ZONA_KODE_POS = {
  1: 'Jakarta dan sekitarnya (Jabodetabek)',
  2: 'Aceh, Sumatera Utara, Sumatera Barat, Riau, Kepulauan Riau',
  3: 'Bengkulu, Jambi, Kepulauan Bangka Belitung, Sumatera Selatan, Lampung',
  4: 'Banten dan Jawa Barat',
  5: 'Jawa Tengah dan DI Yogyakarta',
  6: 'Jawa Timur',
  7: 'Kalimantan',
  8: 'Bali dan Nusa Tenggara',
  9: 'Sulawesi, Maluku, dan Papua',
};

/**
 * Kota/kabupaten yang dikenali parser -> provinsi.
 * Ibu kota provinsi + kota-kota besar. Nama yang ambigu antarprovinsi
 * sengaja tidak dimasukkan (mis. "Sukabumi" kota/kab sama-sama Jabar,
 * aman; "Banjar" ada di Jabar dan Kalsel, tidak dimasukkan).
 */
const KOTA_KE_PROVINSI = {
  // Sumatera
  'banda aceh': 'Aceh', lhokseumawe: 'Aceh', langsa: 'Aceh', sabang: 'Aceh', subulussalam: 'Aceh',
  medan: 'Sumatera Utara', binjai: 'Sumatera Utara', 'pematang siantar': 'Sumatera Utara',
  'tebing tinggi': 'Sumatera Utara', sibolga: 'Sumatera Utara', 'tanjung balai': 'Sumatera Utara',
  'padang sidempuan': 'Sumatera Utara', gunungsitoli: 'Sumatera Utara', 'deli serdang': 'Sumatera Utara', langkat: 'Sumatera Utara', karo: 'Sumatera Utara',
  padang: 'Sumatera Barat', bukittinggi: 'Sumatera Barat', payakumbuh: 'Sumatera Barat',
  solok: 'Sumatera Barat', pariaman: 'Sumatera Barat', 'padang panjang': 'Sumatera Barat',
  sawahlunto: 'Sumatera Barat',
  pekanbaru: 'Riau', dumai: 'Riau', bengkalis: 'Riau', kampar: 'Riau', siak: 'Riau',
  jambi: 'Jambi', 'sungai penuh': 'Jambi', 'muaro jambi': 'Jambi',
  palembang: 'Sumatera Selatan', lubuklinggau: 'Sumatera Selatan', prabumulih: 'Sumatera Selatan',
  'pagar alam': 'Sumatera Selatan', banyuasin: 'Sumatera Selatan',
  bengkulu: 'Bengkulu',
  'bandar lampung': 'Lampung', metro: 'Lampung', 'lampung selatan': 'Lampung',
  'lampung tengah': 'Lampung', 'lampung utara': 'Lampung', 'lampung timur': 'Lampung',
  pangkalpinang: 'Kepulauan Bangka Belitung', 'pangkal pinang': 'Kepulauan Bangka Belitung',
  batam: 'Kepulauan Riau', tanjungpinang: 'Kepulauan Riau', 'tanjung pinang': 'Kepulauan Riau',
  karimun: 'Kepulauan Riau', bintan: 'Kepulauan Riau', lingga: 'Kepulauan Riau',
  // Jawa
  jakarta: 'DKI Jakarta', 'jakarta selatan': 'DKI Jakarta', 'jakarta timur': 'DKI Jakarta',
  'jakarta barat': 'DKI Jakarta', 'jakarta utara': 'DKI Jakarta', 'jakarta pusat': 'DKI Jakarta',
  bandung: 'Jawa Barat', bogor: 'Jawa Barat', depok: 'Jawa Barat', bekasi: 'Jawa Barat',
  cirebon: 'Jawa Barat', sukabumi: 'Jawa Barat', tasikmalaya: 'Jawa Barat', cimahi: 'Jawa Barat',
  garut: 'Jawa Barat', cianjur: 'Jawa Barat', karawang: 'Jawa Barat', purwakarta: 'Jawa Barat',
  subang: 'Jawa Barat', indramayu: 'Jawa Barat', majalengka: 'Jawa Barat', kuningan: 'Jawa Barat',
  ciamis: 'Jawa Barat', sumedang: 'Jawa Barat', 'bandung barat': 'Jawa Barat',
  semarang: 'Jawa Tengah', surakarta: 'Jawa Tengah', solo: 'Jawa Tengah', magelang: 'Jawa Tengah',
  pekalongan: 'Jawa Tengah', tegal: 'Jawa Tengah', salatiga: 'Jawa Tengah', cilacap: 'Jawa Tengah',
  banyumas: 'Jawa Tengah', purwokerto: 'Jawa Tengah', kudus: 'Jawa Tengah', jepara: 'Jawa Tengah',
  pati: 'Jawa Tengah', rembang: 'Jawa Tengah', klaten: 'Jawa Tengah', boyolali: 'Jawa Tengah',
  sragen: 'Jawa Tengah', wonogiri: 'Jawa Tengah', kebumen: 'Jawa Tengah', brebes: 'Jawa Tengah',
  yogyakarta: 'DI Yogyakarta', jogja: 'DI Yogyakarta', sleman: 'DI Yogyakarta',
  bantul: 'DI Yogyakarta', 'kulon progo': 'DI Yogyakarta', 'gunung kidul': 'DI Yogyakarta',
  surabaya: 'Jawa Timur', malang: 'Jawa Timur', kediri: 'Jawa Timur', madiun: 'Jawa Timur',
  mojokerto: 'Jawa Timur', pasuruan: 'Jawa Timur', probolinggo: 'Jawa Timur', blitar: 'Jawa Timur',
  batu: 'Jawa Timur', sidoarjo: 'Jawa Timur', gresik: 'Jawa Timur', lamongan: 'Jawa Timur',
  tuban: 'Jawa Timur', bojonegoro: 'Jawa Timur', jember: 'Jawa Timur', banyuwangi: 'Jawa Timur',
  tulungagung: 'Jawa Timur', nganjuk: 'Jawa Timur', ponorogo: 'Jawa Timur', magetan: 'Jawa Timur',
  ngawi: 'Jawa Timur', pacitan: 'Jawa Timur', situbondo: 'Jawa Timur', bondowoso: 'Jawa Timur',
  lumajang: 'Jawa Timur', sampang: 'Jawa Timur', pamekasan: 'Jawa Timur', sumenep: 'Jawa Timur',
  bangkalan: 'Jawa Timur', jombang: 'Jawa Timur',
  serang: 'Banten', tangerang: 'Banten', 'tangerang selatan': 'Banten', tangsel: 'Banten',
  cilegon: 'Banten', lebak: 'Banten', pandeglang: 'Banten',
  // Bali & Nusa Tenggara
  denpasar: 'Bali', badung: 'Bali', gianyar: 'Bali', tabanan: 'Bali', buleleng: 'Bali',
  singaraja: 'Bali', karangasem: 'Bali', klungkung: 'Bali', bangli: 'Bali', jembrana: 'Bali',
  mataram: 'Nusa Tenggara Barat', bima: 'Nusa Tenggara Barat', 'lombok barat': 'Nusa Tenggara Barat',
  'lombok tengah': 'Nusa Tenggara Barat', 'lombok timur': 'Nusa Tenggara Barat',
  'lombok utara': 'Nusa Tenggara Barat', sumbawa: 'Nusa Tenggara Barat', dompu: 'Nusa Tenggara Barat',
  kupang: 'Nusa Tenggara Timur', ende: 'Nusa Tenggara Timur', maumere: 'Nusa Tenggara Timur',
  manggarai: 'Nusa Tenggara Timur', belu: 'Nusa Tenggara Timur',
  // Kalimantan
  pontianak: 'Kalimantan Barat', singkawang: 'Kalimantan Barat', 'kubu raya': 'Kalimantan Barat', mempawah: 'Kalimantan Barat', sambas: 'Kalimantan Barat',
  'palangka raya': 'Kalimantan Tengah', palangkaraya: 'Kalimantan Tengah',
  sampit: 'Kalimantan Tengah', 'kotawaringin timur': 'Kalimantan Tengah',
  'kotawaringin barat': 'Kalimantan Tengah',
  banjarmasin: 'Kalimantan Selatan', banjarbaru: 'Kalimantan Selatan', martapura: 'Kalimantan Selatan',
  'tanah laut': 'Kalimantan Selatan', 'hulu sungai tengah': 'Kalimantan Selatan',
  samarinda: 'Kalimantan Timur', balikpapan: 'Kalimantan Timur', bontang: 'Kalimantan Timur',
  'kutai kartanegara': 'Kalimantan Timur', tenggarong: 'Kalimantan Timur',
  'penajam paser utara': 'Kalimantan Timur', berau: 'Kalimantan Timur',
  'tanjung selor': 'Kalimantan Utara', tarakan: 'Kalimantan Utara', bulungan: 'Kalimantan Utara',
  nunukan: 'Kalimantan Utara', malinau: 'Kalimantan Utara',
  // Sulawesi
  manado: 'Sulawesi Utara', bitung: 'Sulawesi Utara', tomohon: 'Sulawesi Utara',
  kotamobagu: 'Sulawesi Utara', minahasa: 'Sulawesi Utara',
  palu: 'Sulawesi Tengah', luwuk: 'Sulawesi Tengah', 'banggai': 'Sulawesi Tengah',
  donggala: 'Sulawesi Tengah', poso: 'Sulawesi Tengah', 'toli-toli': 'Sulawesi Tengah',
  makassar: 'Sulawesi Selatan', parepare: 'Sulawesi Selatan', 'pare-pare': 'Sulawesi Selatan',
  palopo: 'Sulawesi Selatan', gowa: 'Sulawesi Selatan', maros: 'Sulawesi Selatan',
  bone: 'Sulawesi Selatan', bulukumba: 'Sulawesi Selatan', takalar: 'Sulawesi Selatan',
  kendari: 'Sulawesi Tenggara', 'bau-bau': 'Sulawesi Tenggara', baubau: 'Sulawesi Tenggara',
  kolaka: 'Sulawesi Tenggara', konawe: 'Sulawesi Tenggara',
  gorontalo: 'Gorontalo',
  mamuju: 'Sulawesi Barat', majene: 'Sulawesi Barat', 'polewali mandar': 'Sulawesi Barat',
  // Maluku & Papua
  ambon: 'Maluku', tual: 'Maluku',
  ternate: 'Maluku Utara', tidore: 'Maluku Utara', sofifi: 'Maluku Utara',
  jayapura: 'Papua', sentani: 'Papua', biak: 'Papua', 'biak numfor': 'Papua',
  manokwari: 'Papua Barat', fakfak: 'Papua Barat', 'fak-fak': 'Papua Barat',
  merauke: 'Papua Selatan',
  nabire: 'Papua Tengah', timika: 'Papua Tengah', mimika: 'Papua Tengah',
  wamena: 'Papua Pegunungan', 'jayawijaya': 'Papua Pegunungan',
  sorong: 'Papua Barat Daya', 'raja ampat': 'Papua Barat Daya',
};

module.exports = { PROVINSI, ZONA_KODE_POS, KOTA_KE_PROVINSI };
