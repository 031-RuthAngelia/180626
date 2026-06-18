-- Database: pkl_connect_lite
-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `pkl_connect_lite` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pkl_connect_lite`;

-- Table structure for `users`
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `jurusan` VARCHAR(100) NULL,
  `role` ENUM('siswa', 'perusahaan') NOT NULL,
  `foto` VARCHAR(255) NULL,
  `cv_file` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for `companies`
CREATE TABLE IF NOT EXISTS `companies` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `nama_perusahaan` VARCHAR(155) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `alamat` TEXT NULL,
  `deskripsi` TEXT NULL,
  `logo` VARCHAR(255) NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for `internships`
CREATE TABLE IF NOT EXISTS `internships` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_id` INT NOT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `bidang` VARCHAR(100) NOT NULL,
  `lokasi` VARCHAR(100) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for `applications`
CREATE TABLE IF NOT EXISTS `applications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `internship_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `status` ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
  `tanggal` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`internship_id`) REFERENCES `internships` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Data (Optional - to quickly test the application)
-- Note: Password is 'password123' hashed using bcrypt
INSERT IGNORE INTO `users` (`id`, `nama`, `email`, `password`, `jurusan`, `role`, `foto`, `cv_file`) VALUES
(1, 'Ahmad Fauzi', 'ahmad@siswa.com', '$2y$10$fVfS5fNptxQid5yT6K6O/.82eWeZfe2/nOfj95pDk7fHnJ7zDkW1W', 'Rekayasa Perangkat Lunak', 'siswa', NULL, NULL),
(2, 'Agus Setiawan', 'agus@perusahaan.com', '$2y$10$fVfS5fNptxQid5yT6K6O/.82eWeZfe2/nOfj95pDk7fHnJ7zDkW1W', NULL, 'perusahaan', NULL, NULL);

INSERT IGNORE INTO `companies` (`id`, `user_id`, `nama_perusahaan`, `email`, `alamat`, `deskripsi`, `logo`) VALUES
(1, 2, 'PT Solusi Teknologi Nusantara', 'recruitment@solusitekno.com', 'Jl. Jenderal Sudirman No. 45, Jakarta Selatan', 'Perusahaan teknologi yang fokus pada pengembangan aplikasi web, software as a service, dan solusi digital kreatif.', NULL);

INSERT IGNORE INTO `internships` (`id`, `company_id`, `judul`, `bidang`, `lokasi`, `deskripsi`) VALUES
(1, 1, 'Web Developer Intern', 'IT / Software', 'Jakarta Selatan (Hybrid)', 'Kami mencari Web Developer Intern yang antusias mempelajari PHP, JavaScript, dan MySQL. Anda akan ikut membantu menguji serta membuat fitur baru di ekosistem kami.'),
(2, 1, 'UI/UX Designer Intern', 'Design', 'Remote', 'Membantu mendesain interface web kustom, melakukan mockup pengguna, dan analisis pengalaman pengguna.');
