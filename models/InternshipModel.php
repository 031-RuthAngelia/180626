<?php
class InternshipModel {
    private $db;
    private $table = "internships";

    public function __construct($db) {
        $this->db = $db;
    }

    public function create($company_id, $judul, $bidang, $lokasi, $deskripsi) {
        $query = "INSERT INTO " . $this->table . " (company_id, judul, bidang, lokasi, deskripsi) VALUES (:company_id, :judul, :bidang, :lokasi, :deskripsi)";
        $stmt = $this->db->prepare($query);

        $stmt->bindParam(':company_id', $company_id);
        $stmt->bindParam(':judul', $judul);
        $stmt->bindParam(':bidang', $bidang);
        $stmt->bindParam(':lokasi', $lokasi);
        $stmt->bindParam(':deskripsi', $deskripsi);

        return $stmt->execute();
    }

    public function update($id, $judul, $bidang, $lokasi, $deskripsi) {
        $query = "UPDATE " . $this->table . " SET judul = :judul, bidang = :bidang, lokasi = :lokasi, deskripsi = :deskripsi WHERE id = :id";
        $stmt = $this->db->prepare($query);

        $stmt->bindParam(':judul', $judul);
        $stmt->bindParam(':bidang', $bidang);
        $stmt->bindParam(':lokasi', $lokasi);
        $stmt->bindParam(':deskripsi', $deskripsi);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }

    public function getAll($keyword = "", $bidang = "") {
        $query = "SELECT i.*, c.nama_perusahaan, c.logo, c.alamat as alamat_perusahaan 
                  FROM " . $this->table . " i 
                  JOIN companies c ON i.company_id = c.id 
                  WHERE 1=1";
        
        if (!empty($keyword)) {
            $query .= " AND (i.judul LIKE :keyword OR i.deskripsi LIKE :keyword OR c.nama_perusahaan LIKE :keyword)";
        }
        
        if (!empty($bidang)) {
            $query .= " AND i.bidang = :bidang";
        }

        $query .= " ORDER BY i.created_at DESC";
        $stmt = $this->db->prepare($query);

        if (!empty($keyword)) {
            $kw = "%" . $keyword . "%";
            $stmt->bindParam(':keyword', $kw);
        }
        
        if (!empty($bidang)) {
            $stmt->bindParam(':bidang', $bidang);
        }

        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById($id) {
        $query = "SELECT i.*, c.nama_perusahaan, c.logo, c.alamat as alamat_perusahaan, c.deskripsi as deskripsi_perusahaan, c.email as email_perusahaan
                  FROM " . $this->table . " i 
                  JOIN companies c ON i.company_id = c.id 
                  WHERE i.id = :id LIMIT 1";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function getByCompanyId($company_id) {
        $query = "SELECT * FROM " . $this->table . " WHERE company_id = :company_id ORDER BY created_at DESC";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':company_id', $company_id);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getLatest($limit = 5) {
        $query = "SELECT i.*, c.nama_perusahaan, c.logo 
                  FROM " . $this->table . " i 
                  JOIN companies c ON i.company_id = c.id 
                  ORDER BY i.created_at DESC LIMIT :limit";
        $stmt = $this->db->prepare($query);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getTotalCountByCompany($company_id) {
        $query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE company_id = :company_id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':company_id', $company_id);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }

    public function getTotalCount() {
        $query = "SELECT COUNT(*) as total FROM " . $this->table;
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        $res = $stmt->fetch();
        return $res ? $res['total'] : 0;
    }

    public function getBidangList() {
        $query = "SELECT DISTINCT bidang FROM " . $this->table . " ORDER BY bidang ASC";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }
}
?>
