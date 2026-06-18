<?php
$lowongan = $view_data['lowongan'];
$applied = $view_data['has_applied'];
?>
<div class="pt-3 pb-2 mb-3 border-bottom">
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="index.php?page=lowongan" class="text-decoration-none">Cari Lowongan</a></li>
            <li class="breadcrumb-item active" aria-current="page">Detail Lowongan</li>
        </ol>
    </nav>
</div>

<div class="row g-4">
    <!-- Main Description Column -->
    <div class="col-lg-8">
        <div class="card shadow-sm p-4 mb-4">
            <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <span class="badge bg-primary mb-2"><?php echo htmlspecialchars($lowongan['bidang']); ?></span>
                    <h1 class="h3 fw-bold text-dark mb-1"><?php echo htmlspecialchars($lowongan['judul']); ?></h1>
                    <p class="text-secondary mb-0"><i class="bi bi-geo-alt text-danger me-1"></i><?php echo htmlspecialchars($lowongan['lokasi']); ?></p>
                </div>
                
                <span class="text-muted small font-mono d-none d-md-block">Diposting: <?php echo date('d M Y', strtotime($lowongan['created_at'])); ?></span>
            </div>

            <hr class="my-4">

            <h5 class="fw-bold mb-3 text-dark">Deskripsi Pekerjaan</h5>
            <div class="text-secondary leading-relaxed" style="white-space: pre-line;">
                <?php echo htmlspecialchars($lowongan['deskripsi']); ?>
            </div>
        </div>
    </div>

    <!-- Info Column -->
    <div class="col-lg-4">
        <!-- Company card -->
        <div class="card shadow-sm p-4 mb-3 text-center">
            <?php if (!empty($lowongan['logo'])): ?>
                <img src="uploads/company/<?php echo htmlspecialchars($lowongan['logo']); ?>" alt="logo" class="rounded object-fit-cover mx-auto mb-3 border" style="width: 80px; height: 80px">
            <?php else: ?>
                <div class="avatar-circle avatar-lg mx-auto mb-3">
                    <?php echo substr($lowongan['nama_perusahaan'], 0, 1); ?>
                </div>
            <?php endif; ?>

            <h4 class="fw-bold text-dark mb-1"><?php echo htmlspecialchars($lowongan['nama_perusahaan']); ?></h4>
            <p class="text-muted small mb-3"><?php echo htmlspecialchars($lowongan['email_perusahaan']); ?></p>
            
            <p class="text-secondary small text-start border-top pt-3 mb-0">
                <strong>Alamat Kantor:</strong><br>
                <?php echo htmlspecialchars($lowongan['alamat_perusahaan'] ?: 'Alamat tidak tertera'); ?>
            </p>
        </div>

        <!-- Action card -->
        <div class="card shadow-sm p-4">
            <h5 class="fw-bold text-dark mb-3">Status Lamaran</h5>
            
            <?php if ($applied): ?>
                <button class="btn btn-success w-100 py-2 fs-6 disabled fw-medium">
                    <i class="bi bi-check2-all me-1"></i> Anda Sudah Melamar
                </button>
                <div class="alert alert-info py-2 px-3 small mt-2 mb-0">
                    Pendaftaran Anda sedang diproses oleh divisi perekrutan kami. Mohon pantau halaman Lamaran Saya secara berkala.
                </div>
            <?php else: ?>
                <form action="index.php?action=lamar_lowongan" method="POST">
                    <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
                    <input type="hidden" name="internship_id" value="<?php echo $lowongan['id']; ?>">
                    
                    <button type="submit" class="btn btn-primary w-100 py-2 fs-6 fw-bold">
                        <i class="bi bi-send me-1"></i> Kirim Lamaran PKL
                    </button>
                    
                    <p class="text-muted small text-center mt-3 mb-0">
                        Pastikan Anda sudah mengupload <strong>file CV (PDF)</strong> di menu Profil sebelum melamar.
                    </p>
                </form>
            <?php endif; ?>
        </div>
    </div>
</div>
