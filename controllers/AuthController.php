<?php
class AuthController {
    private $userModel;
    private $companyModel;

    public function __construct($userModel, $companyModel = null) {
        $this->userModel = $userModel;
        $this->companyModel = $companyModel;
    }

    public function register($post_data) {
        $errors = [];
        $nama = trim($post_data['nama'] ?? '');
        $email = trim($post_data['email'] ?? '');
        $password = $post_data['password'] ?? '';
        $role = $post_data['role'] ?? 'siswa';
        $jurusan = trim($post_data['jurusan'] ?? '');

        // Validasi
        if (empty($nama)) {
            $errors[] = "Nama lengkap wajib diisi.";
        }
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Email tidak valid.";
        }
        if (strlen($password) < 6) {
            $errors[] = "Password minimal 6 karakter.";
        }
        if (!in_array($role, ['siswa', 'perusahaan'])) {
            $errors[] = "Role tidak valid.";
        }
        if ($role === 'siswa' && empty($jurusan)) {
            $errors[] = "Jurusan wajib diisi untuk siswa.";
        }

        // Cek apakah email sudah terdaftar
        if (empty($errors)) {
            $existingUser = $this->userModel->findByEmail($email);
            if ($existingUser) {
                $errors[] = "Email sudah terdaftar.";
            }
        }

        if (empty($errors)) {
            // daftarkan user
            $user_id = $this->userModel->create($nama, $email, $password, $role, $role === 'siswa' ? $jurusan : null);
            if ($user_id) {
                // jika perusahaan, daftarkan profil dasar perusahaan
                if ($role === 'perusahaan' && $this->companyModel) {
                    $nama_perusahaan = trim($post_data['nama_perusahaan'] ?? $nama . " Corp");
                    $this->companyModel->create($user_id, $nama_perusahaan, $email);
                }
                
                $_SESSION['success_msg'] = "Pendaftaran berhasil! Silakan login.";
                header("Location: index.php?page=login");
                exit();
            } else {
                $errors[] = "Pendaftaran gagal, coba beberapa saat lagi.";
            }
        }

        $_SESSION['errors'] = $errors;
        $_SESSION['old_input'] = $post_data;
        header("Location: index.php?page=register");
        exit();
    }

    public function login($post_data) {
        $errors = [];
        $email = trim($post_data['email'] ?? '');
        $password = $post_data['password'] ?? '';

        if (empty($email) || empty($password)) {
            $errors[] = "Email dan password wajib diisi.";
        }

        if (empty($errors)) {
            $user = $this->userModel->findByEmail($email);
            if ($user && password_verify($password, $user['password'])) {
                // Regenerate session ID for security
                session_regenerate_id(true);
                
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_nama'] = $user['nama'];
                $_SESSION['user_email'] = $user['email'];
                $_SESSION['user_role'] = $user['role'];

                // Jika perusahaan, ambil ID perusahaan dari profil
                if ($user['role'] === 'perusahaan' && $this->companyModel) {
                    $company = $this->companyModel->findByUserId($user['id']);
                    if ($company) {
                        $_SESSION['company_id'] = $company['id'];
                        $_SESSION['company_nama'] = $company['nama_perusahaan'];
                    }
                }

                header("Location: index.php?page=dashboard");
                exit();
            } else {
                $errors[] = "Email atau password salah.";
            }
        }

        $_SESSION['errors'] = $errors;
        $_SESSION['old_input'] = ['email' => $email];
        header("Location: index.php?page=login");
        exit();
    }

    public function logout() {
        $_SESSION = [];
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params["path"], $params["domain"],
                $params["secure"], $params["httponly"]
            );
        }
        session_destroy();
        header("Location: index.php?page=login");
        exit();
    }
}
?>
