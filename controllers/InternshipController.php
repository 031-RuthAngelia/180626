<?php
class InternshipController {
    private $internshipModel;
    private $companyModel;

    public function __construct($internshipModel, $companyModel = null) {
        $this->internshipModel = $internshipModel;
        $this->companyModel = $companyModel;
    }

    public function list($get_data) {
        $keyword = trim($get_data['keyword'] ?? '');
        $bidang = trim($get_data['bidang'] ?? '');
        
        $list = $this->internshipModel->getAll($keyword, $bidang);
        $bidangList = $this->internshipModel->getBidangList();

        return [
            'internships' => $list,
            'bidangList' => $bidangList,
            'keyword' => $keyword,
            'bidang' => $bidang
        ];
    }

    public function myPositions() {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $company_id = $_SESSION['company_id'] ?? null;
        if (!$company_id && $this->companyModel) {
            $comp = $this->companyModel->findByUserId($_SESSION['user_id']);
            if ($comp) {
                $company_id = $comp['id'];
                $_SESSION['company_id'] = $company_id;
            }
        }

        if (!$company_id) {
            return [];
        }

        return $this->internshipModel->getByCompanyId($company_id);
    }

    public function create($post_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $company_id = $_SESSION['company_id'] ?? null;
        if (!$company_id && $this->companyModel) {
            $comp = $this->companyModel->findByUserId($_SESSION['user_id']);
            if ($comp) {
                $company_id = $comp['id'];
            }
        }

        if (!$company_id) {
            $_SESSION['errors'] = ["Profil perusahaan belum dikonfigurasi. Lengkapi profil terlebih dahulu."];
            header("Location: index.php?page=profile");
            exit();
        }

        $judul = trim($post_data['judul'] ?? '');
        $bidang = trim($post_data['bidang'] ?? '');
        $lokasi = trim($post_data['lokasi'] ?? '');
        $deskripsi = trim($post_data['deskripsi'] ?? '');

        $errors = [];
        if (empty($judul)) $errors[] = "Judul lowongan wajib diisi.";
        if (empty($bidang)) $errors[] = "Bidang pekerjaan wajib diisi.";
        if (empty($lokasi)) $errors[] = "Lokasi wajib diisi.";
        if (empty($deskripsi)) $errors[] = "Deskripsi pekerjaan wajib diisi.";

        if (empty($errors)) {
            if ($this->internshipModel->create($company_id, $judul, $bidang, $lokasi, $deskripsi)) {
                $_SESSION['success_msg'] = "Lowongan PKL berhasil dipublikasikan!";
                header("Location: index.php?page=lowongan_saya");
                exit();
            } else {
                $errors[] = "Gagal memproses pembuatan lowongan.";
            }
        }

        $_SESSION['errors'] = $errors;
        $_SESSION['old_input'] = $post_data;
        header("Location: index.php?page=lowongan_buat");
        exit();
    }

    public function update($post_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $id = $post_data['id'] ?? 0;
        $judul = trim($post_data['judul'] ?? '');
        $bidang = trim($post_data['bidang'] ?? '');
        $lokasi = trim($post_data['lokasi'] ?? '');
        $deskripsi = trim($post_data['deskripsi'] ?? '');

        $errors = [];
        if (empty($judul)) $errors[] = "Judul lowongan wajib diisi.";
        if (empty($bidang)) $errors[] = "Bidang pekerjaan wajib diisi.";
        if (empty($lokasi)) $errors[] = "Lokasi wajib diisi.";
        if (empty($deskripsi)) $errors[] = "Deskripsi pekerjaan wajib diisi.";

        // Validasi kepemilikan lowongan
        $lowongan = $this->internshipModel->getById($id);
        if (!$lowongan || $lowongan['company_id'] != $_SESSION['company_id']) {
            $errors[] = "Akses ditolak atau lowongan tidak ditemukan.";
        }

        if (empty($errors)) {
            if ($this->internshipModel->update($id, $judul, $bidang, $lokasi, $deskripsi)) {
                $_SESSION['success_msg'] = "Lowongan PKL berhasil diperbarui!";
                header("Location: index.php?page=lowongan_saya");
                exit();
            } else {
                $errors[] = "Gagal memproses pembaharuan lowongan.";
            }
        }

        $_SESSION['errors'] = $errors;
        header("Location: index.php?page=lowongan_edit&id=" . $id);
        exit();
    }

    public function delete($get_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $id = $get_data['id'] ?? 0;
        $lowongan = $this->internshipModel->getById($id);

        if ($lowongan && $lowongan['company_id'] == $_SESSION['company_id']) {
            $this->internshipModel->delete($id);
            $_SESSION['success_msg'] = "Lowongan PKL berhasil dihapus!";
        } else {
            $_SESSION['errors'] = ["Gagal menghapus lowongan atau akses ditolak."];
        }

        header("Location: index.php?page=lowongan_saya");
        exit();
    }
}
?>
