<?php
$user = $view_data['user'];
?>
<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-person-circle text-primary me-2"></i>Profil Siswa</h1>
    <div class="text-muted">Kelola identitas dan dokumen lamaran Anda</div>
</div>

<div class="row g-4">
    <!-- Left Column: Quick Profile Card -->
    <div class="col-md-4">
        <div class="card shadow-sm text-center p-4">
            <div class="position-relative d-inline-block mx-auto mb-3">
                <?php if (!empty($user['foto'])): ?>
                    <img src="uploads/profile/<?php echo htmlspecialchars($user['foto']); ?>" alt="Foto Profil" class="rounded-circle object-fit-cover border border-4 border-light shadow" style="width: 140px; height: 140px">
                <?php else: ?>
                    <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center shadow mx-auto" style="width: 140px; height: 140px; font-size: 4rem; font-weight: bold">
                        <?php echo substr($user['nama'], 0, 1); ?>
                    </div>
                <?php endif; ?>
            </div>
            
            <h4 class="fw-bold text-dark mb-1"><?php echo htmlspecialchars($user['nama']); ?></h4>
            <span class="badge bg-secondary mb-3"><?php echo htmlspecialchars($user['jurusan'] ?: 'Belum mengisi Jurusan'); ?></span>
            
            <div class="border-top pt-3 text-start small">
                <p class="text-secondary mb-1"><strong>Email Terdaftar:</strong></p>
                <p class="text-dark fw-medium mb-3"><i class="bi bi-envelope text-secondary me-1"></i><?php echo htmlspecialchars($user['email']); ?></p>
                
                <p class="text-secondary mb-1"><strong>Status Curriculum Vitae:</strong></p>
                <?php if (!empty($user['cv_file'])): ?>
                    <span class="text-success fw-medium d-flex align-items-center gap-1">
                        <i class="bi bi-filetype-pdf fs-5 text-danger"></i> <?php echo htmlspecialchars($user['cv_file']); ?>
                    </span>
                    <a href="uploads/cv/<?php echo htmlspecialchars($user['cv_file']); ?>" target="_blank" class="btn btn-outline-secondary btn-sm w-100 mt-2">
                        <i class="bi bi-eye"></i> Lihat CV Saya
                    </a>
                <?php else: ?>
                    <span class="text-danger fw-medium d-flex align-items-center gap-1">
                        <i class="bi bi-exclamation-triangle"></i> Belum Mengunggah CV
                    </span>
                    <div class="alert alert-warning py-1 px-2 mt-2 mb-0 small">
                        Wajib upload file CV berbentuk <strong>PDF</strong> agar dapat mengajukan lamaran PKL.
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <!-- Right Column: Edit Profile Form -->
    <div class="col-md-8">
        <div class="card shadow-sm p-4">
            <h5 class="fw-bold text-dark mb-4 border-bottom pb-2">Perbarui Informasi Profil</h5>
            
            <form action="index.php?action=update_profile_siswa" method="POST" enctype="multipart/form-data">
                <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
                
                <div class="row g-3">
                    <div class="col-md-6">
                        <label for="nama" class="form-label text-secondary small fw-semibold">Nama Lengkap</label>
                        <input type="text" class="form-control" id="nama" name="nama" required value="<?php echo htmlspecialchars($user['nama']); ?>">
                    </div>
                    
                    <div class="col-md-6">
                        <label for="jurusan" class="form-label text-secondary small fw-semibold">Jurusan Sekolah</label>
                        <input type="text" class="form-control" id="jurusan" name="jurusan" required placeholder="Rekayasa Perangkat Lunak, Akuntansi, dll" value="<?php echo htmlspecialchars($user['jurusan'] ?? ''); ?>">
                    </div>

                    <div class="col-md-6">
                        <label for="foto" class="form-label text-secondary small fw-semibold">Unggah Foto Profil (JPG, PNG, maks 2MB)</label>
                        <input class="form-control" type="file" id="foto" name="foto" accept=".jpg,.jpeg,.png,.gif">
                    </div>

                    <div class="col-md-6">
                        <label for="cv_file" class="form-label text-secondary small fw-semibold">Unggah CV Baru (Wajib PDF, maks 5MB)</label>
                        <input class="form-control" type="file" id="cv_file" name="cv_file" accept=".pdf" <?php echo empty($user['cv_file']) ? '' : ''; ?>>
                    </div>
                </div>

                <div class="mt-4 pt-3 border-top text-end">
                    <button type="submit" class="btn btn-primary px-4 fw-medium">
                        <i class="bi bi-save me-1"></i> Simpan Perubahan
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
