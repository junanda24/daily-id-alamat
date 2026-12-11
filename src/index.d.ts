export interface Alamat {
  jalan?: string;
  nomor?: string;
  blok?: string;
  gang?: string;
  rt?: string;
  rw?: string;
  kelurahan?: string;
  kecamatan?: string;
  kota?: string;
  jenisKota?: 'Kota' | 'Kabupaten';
  provinsi?: string;
  kodePos?: string;
  patokan?: string;
  /** Segmen yang tidak dikenali parser, apa adanya. */
  sisa: string[];
  /** true bila jalan, kota, provinsi, dan kode pos semua ada. */
  lengkap: boolean;
}

export interface Provinsi {
  nama: string;
  /** Kode wilayah Kemendagri, mis. '32' untuk Jawa Barat. */
  kodeWilayah: string;
  singkatan: string;
  ibuKota: string;
  /** Rentang alokasi kode pos [min, maks]. Bisa tumpang tindih antarprovinsi. */
  rentangKodePos: Array<[number, number]>;
  alias: string[];
}

export interface HasilCekKodePos {
  kodePos: string;
  valid: boolean;
  zona?: string;
  provinsiKandidat: string[];
  provinsi?: string;
  cocok?: boolean;
}

export interface HasilValidasi {
  valid: boolean;
  masalah: string[];
  peringatan: string[];
}

export interface OpsiFormat {
  gaya?: 'lengkap' | 'singkat' | 'label';
  hurufBesar?: boolean;
}

export declare function parseAlamat(input: string): Alamat;
export declare function formatAlamat(alamat: Partial<Alamat>, opsi?: OpsiFormat): string;
export declare function normalisasiAlamat(teks: string, opsi?: OpsiFormat): string;
export declare function validasiAlamat(alamat: Partial<Alamat>): HasilValidasi;
export declare function cekKodePos(kodePos: string, provinsi?: string): HasilCekKodePos;
export declare function provinsiDariKodePos(kodePos: string): string[];
export declare function cariProvinsi(nama: string): Provinsi | undefined;
export declare function daftarProvinsi(): Provinsi[];
export declare function deteksiProvinsiDariKota(kota: string): string | undefined;
