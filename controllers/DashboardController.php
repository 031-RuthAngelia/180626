<?php
class DashboardController {
    private $internshipModel;
    private $applicationModel;
    private $companyModel;

    public function __construct($internshipModel, $applicationModel, $companyModel = null) {
        $this->internshipModel = $internshipModel;
        $this->applicationModel = $applicationModel;
        $this->companyModel = $companyModel;
    }

    public function index() {
        if (!isset($_SESSION['user_id'])) {
            header("Location: index.php?page=login");
            exit();
        }

        $role = $_SESSION['user_role'];
        $user_id = $_SESSION['user_id'];
        $data = [];

        if ($role === 'siswa') {
            $data['total_lowongan'] = $this->internshipModel->getTotalCount();
            $data['total_lamaran'] = $this->applicationModel->getTotalCountByUserId($user_id);
            $data['total_diterima'] = $this->applicationModel->getCountByUserIdAndStatus($user_id, 'accepted');
            $data['total_ditolak'] = $this->applicationModel->getCountByUserIdAndStatus($user_id, 'rejected');
            $data['lowongan_terbaru'] = $this->internshipModel->getLatest(5);
        } else {
            // Perusahaan
            $company_id = $_SESSION['company_id'] ?? null;
            if (!$company_id && $this->companyModel) {
                $comp = $this->companyModel->findByUserId($user_id);
                if ($comp) {
                    $company_id = $comp['id'];
                    $_SESSION['company_id'] = $company_id;
                    $_SESSION['company_nama'] = $comp['nama_perusahaan'];
                }
            }

            if ($company_id) {
                $data['total_lowongan'] = $this->internshipModel->getTotalCountByCompany($company_id);
                $data['total_pelamar'] = $this->applicationModel->getTotalCountByCompanyId($company_id);
                $data['pending_pelamar'] = $this->applicationModel->getCountByCompanyIdAndStatus($company_id, 'pending');
                $data['accepted_pelamar'] = $this->applicationModel->getCountByCompanyIdAndStatus($company_id, 'accepted');
                $data['rejected_pelamar'] = $this->applicationModel->getCountByCompanyIdAndStatus($company_id, 'rejected');
            } else {
                $data['total_lowongan'] = 0;
                $data['total_pelamar'] = 0;
                $data['pending_pelamar'] = 0;
                $data['accepted_pelamar'] = 0;
                $data['rejected_pelamar'] = 0;
            }
        }

        return $data;
    }
}
?>
