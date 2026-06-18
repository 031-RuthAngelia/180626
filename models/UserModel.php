<?php
class UserModel {
    private $db;
    private $table = "users";

    public function __construct($db) {
        $this->db = $db;
    }

    public function create($nama, $email, $password, $role, $jurusan = null) {
        $query = "INSERT INTO " . $this->table . " (nama, email, password, role, jurusan) VALUES (:nama, :email, :password, :role, :jurusan)";
        $stmt = $this->db->prepare($query);

        $hashed_password = password_hash($password, PASSWORD_BCRYPT);

        $stmt->bindParam(':nama', $nama);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $hashed_password);
        $stmt->bindParam(':role', $role);
        $stmt->bindParam(':jurusan', $jurusan);

        if($stmt->execute()) {
            return $this->db->lastInsertId();
        }
        return false;
    }

    public function findByEmail($email) {
        $query = "SELECT * FROM " . $this->table . " WHERE email = :email LIMIT 1";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':email', $email);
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

    public function updateProfile($id, $nama, $jurusan, $foto = null, $cv_file = null) {
        $query = "UPDATE " . $this->table . " SET nama = :nama, jurusan = :jurusan";
        
        if ($foto !== null) {
            $query .= ", foto = :foto";
        }
        if ($cv_file !== null) {
            $query .= ", cv_file = :cv_file";
        }
        
        $query .= " WHERE id = :id";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':nama', $nama);
        $stmt->bindParam(':jurusan', $jurusan);
        $stmt->bindParam(':id', $id);
        
        if ($foto !== null) {
            $stmt->bindParam(':foto', $foto);
        }
        if ($cv_file !== null) {
            $stmt->bindParam(':cv_file', $cv_file);
        }

        return $stmt->execute();
    }
}
?>
