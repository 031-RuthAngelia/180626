<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-grid-1x2-fill text-primary me-2"></i>Dashboard Siswa</h1>
    <div class="text-muted">Hari ini: <strong><?php echo date('d M Y'); ?></strong></div>
</div>

<!-- Stats Cards Grid -->
<div class="row g-3 mb-4">
    <div class="col-6 col-lg-3">
        <div class="card h-100 border-start border-primary border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Total Lowongan</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_lowongan']; ?></h3>
                    <div class="bg-primary bg-opacity-10 text-primary rounded px-3 py-2 fs-4">
                        <i class="bi bi-building"></i>
                    </div>
                </div>
                <a href="index.php?page=lowongan" class="small text-decoration-none mt-2 d-inline-block">Cari Lowongan <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    </div>
    <div class="col-6 col-lg-3">
        <div class="card h-100 border-start border-info border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Lamaran Saya</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_lamaran']; ?></h3>
                    <div class="bg-info bg-opacity-10 text-info rounded px-3 py-2 fs-4">
                        <i class="bi bi-file-earmark-text"></i>
                    </div>
                </div>
                <a href="index.php?page=lamaran_saya" class="small text-decoration-none mt-2 d-inline-block">Lihat Semua <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    </div>
    <div class="col-6 col-lg-3">
        <div class="card h-100 border-start border-success border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Diterima (Success)</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_diterima']; ?></h3>
                    <div class="bg-success bg-opacity-10 text-success rounded px-3 py-2 fs-4">
                        <i class="bi bi-check2-circle"></i>
                    </div>
                </div>
                <span class="small text-muted mt-2 d-inline-block">Selamat! Siap PKL</span>
            </div>
        </div>
    </div>
    <div class="col-6 col-lg-3">
        <div class="card h-100 border-start border-danger border-4 shadow-sm">
            <div class="card-body">
                <div class="text-secondary small fw-medium text-uppercase">Ditolak</div>
                <div class="d-flex align-items-center justify-content-between mt-2">
                    <h3 class="fw-bold mb-0 text-dark"><?php echo $view_data['total_ditolak']; ?></h3>
                    <div class="bg-danger bg-opacity-10 text-danger rounded px-3 py-2 fs-4">
                        <i class="bi bi-x-circle"></i>
                    </div>
                </div>
                <span class="small text-muted mt-2 d-inline-block">Jangan menyerah! Coba lagi</span>
            </div>
        </div>
    </div>
</div>

<!-- Main Section List -->
<div class="card shadow-sm">
    <div class="card-header bg-white d-flex justify-content-between align-items-center">
        <span class="fs-5 text-dark"><i class="bi bi-fire text-danger me-2"></i>Lowongan PKL Terbaru</span>
        <a href="index.php?page=lowongan" class="btn btn-outline-primary btn-sm">Lihat Semua Lowongan</a>
    </div>
    <div class="card-body p-0">
        <?php if (empty($view_data['lowongan_terbaru'])): ?>
            <div class="text-center py-5">
                <img src="https://illustrations.popsy.co/blue/work-from-home.svg" alt="no jobs" class="img-fluid mb-3" style="max-height: 15vh">
                <p class="text-muted mb-0">Belum ada lowongan PKL yang dipublikasikan saat ini.</p>
            </div>
        <?php else: ?>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" class="ps-4">Perusahaan</th>
                            <th scope="col">Judul Posisi</th>
                            <th scope="col">Bidang</th>
                            <th scope="col">Lokasi</th>
                            <th scope="col" class="text-end pe-4">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($view_data['lowongan_terbaru'] as $lowongan): ?>
                            <tr>
                                <td class="ps-4">
                                    <div class="d-flex align-items-center gap-2">
                                        <?php if (!empty($lowongan['logo'])): ?>
                                            <img src="uploads/company/<?php echo htmlspecialchars($lowongan['logo']); ?>" alt="logo" class="rounded-circle object-fit-cover" style="width: 32px; height: 32px">
                                        <?php else: ?>
                                            <div class="avatar-circle" style="width: 32px; height: 32px; font-size: 0.8rem">
                                                <?php echo substr($lowongan['nama_perusahaan'], 0, 1); ?>
                                            </div>
                                        <?php endif; ?>
                                        <span class="fw-semibold text-dark"><?php echo htmlspecialchars($lowongan['nama_perusahaan']); ?></span>
                                    </div>
                                </td>
                                <td><span class="fw-medium text-dark"><?php echo htmlspecialchars($lowongan['judul']); ?></span></td>
                                <td><span class="badge bg-secondary"><?php echo htmlspecialchars($lowongan['bidang']); ?></span></td>
                                <td><i class="bi bi-geo-alt text-danger me-1"></i><?php echo htmlspecialchars($lowongan['lokasi']); ?></td>
                                <td class="text-end pe-4">
                                    <a href="index.php?page=lowongan_detail&id=<?php echo $lowongan['id']; ?>" class="btn btn-primary btn-sm">
                                        Detail
                                    </a>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
</div>
