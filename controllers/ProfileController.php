<?php
class ProfileController {
    private $userModel;
    private $companyModel;

    public function __construct($userModel, $companyModel) {
        $this->userModel = $userModel;
        $this->companyModel = $companyModel;
    }

    public function updateSiswa($post_data, $file_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'siswa') {
            header("Location: index.php?page=login");
            exit();
        }

        $user_id = $_SESSION['user_id'];
        $errors = [];
        $nama = trim($post_data['nama'] ?? '');
        $jurusan = trim($post_data['jurusan'] ?? '');

        if (empty($nama)) {
            $errors[] = "Nama lengkap wajib diisi.";
        }
        if (empty($jurusan)) {
            $errors[] = "Jurusan wajib diisi.";
        }

        $foto_filename = null;
        $cv_filename = null;

        // Cek dan upload foto profil jika ada
        if (isset($file_data['foto']) && $file_data['foto']['error'] === UPLOAD_ERR_OK) {
            $file = $file_data['foto'];
            $allowed_exts = ['jpg', 'jpeg', 'png', 'gif'];
            $file_info = pathinfo($file['name']);
            $ext = strtolower($file_info['extension'] ?? '');

            if (!in_array($ext, $allowed_exts)) {
                $errors[] = "Jenis file foto tidak diizinkan. Hanya JPG, JPEG, PNG, dan GIF.";
            } elseif ($file['size'] > 2 * 1024 * 1024) { // 2MB
                $errors[] = "Ukuran file foto maksimal 2MB.";
            } else {
                $dir = __DIR__ . '/../uploads/profile/';
                if (!is_dir($dir)) {
                    mkdir($dir, 0755, true);
                }
                $foto_filename = 'profile_' . $user_id . '_' . time() . '.' . $ext;
                if (!move_uploaded_file($file['tmp_name'], $dir . $foto_filename)) {
                    $errors[] = "Gagal mengupload foto profil.";
                    $foto_filename = null;
                }
            }
        }

        // Cek dan upload CV jika ada
        if (isset($file_data['cv_file']) && $file_data['cv_file']['error'] === UPLOAD_ERR_OK) {
            $file = $file_data['cv_file'];
            $allowed_exts = ['pdf'];
            $file_info = pathinfo($file['name']);
            $ext = strtolower($file_info['extension'] ?? '');

            if (!in_array($ext, $allowed_exts)) {
                $errors[] = "Jenis file CV tidak diizinkan. Hanya PDF.";
            } elseif ($file['size'] > 5 * 1024 * 1024) { // 5MB
                $errors[] = "Ukuran file CV maksimal 5MB.";
            } else {
                $dir = __DIR__ . '/../uploads/cv/';
                if (!is_dir($dir)) {
                    mkdir($dir, 0755, true);
                }
                $cv_filename = 'cv_' . $user_id . '_' . time() . '.' . $ext;
                if (!move_uploaded_file($file['tmp_name'], $dir . $cv_filename)) {
                    $errors[] = "Gagal mengupload CV.";
                    $cv_filename = null;
                }
            }
        }

        if (empty($errors)) {
            $old_user_data = $this->userModel->findById($user_id);
            // jika tidak up foto baru, tetap pakai nama file lama
            $final_foto = $foto_filename ? $foto_filename : ($old_user_data['foto'] ?? null);
            $final_cv = $cv_filename ? $cv_filename : ($old_user_data['cv_file'] ?? null);

            if ($this->userModel->updateProfile($user_id, $nama, $jurusan, $final_foto, $final_cv)) {
                $_SESSION['user_nama'] = $nama; // Update session
                $_SESSION['success_msg'] = "Profil siswa berhasil diperbarui!";
            } else {
                $errors[] = "Gagal memperbarui database profil.";
            }
        }

        if (!empty($errors)) {
            $_SESSION['errors'] = $errors;
        }

        header("Location: index.php?page=profile");
        exit();
    }

    public function updatePerusahaan($post_data, $file_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $user_id = $_SESSION['user_id'];
        $company_id = $_SESSION['company_id'] ?? null;
        $errors = [];

        $nama_pemilik = trim($post_data['nama_pemilik'] ?? '');
        $nama_perusahaan = trim($post_data['nama_perusahaan'] ?? '');
        $email_company = trim($post_data['email_perusahaan'] ?? '');
        $alamat = trim($post_data['alamat'] ?? '');
        $deskripsi = trim($post_data['deskripsi'] ?? '');

        if (empty($nama_pemilik)) {
            $errors[] = "Nama pemilik akun wajib diisi.";
        }
        if (empty($nama_perusahaan)) {
            $errors[] = "Nama perusahaan wajib diisi.";
        }
        if (empty($email_company) || !filter_var($email_company, FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Email perusahaan tidak valid.";
        }

        $logo_filename = null;

        // Cek dan upload logo jika ada
        if (isset($file_data['logo']) && $file_data['logo']['error'] === UPLOAD_ERR_OK) {
            $file = $file_data['logo'];
            $allowed_exts = ['jpg', 'jpeg', 'png', 'gif'];
            $file_info = pathinfo($file['name']);
            $ext = strtolower($file_info['extension'] ?? '');

            if (!in_array($ext, $allowed_exts)) {
                $errors[] = "Jenis file logo tidak diizinkan. Hanya JPG, JPEG, PNG, dan GIF.";
            } elseif ($file['size'] > 2 * 1024 * 1024) { // 2MB
                $errors[] = "Ukuran file logo maksimal 2MB.";
            } else {
                $dir = __DIR__ . '/../uploads/company/';
                if (!is_dir($dir)) {
                    mkdir($dir, 0755, true);
                }
                $logo_filename = 'logo_' . ($company_id ? $company_id : $user_id) . '_' . time() . '.' . $ext;
                if (!move_uploaded_file($file['tmp_name'], $dir . $logo_filename)) {
                    $errors[] = "Gagal mengupload logo perusahaan.";
                    $logo_filename = null;
                }
            }
        }

        if (empty($errors)) {
            // Update nama user pemilik dulu
            $this->userModel->updateProfile($user_id, $nama_pemilik, null);
            $_SESSION['user_nama'] = $nama_pemilik;

            // Pastikan company record ada
            $company = $this->companyModel->findByUserId($user_id);
            if (!$company) {
                $this->companyModel->create($user_id, $nama_perusahaan, $email_company, $alamat, $deskripsi, $logo_filename);
                $company = $this->companyModel->findByUserId($user_id);
                if ($company) {
                    $_SESSION['company_id'] = $company['id'];
                    $_SESSION['company_nama'] = $company['nama_perusahaan'];
                }
            } else {
                $final_logo = $logo_filename ? $logo_filename : ($company['logo'] ?? null);
                $this->companyModel->update($company['id'], $nama_perusahaan, $email_company, $alamat, $deskripsi, $final_logo);
                $_SESSION['company_nama'] = $nama_perusahaan;
            }

            $_SESSION['success_msg'] = "Profil perusahaan berhasil diperbarui!";
        } else {
            $_SESSION['errors'] = $errors;
        }

        header("Location: index.php?page=profile");
        exit();
    }
}
?>
