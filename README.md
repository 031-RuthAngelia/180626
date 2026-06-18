# PKL Connect Lite 💼✨
**Platform Pencarian & Pengujian Tempat PKL / Magang Sekolah Terpadu**

PKL Connect Lite adalah platform portal modern berbasis React, Vite, dan Tailwind CSS yang dirancang khusus untuk menghubungkan siswa SMK/SMA/Universitas dengan berbagai instansi perusahaan mitra industri. Platform ini mempermudah proses pencarian, pendaftaran, dan pengelolaan Praktek Kerja Lapangan (PKL)/Magang secara digital dan terstruktur.

---

## 📌 Detail & Deskripsi Proyek
Proyek ini mengusung pendekatan **Single-Page Application (SPA)** berkinerja tinggi, dilengkapi dengan sistem persistensi data reaktif berbasis `localStorage` browser. Platform ini mendefinisikan sistem multi-peran (*Multi-Role Dashboard*) untuk menghadirkan alur operasional terintegrasi:

1. **Siswa (Student Portal)**: Kemudahan pencarian posisi magang, eksplorasi detail lowongan, pengelolaan profil/CV secara instan, serta integrasi impor data awan.
2. **Perusahaan (Mitra Industri)**: Efisiensi rekrutmen mulai dari penerbitan lowongan, pembagian kualifikasi tugas, manajemen seleksi pelamar masuk, hingga ekspor data pelamar langsung ke Google Drive.

---

## 📂 Struktur Folder Proyek
Platform dirancang modular guna memastikan skalabilitas tinggi dan kemudahan pemeliharaan kode:

```text
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx             # Panel navigasi samping responsif (Desktop & Mobile)
│   │   ├── LoginRegister.tsx       # Autentikasi Login, Registrasi, dan Demo Notice
│   │   ├── SiswaDashboard.tsx      # Dashboard beranda khusus Siswa (Statistik & Feed)
│   │   ├── SiswaApplications.tsx   # Daftar & pelacakan status lamaran aktif siswa
│   │   ├── PerusahaanDashboard.tsx  # Dashboard beranda khusus Perusahaan (Statistik Pelamar)
│   │   ├── ApplicantsTrack.tsx     # Manajemen seleksi pelamar masuk & filter status
│   │   ├── JobsList.tsx            # Modul CRUD Lowongan Pekerjaan (Tampil, Buat, Edit, Hapus)
│   │   └── UserProfile.tsx         # Manajemen setelan profil pengguna & upload berkas
│   ├── lib/
│   │   └── googleDrive.ts          # Integrasi API Google Drive & Hubungan OAuth 2.0
│   ├── App.tsx               # Wrapper Utama, Router Halaman, & Arsitektur Manajemen State
│   ├── main.tsx              # Entry-point bootstrap rendering aplikasi React
│   ├── types.ts              # Pendefinisian Type Safety / Interfaces TypeScript
│   ├── seedData.ts           # Data seed awal simulasi (Siswa, Perusahaan, & Lowongan)
│   └── index.css             # Import Tailwind standar & setelan font global
├── metadata.json             # Pengenal identitas aplikasi di AI Studio
├── package.json              # Daftar pustaka serta perintah script manajemen server
└── index.html                # Kerangka induk index file website
```

---

## 🗺️ Struktur Menu Navigasi Aplikasi Magang

Berikut adalah cetak biru susunan menu navigasi utama aplikasi magang PKL Connect Lite:

### **1. DASHBOARD**
- **Ringkasan aktivitas magang**: Menyajikan grafik ringkas keaktifan, total lamaran, status verifikasi berkas, dan indikator penting magang.
- **Status kehadiran hari ini**: Widget cepat di dashboard penunjuk waktu kehadiran kerja harian siswa (Check-in/Check-out).
- **Progress tugas/proyek**: Visual tracking perkembangan kualifikasi tugas magang aktif yang diberikan pembimbing.
- **Notifikasi penting**: Daftar peringatan masuk dari pihak Pembimbing / HRD Perusahaan mitra industri.
- **Quick access ke fitur utama**: Akses cepat menuju modul presensi harian, jurnal kegiatan, dan daftar lowongan aktif.

### **2. PROFIL & DATA DIRI**
- **Informasi pribadi**: Pengelolaan data lengkap siswa meliputi Nama Lengkap, NIS/NIM, Jurusan sekolah, Sekolah/Kampus asal, serta pas foto profil.
- **Data pembimbing magang**: Informasi kontak pembimbing internal sekolah dan supervisor industri tempat pelaksanaan magang.
- **Riwayat magang sebelumnya**: Catatan riwayat pengalaman kerja industri, proyek mandiri, atau pelatihan eksternal.
- **Sertifikat & dokumen pendukung**: Kolom penampung berkas sertifikat kompetensi keahlian dan dokumen administrasi pendukung.
- **Edit profil**: Fitur reaktif untuk pembaruan kredensial akun dan CV secara instan kapan saja.

### **3. ABSENSI & KEHADIRAN**
- **Check-in/Check-out harian**: Pencatatan kehadiran digital terintegrasi (dengan GPS koordinat / upload foto selfie kegiatan).
- **Kalender kehadiran**: Menampilkan visualisasi kalender reaktif status absen siswa (hadir, izin, sakit, alpa) per bulan.
- **Riwayat absensi bulanan**: Laporan rangkuman presensi harian siswa yang terdokumentasi rapi untuk dilaporkan ke sekolah.
- **Pengajuan izin/cuti**: Form digital yang mempermudah siswa mengajukan cuti atau masa ketidakhadiran disertai bukti pendukung.
- **Rekapitulasi kehadiran**: Statistik akumulatif pemenuhan jam kerja magang sebagai indikator kelayakan kelulusan.
- **Laporan keterlambatan**: Pencatatan otomatis waktu keterlambatan siswa berdasar batas toleransi jam masuk kerja.

### **4. TUGAS & PROYEK**
- **Daftar tugas**: Daftar instruksi bimbingan kerja dan penugasan proyek khusus dari supervisor industri.
- **Upload hasil pekerjaan/dokumentasi**: Fitur unggah dokumen laporan, file presentasi, atau link hasil pengerjaan tugas peserta magang.
- **Timeline deadline**: Penanda sisa tanggal penyelesaian tugas agar siswa dapat meyelesaikan pekerjaan tepat waktu.
- **Status progress tugas**: Pengelompokan status penyelesaian tugas secara real-time (*Pending*, *In Progress*, *Completed*).
- **Feedback dari pembimbing**: Kolom tinjauan nilai, koreksi, dan masukan bimbingan konstruktif dari pembimbing industri.
- **Galeri dokumentasi kegiatan**: Koleksi visual berupa foto/gambar dokumentasi proses pengerjaan proyek siswa.

### **5. JURNAL KEGIATAN**
- **Input jurnal harian/mingguan**: Pengisian logbook harian aktivitas kerja yang dilakukan di tempat magang.
- **Deskripsi aktivitas magang**: Rincian proses teknis kerja, kendala yang dihadapi, dan penyelesaian masalah harian.
- **Lampiran foto/video kegiatan**: Unggah bukti visual otentik aktivitas magang di industri kerja terkait.
- **Catatan pembelajaran**: Bagian penulisan refleksi teori kejuruan yang berhasil diterapkan di lapangan selama magang berlangsung.
- **Refleksi mingguan**: Resume mingguan mengenai insight baru, pemahaman tim, dan progres diri dari siswa.
- **Export laporan jurnal**: Tombol ekspor cepat logbook aktivitas menjadi laporan rapi berformat cetak / PDF.

### **6. BIMBINGAN & KOMUNIKASI**
- **Chat dengan pembimbing magang**: Sistem interaksi pesan instan interaktif dengan pembimbing sekolah maupun industri.
- **Forum diskusi internal**: Ruang diskusi kolaboratif antar sesama peserta magang dalam satu instansi perusahaan.
- **Jadwal bimbingan & konsultasi**: Kalender janji temu konsultasi draf laporan magang bersama pembimbing sekolah.
- **Riwayat bimbingan**: Rekam jejak topik pembahasan konsultasi dan catatan khusus koreksi naskah laporan yang disepakati.
- **Pengajuan pertanyaan**: Formulir tanya-jawab mandiri terkait kendala teknis penempatan magang.
- **Notifikasi pesan baru**: Indikator notifikasi reaktif tatkala memperoleh pesan bimbingan baru.

### **7. PENILAIAN & EVALUASI**
- **Penilaian dari pembimbing**: Form evaluasi penilaian terintegrasi kinerja siswa per periode (Penilaian Teknis & Non-Teknis).
- **Self-assessment**: Akses kuesioner evaluasi kinerja mandiri secara berkala untuk introspeksi diri siswa.
- **Evaluasi kompetensi**: Penilaian kecocokan skill hard & soft peserta magang di bidang kejuruan terkait.
- **Grafik perkembangan skill**: Visualisasi grafik interaktif untuk melacak peningkatan keahlian kerja selama durasi magang.
- **Feedback konstruktif**: Catatan saran pengembangan karir dari pembimbing profesional bagi siswa secara tertulis.
- **Riwayat penilaian**: Tempat pengarsipan transkrip nilai magang kumulatif sebagai prasyarat kelulusan.

### **8. DOKUMENTASI & LAPORAN**
- **Template laporan magang**: Panduan resmi dan berkas template penyusunan draf laporan pertanggungjawaban program PKL.
- **Upload laporan magang**: Form pengunggahan berkas draf laporan mingguan, bulanan, maupun laporan akhir berformat PDF.
- **Arsip dokumentasi kegiatan**: Penyimpanan berkas digital utama pendukung administrasi selama program magang berlangsung.
- **Foto-foto kegiatan magang**: Galeri foto terpilih yang menggambarkan profesionalitas kerja di tempat magang.
- **Video presentasi**: Lampiran video presentasi sidang magang / demo uji hasil pekerjaan (jika disyaratkan).
- **Download sertifikat**: Menu klaim dan cetak lembar sertifikat digital eksklusif berlisensi industri setelah sukses magang.

### **9. PENGATURAN**
- **Notifikasi settings**: Konfigurasi intensitas, suara, dan jenis pemberitahuan sistem yang ingin aktif.
- **Privasi akun**: Manajemen penyesuaian keamanan visibilitas kontak profil siswa untuk publik industri.
- **Ganti password**: Form pembaruan kata sandi lama menjadi sandi baru yang lebih aman.
- **Bahasa aplikasi**: Opsi penyesuaian multibahasa antarmuka (Default: Bahasa Indonesia).
- **Bantuan & FAQ**: Pertanyaan umum dan panduan mengatasi hambatan teknis aplikasi.
- **Tentang aplikasi**: Penjelasan detil versi terkini PKL Connect Lite, ketentuan layanan, dan info pembuat rilis.
- **Logout**: Tombol keluar akun digital demi keamanan akun.

---

## 🛠️ Fitur Tambahan yang Direkomendasikan

### **Untuk Pembimbing / Supervisor Industri:**
- **Dashboard monitoring siswa**: Dashboard lengkap untuk pemantauan menyeluruh siswa magang aktif di bawah bimbingannya.
- **Approval absensi**: Verifikasi persetujuan instan atas pengajuan izin, sakit, maupun validasi absensi harian kerja.
- **Pemberian tugas**: Form penyusunan detail tugas baru, target deadline, serta kriteria evaluasi tugas.
- **Penilaian online**: Skoring nilai teknis serta umpan balik tertulis langsung lewat formulir digital.
- **Tracking progress siswa**: Peninjauan jurnal harian dan pemenuhan grafik kualifikasi keahlian siswa secara langsung.

### **Fitur Teknis Unggulan:**
- **Multi-platform (Web + Mobile App)**: Menjamin fleksibilitas akses operasional di perangkat desktop maupun smartphone.
- **Real-time notification**: Notifikasi instan reaktif untuk pesan obrolan baru, status persetujuan absensi, hasil nilai, dsb.
- **Offline mode**: Dukungan penyimpanan offline reaktif lokal (`localStorage`) untuk menyiasati area blank-spot sinyal internet, data tersinkronisasi otomatis saat online kembali.
- **Cloud storage untuk dokumentasi**: Integrasi Google Drive / Google Workspace API secara mulus.
- **Export data ke PDF/Excel**: Mempermudah laporan cetak logbook jurnal dan daftar nilai siswa bimbingan.

### **Keamanan Sistem:**
- **Login terproteksi**: Otentifikasi terenskripsi berbasis kredensial unik NIS/NIM + Password.
- **Two-factor authentication (opsional)**: Lapisan keamanan verifikasi ganda login bagi akun pembimbing dan manajemen perusahaan.
- **Enkripsi data sensitif**: Melindungi kerahasiaan berkas identitas CV siswa dan laporan internal milik institusi industri.
- **Backup otomatis**: Pengamanan arsip basis data terjadwal guna menghindari kehilangan berkas penting magang.

---

## 🔄 Alur User Journey Program PKL Connect

```text
  [1. Login] ──────────► [2. Check-in] ──────────► [3. Kerjakan Tugas]
       │                      │                           │
       ▼                      ▼                           ▼
  Masuk Dashboard        Melakukan Absensi           Mengunggah Hasil Kerja
  Dwi-Peran              Dilengkapi Sensor           di Menu Tugas Terkait
                                                          │
  [6. Submit Laporan] ◄── [5. Lihat Penilaian] ◄── [4. Isi Jurnal Harian]
       │                      │                           │
       ▼                      ▼                           ▼
  Unggah Laporan         Memantau Hasil              Refleksi Aktivitas &
  Pertanggungjawaban     Evaluasi & Feedback         Unggah Foto Kegiatan
```

1. **Login** → Mengakses Dashboard khusus sesuai peran (Siswa / Perusahaan).
2. **Check-in** → Melakukan absensi kehadiran guna membuktikan aktivitas magang harian dimulai.
3. **Kerjakan Tugas** → Meninjau rincian penugasan lalu mengunggah berkas hasil pengerjaan tugas.
4. **Isi Jurnal** → Mendokumentasikan aktivitas harian berupa rincian logbook melampirkan bukti foto.
5. **Lihat Penilaian** → Meninjau skor berkala, feedback pembimbing, serta diagram kurva kepatuhan magang.
6. **Submit Laporan** → Mengirim draf laporan akhir serta mengklaim sertifikat kelulusan lisensi industri.

---

## 🔑 Kredensial Uji Coba (Akses Demo Instan)

Apabila Anda ingin langsung mencoba sistem tanpa mendaftar akun baru terlebih dahulu, gunakan akun seed berikut:

* **Akun Demo Siswa 🎓**
  - **Email**: `ahmad@siswa.com`
  - **Mnemonic Password / Kata Sandi**: `123456`
  - *Karakteristik*: Datang dengan riwayat data awal terdaftar di bidang *Rekayasa Perangkat Lunak*.

* **Akun Demo Perusahaan / Mitra Industri 🏢**
  - **Email**: `agus@perusahaan.com`
  - **Mnemonic Password / Kata Sandi**: `123456`
  - *Karakteristik*: Bertindak selaku HRD official dari perusahaan *PT Solusi Teknologi Nusantara*.

---

## 🚀 Panduan & Skenario Demo Penggunaan

### Skenario Alur 1: Sisi Siswa 🎓
1. Buka halaman utama aplikasi dan login dengan email siswa: `ahmad@siswa.com` (pass: `123456`).
2. Masuk ke halaman **Profil Saya** terlebih dahulu:
   - Klik **Unggah File CV (PDF)** atau hubungkan Google Drive untuk melampirkan berkas CV aktif.
   - Klik **Simpan Perubahan** untuk mengunci profil Anda.
3. Masuk ke halaman **Cari Lowongan**, temukan posisi yang cocok, klik **Detail Lowongan**, lalu klik tombol **Kirim Lamaran Magang**.
4. Pantau status lamaran Anda di menu **Lamaran Saya**.

### Skenario Alur 2: Sisi Perusahaan 🏢
1. Logout kemudian masuk kembali dengan email perusahaan: `agus@perusahaan.com` (pass: `123456`).
2. Masuk ke halaman **Data Pelamar**, tinjau berkas lamaran siswa secara real-time.
3. Anda bisa mengeklik berkas CV pemohon untuk memverifikasi kelayakan, lalu klik tombol **Terima** atau **Tolak** secara interaktif.
4. Data absensi dan kepatuhan siswa terpilih akan langsung dikunci dan disimpan secara persis.

---

## ☁️ Integrasi Google Drive (Google Workspace API)

Aplikasi ini telah terintegrasi dengan Google Drive / Google Workspace API menggunakan standar autentikasi OAuth 2.0 Implicit Flow yang sepenuhnya berjalan di level klien (client-side) tanpa ketergantungan backend server:

1. **Bagi Siswa (Klien Cloud CV Importer)**:
   - Hubungkan akun Google Drive Anda langsung di halaman **Profil Saya** -> widget Google Drive Status Card di bawah ikon avatar.
   - Buka **Google Drive Explorer** interaktif untuk menavigasi berkas PDF/Word yang tersimpan di cloud secara real-time.
   - Impor langsung berkas PDF CV pilihan Anda dari cloud sebagai berkas referensi CV aktif untuk melamar PKL.

2. **Bagi Perusahaan (Penyimpanan Ekspor Pelamar ke Google Spreadsheet/CSV)**:
   - Hubungkan Google Drive Anda di halaman **Data Pelamar**.
   - Klik tombol **Ekspor ke Google Drive (.csv)** untuk secara otomatis memformat spreadsheet CSV pelamar masuk masa kini, kemudian mengunggah dan menyimpannya secara otomatis ke akun Google Drive Anda secara instan dari dashboard.

> ⚙️ **Catatan Setelan Kredensial & Demo**:
> - Aplikasi sudah dilengkapi dengan **Google Drive Simulasi / Demo Mode** cerdas yang reaktif jika kunci `VITE_GOOGLE_CLIENT_ID` di berkas `.env` belum dikonfigurasi, sehingga Anda tetap dapat langsung mencoba simulasi penelusuran berkas Google Drive dengan sangat interaktif.
> - Untuk mengaktifkan integrasi Google Cloud Console asli milik Anda, cukup masukkan kunci Client ID Anda ke dalam variabel `VITE_GOOGLE_CLIENT_ID` di file konfigurasi environment variables (.env).

---

## 💻 Cara Menjalankan Proyek Secara Lokal

Pastikan Anda telah memasang **Node.js** (versi 16 atau yang lebih baru) di perangkat computer Anda.

### 1. Kloning atau Ekstrak Proyek
Apabila Anda mengunduh berkas menggunakan tombol ekspor ZIP di AI Studio, ekstrak file berkas ke folder lokal dan buka direktori menggunakan terminal atau Command Prompt.

### 2. Instalasi Dependensi Node
Jalankan perintah berikut untuk mengunduh dan mengonfigurasi modul paket yang diperlukan:
```bash
npm install
```

### 3. Jalankan Server Dev Lokal
Nyalakan server development internal Vite untuk melihat aplikasi berjalan langsung di browser:
```bash
npm run dev
```
Setelah berjalan, terminal akan memberikan URL lokal, biasanya `http://localhost:3000` atau `http://localhost:5173`. Salin dan buka alamat tersebut di browser Anda.

### 4. Kompilasi / Build untuk Produksi
Jika Anda ingin mengompilasi kode program menjadi aset web statis murni yang dioptimalkan penuh untuk hosting langsung maupun server produksi:
```bash
npm run build
```
Hasil akhir kompilasi berkas yang siap dideploy akan tersimpan di dalam folder bernama `dist/`.

---

## 📝 Catatan Kompatibilitas Hosting PHP
Struktur folder ini turut melampirkan file `index.php` dan skrip controllers sebagai opsi kompatibilitas ramah ekspor XAMPP/PHP. Namun untuk runtime internal saat ini di AI Studio, **Vite React server diporting secara otomatis**. Segala data perubahan di sistem ini didukung oleh sinkronisasi `localStorage` lokal yang andal dan aman untuk pengujian. 

Selamat menggunakan dan mengembangkan **PKL Connect Lite**! Semoga platform ini dapat menyelaraskan kerja sama antara sekolah vokasi dan dunia industri secara lebih produktif. 🚀
