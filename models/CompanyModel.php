<?php
class CompanyModel {
    private $db;
    private $table = "companies";

    public function __construct($db) {
        $this->db = $db;
    }

    public function create($user_id, $nama_perusahaan, $email, $alamat = null, $deskripsi = null, $logo = null) {
        $query = "INSERT INTO " . $this->table . " (user_id, nama_perusahaan, email, alamat, deskripsi, logo) VALUES (:user_id, :nama_perusahaan, :email, :alamat, :deskripsi, :logo)";
        $stmt = $this->db->prepare($query);

        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':nama_perusahaan', $nama_perusahaan);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':alamat', $alamat);
        $stmt->bindParam(':deskripsi', $deskripsi);
        $stmt->bindParam(':logo', $logo);

        return $stmt->execute();
    }

    public function findByUserId($user_id) {
        $query = "SELECT * FROM " . $this->table . " WHERE user_id = :user_id LIMIT 1";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function findById($id) {
        $query = "SELECT * FROM " . $this->table . " WHERE id = :id LIMIT 1";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function update($id, $nama_perusahaan, $email, $alamat, $deskripsi, $logo = null) {
        $query = "UPDATE " . $this->table . " SET nama_perusahaan = :nama_perusahaan, email = :email, alamat = :alamat, deskripsi = :deskripsi";
        
        if ($logo !== null) {
            $query .= ", logo = :logo";
        }
        
        $query .= " WHERE id = :id";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':nama_perusahaan', $nama_perusahaan);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':alamat', $alamat);
        $stmt->bindParam(':deskripsi', $deskripsi);
        $stmt->bindParam(':id', $id);
        
        if ($logo !== null) {
            $stmt->bindParam(':logo', $logo);
        }

        return $stmt->execute();
    }
}
?>
