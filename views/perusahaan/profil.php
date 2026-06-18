<?php
$user = $view_data['user'];
$company = $view_data['company'];
?>
<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-person-circle text-primary me-2"></i>Profil Perusahaan</h1>
    <div class="text-muted">Kelola profil instansi & informasi publikasi Anda</div>
</div>

<div class="row g-4">
    <!-- Left Column: Quick Profile Card -->
    <div class="col-md-4">
        <div class="card shadow-sm text-center p-4">
            <div class="position-relative d-inline-block mx-auto mb-3">
                <?php if (!empty($company['logo'])): ?>
                    <img src="uploads/company/<?php echo htmlspecialchars($company['logo']); ?>" alt="Logo Perusahaan" class="rounded object-fit-cover border border-4 border-light shadow" style="width: 140px; height: 140px">
                <?php else: ?>
                    <div class="bg-dark text-white rounded d-flex align-items-center justify-content-center shadow mx-auto" style="width: 140px; height: 140px; font-size: 4rem; font-weight: bold">
                        <?php echo $company ? substr($company['nama_perusahaan'], 0, 1) : 'C'; ?>
                    </div>
                <?php endif; ?>
            </div>
            
            <h4 class="fw-bold text-dark mb-1"><?php echo htmlspecialchars($company['nama_perusahaan'] ?? 'Lengkapi Profil'); ?></h4>
            <span class="badge bg-primary mb-3">Mitra Industri</span>
            
            <div class="border-top pt-3 text-start small">
                <p class="text-secondary mb-1"><strong>Nama Kontak Person (Owner):</strong></p>
                <p class="text-dark fw-medium mb-3"><i class="bi bi-person-badge text-secondary me-1"></i><?php echo htmlspecialchars($user['nama']); ?></p>
                
                <p class="text-secondary mb-1"><strong>Email Kontak Rekrutmen:</strong></p>
                <p class="text-dark fw-medium mb-3"><i class="bi bi-envelope text-secondary me-1"></i><?php echo htmlspecialchars($company['email'] ?? $user['email']); ?></p>
                
                <p class="text-secondary mb-1"><strong>Alamat Kantor Pusat:</strong></p>
                <p class="text-dark fw-medium mb-0"><i class="bi bi-geo-alt text-secondary me-1"></i><?php echo htmlspecialchars($company['alamat'] ?? 'Belum melengkapi alamat'); ?></p>
            </div>
        </div>
    </div>

    <!-- Right Column: Edit Profile Form -->
    <div class="col-md-8">
        <div class="card shadow-sm p-4">
            <h5 class="fw-bold text-dark mb-4 border-bottom pb-2">Konfigurasi Informasi Instansi</h5>
            
            <form action="index.php?action=update_profile_perusahaan" method="POST" enctype="multipart/form-data">
                <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
                
                <div class="row g-3">
                    <div class="col-md-6">
                        <label for="nama_pemilik" class="form-label text-secondary small fw-semibold">Nama Lengkap Owner / HRD</label>
                        <input type="text" class="form-control" id="nama_pemilik" name="nama_pemilik" required value="<?php echo htmlspecialchars($user['nama']); ?>">
                    </div>
                    
                    <div class="col-md-6">
                        <label for="nama_perusahaan" class="form-label text-secondary small fw-semibold">Nama Resmi Perusahaan</label>
                        <input type="text" class="form-control" id="nama_perusahaan" name="nama_perusahaan" required value="<?php echo htmlspecialchars($company['nama_perusahaan'] ?? ''); ?>">
                    </div>

                    <div class="col-md-6">
                        <label for="email_perusahaan" class="form-label text-secondary small fw-semibold">Email Publik Rekrutmen</label>
                        <input type="email" class="form-control" id="email_perusahaan" name="email_perusahaan" required placeholder="recruitment@company.com" value="<?php echo htmlspecialchars($company['email'] ?? $user['email']); ?>">
                    </div>

                    <div class="col-md-6">
                        <label for="logo" class="form-label text-secondary small fw-semibold">Unggah Corporate Logo (JPG, PNG, maks 2MB)</label>
                        <input class="form-control" type="file" id="logo" name="logo" accept=".jpg,.jpeg,.png,.gif">
                    </div>

                    <div class="col-12">
                        <label for="alamat" class="form-label text-secondary small fw-semibold">Alamat Lengkap Kantor</label>
                        <input type="text" class="form-control" id="alamat" name="alamat" placeholder="Jl. Jendral Sudirman No. 12, Bandung, Jawa Barat" value="<?php echo htmlspecialchars($company['alamat'] ?? ''); ?>">
                    </div>

                    <div class="col-12">
                        <label for="deskripsi" class="form-label text-secondary small fw-semibold">Deskripsi singkat Profile Perusahaan</label>
                        <textarea class="form-control" id="deskripsi" name="deskripsi" rows="5" placeholder="Perusahaan kami bergerak di bidang konsultasi digital, pembuatan aplikasi mobile, dll..."><?php echo htmlspecialchars($company['deskripsi'] ?? ''); ?></textarea>
                    </div>
                </div>

                <div class="mt-4 pt-3 border-top text-end">
                    <button type="submit" class="btn btn-primary px-4 fw-medium">
                        <i class="bi bi-save me-1"></i> Simpan Perubahan Profil
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
