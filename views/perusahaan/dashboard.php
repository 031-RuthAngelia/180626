<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-speedometer2 text-primary me-2"></i>Dashboard Perusahaan</h1>
    <div class="text-muted">Instansi: <strong><?php echo htmlspecialchars($_SESSION['company_nama'] ?? 'Lengkapi Profil'); ?></strong></div>
</div>

<!-- Stats Cards Grid -->
<div class="row g-3 mb-4">
    <div class="col-6 col-lg-4">
        <div class="card h-100 border-start border-primary border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Total Lowongan Aktif</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_lowongan']; ?></h3>
                    <div class="bg-primary bg-opacity-10 text-primary rounded px-3 py-2 fs-4">
                        <i class="bi bi-folder2-open"></i>
                    </div>
                </div>
                <a href="index.php?page=lowongan_saya" class="small text-decoration-none mt-2 d-inline-block">Keluarkan Lowongan Saya <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    </div>
    
    <div class="col-6 col-lg-4">
        <div class="card h-100 border-start border-info border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Total Pelamar Masuk</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_pelamar']; ?></h3>
                    <div class="bg-info bg-opacity-10 text-info rounded px-3 py-2 fs-4">
                        <i class="bi bi-people"></i>
                    </div>
                </div>
                <a href="index.php?page=pelamar" class="small text-decoration-none mt-2 d-inline-block">Kelola Pelamar <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    </div>
    
    <div class="col-6 col-lg-4">
        <div class="card h-100 border-start border-warning border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Sedang Ditinjau (Pending)</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['pending_pelamar']; ?></h3>
                    <div class="bg-warning bg-opacity-10 text-warning rounded px-3 py-2 fs-4">
                        <i class="bi bi-clock-history"></i>
                    </div>
                </div>
                <a href="index.php?page=pelamar&status=pending" class="small text-decoration-none mt-2 d-inline-block">Proses Sekarang <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    </div>
</div>

<div class="row g-3">
    <!-- Accepted and Rejected Panel Box -->
    <div class="col-md-6">
        <div class="card shadow-sm h-100">
            <div class="card-header bg-white">
                <span class="fw-bold text-dark"><i class="bi bi-check2-circle text-success me-2"></i>Pelamar Diterima</span>
            </div>
            <div class="card-body d-flex align-items-center gap-3">
                <div class="bg-success text-white px-4 py-3 rounded-3 fs-1 fw-bold">
                    <?php echo $view_data['accepted_pelamar']; ?>
                </div>
                <div>
                    <h6 class="fw-bold text-dark mb-0">Total Pelamar yang Diterima</h6>
                    <p class="text-muted small mb-0">Segera hubungi siswa langsung menggunakan email terdaftar mereka saat seleksi.</p>
                </div>
            </div>
        </div>
    </div>

    <div class="col-md-6">
        <div class="card shadow-sm h-100">
            <div class="card-header bg-white">
                <span class="fw-bold text-dark"><i class="bi bi-x-circle text-danger me-2"></i>Pelamar Ditolak</span>
            </div>
            <div class="card-body d-flex align-items-center gap-3">
                <div class="bg-danger text-white px-4 py-3 rounded-3 fs-1 fw-bold">
                    <?php echo $view_data['rejected_pelamar']; ?>
                </div>
                <div>
                    <h6 class="fw-bold text-dark mb-0">Total Pelamar yang Ditolak</h6>
                    <p class="text-muted small mb-0">Berikan semangat kepada mereka, Anda selalu dapat melihat arsip status seleksi di Data Pelamar.</p>
                </div>
            </div>
        </div>
    </div>
</div>
