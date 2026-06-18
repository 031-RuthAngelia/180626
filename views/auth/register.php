<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Daftar - PKL Connect Lite</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body {
            background-color: #f4f6fc;
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem 0;
        }
        .register-card {
            max-width: 500px;
            width: 100%;
            border: none;
            border-radius: 1rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.075);
            background: #fff;
        }
        .register-header {
            text-align: center;
            padding: 2rem 2rem 1rem;
        }
        .register-logo {
            font-size: 2.2rem;
            color: #0d6efd;
            margin-bottom: 0.5rem;
        }
        .register-header h1 {
            font-size: 1.5rem;
            font-weight: 700;
            color: #212529;
            margin-bottom: 0.25rem;
        }
        .register-body {
            padding: 1rem 2.5rem 2.5rem;
        }
        .form-control, .form-select {
            border-radius: 0.5rem;
            padding: 0.75rem 1rem;
        }
        .btn-register {
            border-radius: 0.5rem;
            padding: 0.75rem;
            font-weight: 600;
        }
    </style>
</head>
<body>

<div class="card register-card mx-3">
    <div class="register-header">
        <div class="register-logo">
            <i class="bi bi-person-plus-fill"></i>
        </div>
        <h1>Daftar Akun Baru</h1>
        <p class="text-muted small">Pilih peran dan temukan kecocokan industri Anda</p>
    </div>
    
    <div class="register-body">
        <!-- Display session validation errors -->
        <?php if (!empty($errors)): ?>
            <div class="alert alert-danger alert-dismissible fade show small" role="alert">
                <ul class="mb-0 ps-3">
                    <?php foreach ($errors as $error): ?>
                        <li><?php echo htmlspecialchars($error); ?></li>
                    <?php endforeach; ?>
                </ul>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <form action="index.php?action=register_process" method="POST" id="registerForm">
            <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">

            <div class="mb-3">
                <label for="role" class="form-label text-secondary small fw-medium">Daftar Sebagai</label>
                <select class="form-select" id="role" name="role" required>
                    <option value="siswa" <?php echo (($old_input['role'] ?? 'siswa') === 'siswa') ? 'selected' : ''; ?>>Siswa (Mencari PKL)</option>
                    <option value="perusahaan" <?php echo (($old_input['role'] ?? '') === 'perusahaan') ? 'selected' : ''; ?>>Perusahaan (Menyediakan PKL)</option>
                </select>
            </div>

            <div class="mb-3">
                <label for="nama" class="form-label text-secondary small fw-medium">Nama Lengkap Pemilik</label>
                <div class="input-group">
                    <span class="input-group-text bg-light text-secondary"><i class="bi bi-person"></i></span>
                    <input type="text" class="form-control" id="nama" name="nama" required placeholder="Budi Santoso" value="<?php echo htmlspecialchars($old_input['nama'] ?? ''); ?>">
                </div>
            </div>

            <!-- SISWA SPECIFIC FIELDS -->
            <div class="mb-3" id="siswaFields">
                <label for="jurusan" class="form-label text-secondary small fw-medium">Jurusan Sekolah</label>
                <div class="input-group">
                    <span class="input-group-text bg-light text-secondary"><i class="bi bi-book"></i></span>
                    <input type="text" class="form-control" id="jurusan" name="jurusan" placeholder="Rekayasa Perangkat Lunak" value="<?php echo htmlspecialchars($old_input['jurusan'] ?? ''); ?>">
                </div>
            </div>

            <!-- COMPANY SPECIFIC FIELDS -->
            <div class="mb-3 d-none" id="perusahaanFields">
                <label for="nama_perusahaan" class="form-label text-secondary small fw-medium">Nama Instansi / Perusahaan</label>
                <div class="input-group">
                    <span class="input-group-text bg-light text-secondary"><i class="bi bi-building"></i></span>
                    <input type="text" class="form-control" id="nama_perusahaan" name="nama_perusahaan" placeholder="PT Solusi Teknologi Indonesia" value="<?php echo htmlspecialchars($old_input['nama_perusahaan'] ?? ''); ?>">
                </div>
            </div>

            <div class="mb-3">
                <label for="email" class="form-label text-secondary small fw-medium">Alamat Email</label>
                <div class="input-group">
                    <span class="input-group-text bg-light text-secondary"><i class="bi bi-envelope"></i></span>
                    <input type="email" class="form-control" id="email" name="email" required placeholder="budi@siswa.com" value="<?php echo htmlspecialchars($old_input['email'] ?? ''); ?>">
                </div>
            </div>

            <div class="mb-4">
                <label for="password" class="form-label text-secondary small fw-medium">Password</label>
                <div class="input-group">
                    <span class="input-group-text bg-light text-secondary"><i class="bi bi-lock"></i></span>
                    <input type="password" class="form-control" id="password" name="password" required placeholder="Minimal 6 karakter">
                </div>
            </div>

            <button type="submit" class="btn btn-primary w-100 btn-register d-flex align-items-center justify-content-center gap-2">
                Daftar Akun <i class="bi bi-check-circle"></i>
            </button>
        </form>
        
        <div class="text-center mt-4 pt-2 border-top">
            <p class="text-muted small mb-0">Sudah punya akun? <a href="index.php?page=login" class="text-decoration-none fw-medium">Masuk Di Sini</a></p>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
    document.addEventListener("DOMContentLoaded", function () {
        const roleSelect = document.getElementById("role");
        const siswaFields = document.getElementById("siswaFields");
        const perusahaanFields = document.getElementById("perusahaanFields");
        const jurusanInput = document.getElementById("jurusan");
        const perusahaanInput = document.getElementById("nama_perusahaan");

        function toggleFields() {
            if (roleSelect.value === "siswa") {
                siswaFields.classList.remove("d-none");
                jurusanInput.setAttribute("required", "required");
                
                perusahaanFields.classList.add("d-none");
                perusahaanInput.removeAttribute("required");
            } else {
                perusahaanFields.classList.remove("d-none");
                perusahaanInput.setAttribute("required", "required");
                
                siswaFields.classList.add("d-none");
                jurusanInput.removeAttribute("required");
            }
        }

        roleSelect.addEventListener("change", toggleFields);
        toggleFields(); // Run initially on load
    });
</script>
</body>
</html>
