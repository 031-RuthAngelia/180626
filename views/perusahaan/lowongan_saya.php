<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-folder2-open text-primary me-2"></i>Lowongan Saya</h1>
    <a href="index.php?page=lowongan_buat" class="btn btn-primary">
        <i class="bi bi-plus-circle me-1"></i> Buat Lowongan Baru
    </a>
</div>

<div class="card shadow-sm">
    <div class="card-header bg-white">
        <span class="fs-5 text-dark fw-bold">Daftar Lowongan PKL Anda</span>
    </div>
    <div class="card-body p-0">
        <?php if (empty($view_data['lowongan'])): ?>
            <div class="text-center py-5">
                <img src="https://illustrations.popsy.co/blue/job-application.svg" alt="no jobs" class="img-fluid mb-3" style="max-height: 20vh">
                <h5 class="fw-bold text-dark">Belum Ada Lowongan</h5>
                <p class="text-muted mx-auto" style="max-width: 400px">Anda belum mempublikasikan lowongan magang/PKL apa pun. Mulai cari talenta berbakat dengan mempublikasikannya sekarang!</p>
                <a href="index.php?page=lowongan_buat" class="btn btn-primary btn-sm mt-1">Buat Lowongan PKL</a>
            </div>
        <?php else: ?>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" class="ps-4">No.</th>
                            <th scope="col">Nama Lowongan</th>
                            <th scope="col">Bidang</th>
                            <th scope="col">Lokasi</th>
                            <th scope="col">Tanggal Dibuat</th>
                            <th scope="col" class="text-end pe-4">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        $no = 1;
                        foreach ($view_data['lowongan'] as $pos): 
                        ?>
                            <tr>
                                <td class="ps-4 text-secondary font-mono"><?php echo $no++; ?></td>
                                <td><span class="fw-bold text-dark"><?php echo htmlspecialchars($pos['judul']); ?></span></td>
                                <td><span class="badge bg-secondary"><?php echo htmlspecialchars($pos['bidang']); ?></span></td>
                                <td><i class="bi bi-geo-alt text-danger me-1"></i><?php echo htmlspecialchars($pos['lokasi']); ?></td>
                                <td><?php echo date('d M Y', strtotime($pos['created_at'])); ?></td>
                                <td class="text-end pe-4">
                                    <div class="btn-group gap-2">
                                        <a href="index.php?page=lowongan_edit&id=<?php echo $pos['id']; ?>" class="btn btn-outline-secondary btn-sm" title="Edit Lowongan">
                                            <i class="bi bi-pencil-square"></i> Edit
                                        </a>
                                        <a href="index.php?action=lowongan_hapus&id=<?php echo $pos['id']; ?>" class="btn btn-outline-danger btn-sm" onclick="return confirm('Apakah Anda yakin ingin menghapus lowongan ini secara permanen? Semua lamaran terkait akan ikut terhapus.')" title="Hapus Lowongan">
                                            <i class="bi bi-trash"></i> Hapus
                                        </a>
                                    </div>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
</div>
