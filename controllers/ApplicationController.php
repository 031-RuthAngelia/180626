<?php
class ApplicationController {
    private $applicationModel;
    private $userModel;
    private $internshipModel;

    public function __construct($applicationModel, $userModel, $internshipModel = null) {
        $this->applicationModel = $applicationModel;
        $this->userModel = $userModel;
        $this->internshipModel = $internshipModel;
    }

    public function apply($post_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'siswa') {
            header("Location: index.php?page=login");
            exit();
        }

        $user_id = $_SESSION['user_id'];
        $internship_id = $post_data['internship_id'] ?? 0;

        // Cek CV siswa
        $siswa = $this->userModel->findById($user_id);
        if (empty($siswa['cv_file'])) {
            $_SESSION['errors'] = ["Lengkapi profil dan upload file CV Anda terlebih dahulu sebelum melamar."];
            header("Location: index.php?page=profile");
            exit();
        }

        if ($this->applicationModel->hasApplied($internship_id, $user_id)) {
            $_SESSION['errors'] = ["Anda sudah melamar posisi PKL ini sebelumnya."];
            header("Location: index.php?page=lowongan");
            exit();
        }

        if ($this->applicationModel->create($internship_id, $user_id)) {
            $_SESSION['success_msg'] = "Pendaftaran PKL berhasil dikirim! Silakan pantau status di menu Lamaran Saya.";
            header("Location: index.php?page=lamaran_saya");
            exit();
        } else {
            $_SESSION['errors'] = ["Gagal mendaftar, terjadi kesalahan sistem."];
            header("Location: index.php?page=lowongan");
            exit();
        }
    }

    public function updateStatus($post_data) {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $app_id = $post_data['application_id'] ?? 0;
        $status = $post_data['status'] ?? '';

        if (!in_array($status, ['accepted', 'rejected'])) {
            $_SESSION['errors'] = ["Status tidak valid."];
            header("Location: index.php?page=pelamar");
            exit();
        }

        // Jalankan update status
        if ($this->applicationModel->updateStatus($app_id, $status)) {
            $msg = $status === 'accepted' ? "Pelamar berhasil DITERIMA!" : "Pelamar berhasil DITOLAK.";
            $_SESSION['success_msg'] = $msg;
        } else {
            $_SESSION['errors'] = ["Gagal memperbarui status pelamar."];
        }

        header("Location: index.php?page=pelamar");
        exit();
    }

    public function myApplications() {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'siswa') {
            header("Location: index.php?page=login");
            exit();
        }

        return $this->applicationModel->getByUserId($_SESSION['user_id']);
    }

    public function myApplicants() {
        if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'perusahaan') {
            header("Location: index.php?page=login");
            exit();
        }

        $company_id = $_SESSION['company_id'] ?? null;
        if (!$company_id) {
            return [];
        }

        $status_filter = isset($_GET['status']) && $_GET['status'] !== '' ? $_GET['status'] : null;

        return $this->applicationModel->getByCompanyId($company_id, $status_filter);
    }
}
?>
