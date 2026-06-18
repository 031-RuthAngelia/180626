<?php
class ApplicationModel {
    private $db;
    private $table = "applications";

    public function __construct($db) {
        $this->db = $db;
    }

    public function create($internship_id, $user_id) {
        // Prevent duplicate applications
        if ($this->hasApplied($internship_id, $user_id)) {
            return false;
        }

        $query = "INSERT INTO " . $this->table . " (internship_id, user_id, status) VALUES (:internship_id, :user_id, 'pending')";
        $stmt = $this->db->prepare($query);

        $stmt->bindParam(':internship_id', $internship_id);
        $stmt->bindParam(':user_id', $user_id);

        return $stmt->execute();
    }

    public function updateStatus($id, $status) {
        $query = "UPDATE " . $this->table . " SET status = :status WHERE id = :id";
        $stmt = $this->db->prepare($query);

        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }

    public function hasApplied($internship_id, $user_id) {
        $query = "SELECT COUNT(*) as applied FROM " . $this->table . " WHERE internship_id = :internship_id AND user_id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':internship_id', $internship_id);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res && $res['applied'] > 0;
    }

    public function getByUserId($user_id) {
        $query = "SELECT a.*, i.judul, i.bidang, i.lokasi, c.nama_perusahaan, c.logo 
                  FROM " . $this->table . " a 
                  JOIN internships i ON a.internship_id = i.id 
                  JOIN companies c ON i.company_id = c.id 
                  WHERE a.user_id = :user_id 
                  ORDER BY a.tanggal DESC";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getByCompanyId($company_id, $status = null) {
        $query = "SELECT a.*, i.judul, i.bidang, u.nama as nama_siswa, u.email as email_siswa, u.jurusan, u.foto as foto_siswa, u.cv_file 
                  FROM " . $this->table . " a 
                  JOIN internships i ON a.internship_id = i.id 
                  JOIN users u ON a.user_id = u.id 
                  WHERE i.company_id = :company_id";
        
        if ($status !== null) {
            $query .= " AND a.status = :status";
        }
        
        $query .= " ORDER BY a.tanggal DESC";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':company_id', $company_id);
        
        if ($status !== null) {
            $stmt->bindParam(':status', $status);
        }
        
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getCountByUserIdAndStatus($user_id, $status) {
        $query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE user_id = :user_id AND status = :status";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':status', $status);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }

    public function getTotalCountByUserId($user_id) {
        $query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE user_id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }

    public function getCountByCompanyIdAndStatus($company_id, $status) {
        $query = "SELECT COUNT(a.id) as total 
                  FROM " . $this->table . " a 
                  JOIN internships i ON a.internship_id = i.id 
                  WHERE i.company_id = :company_id AND a.status = :status";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':company_id', $company_id);
        $stmt->bindParam(':status', $status);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }

    public function getTotalCountByCompanyId($company_id) {
        $query = "SELECT COUNT(a.id) as total 
                  FROM " . $this->table . " a 
                  JOIN internships i ON a.internship_id = i.id 
                  WHERE i.company_id = :company_id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':company_id', $company_id);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }
}
?>
