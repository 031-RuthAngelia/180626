import { User, Company, Internship, Application, Review } from './types';

export const SEED_USERS: User[] = [
  {
    id: 1,
    nama: 'Ahmad Fauzi',
    email: 'ahmad@siswa.com',
    jurusan: 'Rekayasa Perangkat Lunak',
    role: 'siswa',
    nis_nim: '99401726',
  },
  {
    id: 2,
    nama: 'Agus Setiawan',
    email: 'agus@perusahaan.com',
    role: 'perusahaan',
    nis_nim: '19720815',
  },
  {
    id: 3,
    nama: 'Drs. Budi Utomo, M.Pd (Koordinator Hubin)',
    email: 'sekolah@sekolah.com',
    role: 'sekolah',
    nis_nim: '19850912',
  }
];

export const SEED_COMPANIES: Company[] = [
  {
    id: 1,
    user_id: 2,
    nama_perusahaan: 'PT Solusi Teknologi Nusantara',
    email: 'recruitment@solusitekno.com',
    alamat: 'Jl. Jenderal Sudirman No. 45, Jakarta Selatan',
    deskripsi: 'Perusahaan teknologi yang fokus pada pengembangan aplikasi web, software as a service, dan solusi digital kreatif.',
    isVerified: true,
    status_verifikasi: 'verified',
  },
  {
    id: 2,
    user_id: 99, // dummy company
    nama_perusahaan: 'CV Karya Global Industri',
    email: 'contact@karyaglobal.id',
    alamat: 'Kawasan Industri Pulogadung Blok C, Jakarta Timur',
    deskripsi: 'Bergerak di bidang fabrikasi part mesin manufaktur dan perakitan panel otomotif skala nasional.',
    isVerified: false,
    status_verifikasi: 'pending',
  }
];

export const SEED_INTERNSHIPS: Internship[] = [
  {
    id: 1,
    company_id: 1,
    nama_perusahaan: 'PT Solusi Teknologi Nusantara',
    judul: 'Web Developer Intern',
    bidang: 'IT / Software',
    lokasi: 'Jakarta Selatan (Hybrid)',
    deskripsi: 'Kami mencari Web Developer Intern yang antusias mempelajari React, TypeScript, PHP, dan Tailwind CSS. Anda akan ikut membantu menguji serta membuat fitur baru di ekosistem kami.',
    created_at: '2026-06-12T10:00:00Z',
    kuota: 3
  },
  {
    id: 2,
    company_id: 1,
    nama_perusahaan: 'PT Solusi Teknologi Nusantara',
    judul: 'UI/UX Designer Intern',
    bidang: 'Design & Kreatif',
    lokasi: 'Remote',
    deskripsi: 'Membantu mendesain interface web kustom, melakukan mockup pengguna, dan analisis pengalaman pengguna.',
    created_at: '2026-06-13T14:30:00Z',
    kuota: 2
  },
  {
    id: 3,
    company_id: 2,
    nama_perusahaan: 'CV Karya Global Industri',
    judul: 'Teknisi Perakitan Panel',
    bidang: 'Teknik / Otomotif',
    lokasi: 'Jakarta Timur (On-Site)',
    deskripsi: 'Membantu instalasi kelistrikan panel manufaktur, melakukan perakitan mekanis dasar, dan quality control.',
    created_at: '2026-06-14T09:00:00Z',
    kuota: 4
  }
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 1,
    company_id: 1,
    nama_siswa: 'Ahmad Fauzi',
    rating: 5,
    komentar: 'Sangat direkomendasikan untuk jurusan RPL! Mentornya berpengalaman dan penyabar, fasilitas kantor modern, dan dapet upah saku makan harian.',
    tanggal: '2026-06-14'
  },
  {
    id: 2,
    company_id: 1,
    nama_siswa: 'Andi Wijaya',
    rating: 4,
    komentar: 'Secara umum sangat bagus dan terstruktur. Pembelajaran yang intensif, hanya saja load kerjanya lumayan padat untuk hitungan anak magang.',
    tanggal: '2026-06-15'
  }
];

export const SEED_APPLICATIONS: Application[] = [
  {
    id: 1,
    internship_id: 1,
    user_id: 1,
    nama_siswa: 'Ahmad Fauzi',
    email_siswa: 'ahmad@siswa.com',
    jurusan: 'Rekayasa Perangkat Lunak',
    judul_lowongan: 'Web Developer Intern',
    bidang_lowongan: 'IT / Software',
    nama_perusahaan: 'PT Solusi Teknologi Nusantara',
    status: 'accepted',
    tanggal: '2026-06-12'
  }
];
