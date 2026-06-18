<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-file-earmark-text text-primary me-2"></i>Status Lamaran Selesai</h1>
    <div class="text-muted">Pantau status seleksi magang/PKL Anda</div>
</div>

<div class="card shadow-sm">
    <div class="card-header bg-white d-flex justify-content-between align-items-center">
        <span class="fs-5 text-dark fw-bold">Riwayat Lamaran Magang</span>
        <a href="index.php?page=lowongan" class="btn btn-outline-primary btn-sm">Cari Lowongan Lainnya</a>
    </div>
    <div class="card-body p-0">
        <?php if (empty($view_data['lamaran'])): ?>
            <div class="text-center py-5">
                <img src="https://illustrations.popsy.co/blue/notes.svg" alt="no applications" class="img-fluid mb-3" style="max-height: 20vh">
                <h5 class="fw-bold text-dark">Belum Ada Lamaran</h5>
                <p class="text-muted mx-auto" style="max-width: 400px">Anda belum melamar posisi PKL apa pun. Temukan posisi yang cocok dan segera kirimkan CV terbaik Anda!</p>
                <a href="index.php?page=lowongan" class="btn btn-primary btn-sm mt-2">Cari Lowongan Sekarang</a>
            </div>
        <?php else: ?>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" class="ps-4">No.</th>
                            <th scope="col">Perusahaan</th>
                            <th scope="col">Posisi Pekerjaan</th>
                            <th scope="col">Kategori</th>
                            <th scope="col">Tanggal Kirim</th>
                            <th scope="col" class="text-center">Status Kepegawaian</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        $no = 1;
                        foreach ($view_data['lamaran'] as $lamaran): 
                        ?>
                            <tr>
                                <td class="ps-4 fw-medium text-secondary"><?php echo $no++; ?></td>
                                <td>
                                    <div class="d-flex align-items-center gap-2">
                                        <?php if (!empty($lamaran['logo'])): ?>
                                            <img src="uploads/company/<?php echo htmlspecialchars($lamaran['logo']); ?>" alt="logo" class="rounded object-fit-cover" style="width: 24px; height: 24px">
                                        <?php else: ?>
                                            <div class="avatar-circle" style="width: 24px; height: 24px; font-size: 0.6rem">
                                                <?php echo substr($lamaran['nama_perusahaan'], 0, 1); ?>
                                            </div>
                                        <?php endif; ?>
                                        <span class="fw-semibold text-dark"><?php echo htmlspecialchars($lamaran['nama_perusahaan']); ?></span>
                                    </div>
                                </td>
                                <td><span class="fw-medium text-dark"><?php echo htmlspecialchars($lamaran['judul']); ?></span></td>
                                <td><span class="badge bg-secondary"><?php echo htmlspecialchars($lamaran['bidang']); ?></span></td>
                                <td><?php echo date('d M Y, H:i', strtotime($lamaran['tanggal'])); ?> WIB</td>
                                <td class="text-center">
                                    <?php if ($lamaran['status'] === 'pending'): ?>
                                        <span class="badge bg-warning text-dark px-3 py-2 rounded-pill fw-medium">
                                            <i class="bi bi-clock-history me-1"></i> Pending
                                        </span>
                                    <?php elseif ($lamaran['status'] === 'accepted'): ?>
                                        <span class="badge bg-success px-3 py-2 rounded-pill fw-medium">
                                            <i class="bi bi-check2-circle me-1"></i> Diterima
                                        </span>
                                    <?php else: ?>
                                        <span class="badge bg-danger px-3 py-2 rounded-pill fw-medium">
                                            <i class="bi bi-x-circle me-1"></i> Ditolak
                                        </span>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
</div>
