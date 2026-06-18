export interface User {
  id: number;
  nama: string;
  email: string;
  jurusan?: string;
  role: 'siswa' | 'perusahaan' | 'sekolah';
  foto?: string;
  cv_file?: string;
  nis_nim?: string;
}

export interface Company {
  id: number;
  user_id: number;
  nama_perusahaan: string;
  email: string;
  alamat?: string;
  deskripsi?: string;
  logo?: string;
  isVerified?: boolean; // Verifikasi perusahaan
  status_verifikasi?: 'pending' | 'verified' | 'rejected'; // State lebih detail untuk proses pencatatan sekolah
}

export interface Internship {
  id: number;
  company_id: number;
  nama_perusahaan: string;
  logo?: string;
  judul: string;
  bidang: string;
  lokasi: string;
  deskripsi: string;
  created_at: string;
  kuota?: number; // Kuota lowongan (maksimum siswa yang diterima)
}

export interface Review {
  id: number;
  company_id: number;
  nama_siswa: string;
  rating: number; // 1-5 bintang
  komentar: string;
  tanggal: string;
}

export interface Application {
  id: number;
  internship_id: number;
  user_id: number;
  nama_siswa: string;
  email_siswa: string;
  jurusan: string;
  foto_siswa?: string;
  cv_file?: string;
  judul_lowongan: string;
  bidang_lowongan: string;
  nama_perusahaan: string;
  status: 'pending' | 'accepted' | 'rejected';
  tanggal: string;
}

export interface SuratPengantar {
  id: number;
  siswa_id: number;
  nama_siswa: string;
  nis: string;
  perusahaan_id: number;
  nama_perusahaan: string;
  nomor_surat: string;
  tanggal_dibuat: string;
  ttd_koordinator: string;
  status: 'active' | 'archived';
  isSigned: boolean;
}

export interface SuratPenerimaan {
  id: number;
  application_id: number;
  nama_siswa: string;
  nama_perusahaan: string;
  nomor_surat: string;
  tanggal_penerimaan: string;
  tanggal_mulai: string;
  durasi_bulan: number;
  ttd_pimpinan: string;
  file_url?: string;
}
